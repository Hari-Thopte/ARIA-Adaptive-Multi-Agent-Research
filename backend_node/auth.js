// ── AUTHENTICATION, SESSIONS, SQLITE RATE LIMITING & USER STORES ──
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const {
  USERS_FILE, USERS_AUTH_FILE, PROJECTS_FILE, RATE_LIMITS_DB, HISTORY_DIR,
  PBKDF2_ITERATIONS, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS,
  AI_RATE_LIMIT_MAX, AI_RATE_LIMIT_WINDOW_MS
} = require('./config');

function hashPassword(password, saltHex) {
  const salt = Buffer.from(saltHex, 'hex');
  return crypto.pbkdf2Sync(password, salt, PBKDF2_ITERATIONS, 32, 'sha256').toString('hex');
}

// Known common/breached passwords and patterns
const COMMON_BREACHED_PASSWORDS = new Set([
  'password1234', 'password12345', '123456789012', '1234567890123', 'qwertyuiop12',
  'administrator', 'iloveyou1234', 'welcome123456', 'changeme1234', 'admin1234567',
  'letmein12345', 'trustnoone12', 'sunshine1234', 'princess1234', 'football1234',
  'master123456', 'dragon123456', 'monkey123456', 'shadow123456', 'michael12345'
]);

function isBreachedOrWeakPassword(password) {
  const norm = String(password || '').toLowerCase().trim();
  if (norm.length < 12) return true;
  if (COMMON_BREACHED_PASSWORDS.has(norm)) return true;
  if (/^(.)\1{11,}$/.test(norm)) return true;
  if ('01234567890123456789'.includes(norm) || 'abcdefghijklmnopqrstuvwxyz'.includes(norm)) return true;
  return false;
}

function verifyPassword(password, saltHex, expectedHashHex) {
  const actualBuf = Buffer.from(hashPassword(password, saltHex), 'hex');
  const expectedBuf = Buffer.from(String(expectedHashHex || ''), 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function hashToken(token) {
  return crypto.createHash('sha256').update(String(token || '')).digest('hex');
}

function getClientIp(req) {
  const ip = (req.socket && req.socket.remoteAddress) || 'unknown';
  return ip.replace(/^::ffff:/i, '');
}

const loginAttempts = new Map(); // fallback for Node < 22.5 or transient DB error
const aiRateLimits = new Map(); // fallback for Node < 22.5 or transient DB error
let rateLimitDb = null;
let sqliteModuleMissing = false;

function getRateLimitDb() {
  if (sqliteModuleMissing) return null;
  if (rateLimitDb) return rateLimitDb;
  let DatabaseSync;
  try {
    ({ DatabaseSync } = require('node:sqlite'));
  } catch (e) {
    sqliteModuleMissing = true;
    console.warn('[RateLimit] node:sqlite unavailable, using in-memory counters:', e.message);
    return null;
  }
  try {
    const db = new DatabaseSync(RATE_LIMITS_DB);
    db.exec(`
      PRAGMA busy_timeout = 5000;
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS rate_limits (
        bucket TEXT NOT NULL,
        rate_key TEXT NOT NULL,
        count INTEGER NOT NULL,
        reset_at INTEGER NOT NULL,
        PRIMARY KEY (bucket, rate_key)
      );
    `);
    rateLimitDb = db;
    return rateLimitDb;
  } catch (e) {
    rateLimitDb = null;
    console.warn('[RateLimit] Failed to open SQLite rate_limits.db, falling back to memory (will retry):', e.message);
    return null;
  }
}

function pruneExpiredRateLimits(map, now = Date.now()) {
  for (const [k, v] of map.entries()) {
    if (!v || now > v.resetAt) map.delete(k);
  }
}

// Periodically prune expired rate-limit entries so SQLite/memory never grows unboundedly
setInterval(() => {
  const now = Date.now();
  const db = getRateLimitDb();
  if (db) {
    try {
      db.prepare('DELETE FROM rate_limits WHERE reset_at <= ?').run(now);
    } catch (e) {}
  } else {
    pruneExpiredRateLimits(loginAttempts, now);
    pruneExpiredRateLimits(aiRateLimits, now);
  }
}, 60 * 1000).unref();

function checkLoginRateLimit(key) {
  const now = Date.now();
  const db = getRateLimitDb();
  if (db) {
    try {
      const row = db.prepare('SELECT count, reset_at FROM rate_limits WHERE bucket = ? AND rate_key = ?').get('login', key);
      if (!row) return { allowed: true };
      if (now > row.reset_at) {
        db.prepare('DELETE FROM rate_limits WHERE bucket = ? AND rate_key = ?').run('login', key);
        return { allowed: true };
      }
      if (row.count >= LOGIN_MAX_ATTEMPTS) {
        const retryAfterSec = Math.max(1, Math.ceil((row.reset_at - now) / 1000));
        return { allowed: false, retryAfterSec };
      }
      return { allowed: true };
    } catch (e) {
      console.warn('[RateLimit] SQLite checkLoginRateLimit failed, falling back to memory:', e.message);
    }
  }

  const entry = loginAttempts.get(key);
  if (!entry) return { allowed: true };
  if (now > entry.resetAt) {
    loginAttempts.delete(key);
    return { allowed: true };
  }
  if (entry.count >= LOGIN_MAX_ATTEMPTS) {
    const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true };
}

function recordFailedLogin(key) {
  const now = Date.now();
  const db = getRateLimitDb();
  if (db) {
    try {
      db.exec('BEGIN IMMEDIATE');
      const row = db.prepare('SELECT count, reset_at FROM rate_limits WHERE bucket = ? AND rate_key = ?').get('login', key);
      if (!row || now > row.reset_at) {
        db.prepare(`
          INSERT INTO rate_limits (bucket, rate_key, count, reset_at)
          VALUES (?, ?, 1, ?)
          ON CONFLICT(bucket, rate_key) DO UPDATE SET count = 1, reset_at = excluded.reset_at
        `).run('login', key, now + LOGIN_WINDOW_MS);
      } else {
        db.prepare('UPDATE rate_limits SET count = count + 1 WHERE bucket = ? AND rate_key = ?').run('login', key);
      }
      db.exec('COMMIT');
      return;
    } catch (e) {
      try { db.exec('ROLLBACK'); } catch (_) {}
      console.warn('[RateLimit] SQLite recordFailedLogin failed, falling back to memory:', e.message);
    }
  }

  if (loginAttempts.size > 200) pruneExpiredRateLimits(loginAttempts, now);
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearFailedLogin(key) {
  const db = getRateLimitDb();
  if (db) {
    try {
      db.prepare('DELETE FROM rate_limits WHERE bucket = ? AND rate_key = ?').run('login', key);
    } catch (e) {}
  }
  loginAttempts.delete(key);
}

function checkAiRateLimit(key) {
  const now = Date.now();
  const db = getRateLimitDb();
  if (db) {
    try {
      db.exec('BEGIN IMMEDIATE');
      const row = db.prepare('SELECT count, reset_at FROM rate_limits WHERE bucket = ? AND rate_key = ?').get('ai', key);
      if (!row || now > row.reset_at) {
        db.prepare(`
          INSERT INTO rate_limits (bucket, rate_key, count, reset_at)
          VALUES (?, ?, 1, ?)
          ON CONFLICT(bucket, rate_key) DO UPDATE SET count = 1, reset_at = excluded.reset_at
        `).run('ai', key, now + AI_RATE_LIMIT_WINDOW_MS);
        db.exec('COMMIT');
        return { allowed: true, remaining: AI_RATE_LIMIT_MAX - 1 };
      }
      if (row.count >= AI_RATE_LIMIT_MAX) {
        db.exec('COMMIT');
        const retryAfterSec = Math.max(1, Math.ceil((row.reset_at - now) / 1000));
        return { allowed: false, retryAfterSec, remaining: 0 };
      }
      db.prepare('UPDATE rate_limits SET count = count + 1 WHERE bucket = ? AND rate_key = ?').run('ai', key);
      db.exec('COMMIT');
      return { allowed: true, remaining: AI_RATE_LIMIT_MAX - (row.count + 1) };
    } catch (e) {
      try { db.exec('ROLLBACK'); } catch (_) {}
      console.warn('[RateLimit] SQLite recordFailedLogin failed, falling back to memory:', e.message);
    }
  }

  if (aiRateLimits.size > 200) pruneExpiredRateLimits(aiRateLimits, now);
  const entry = aiRateLimits.get(key);
  if (!entry || now > entry.resetAt) {
    aiRateLimits.set(key, { count: 1, resetAt: now + AI_RATE_LIMIT_WINDOW_MS });
    return { allowed: true, remaining: AI_RATE_LIMIT_MAX - 1 };
  }
  if (entry.count >= AI_RATE_LIMIT_MAX) {
    const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec, remaining: 0 };
  }
  entry.count += 1;
  return { allowed: true, remaining: AI_RATE_LIMIT_MAX - entry.count };
}

function initAuthStore() {
  if (!fs.existsSync(USERS_AUTH_FILE)) {
    const initial = { users: {}, sessions: {} };
    fs.writeFileSync(USERS_AUTH_FILE, JSON.stringify(initial, null, 2), 'utf-8');
  }

  if (!fs.existsSync(PROJECTS_FILE)) {
    fs.writeFileSync(PROJECTS_FILE, JSON.stringify({}, null, 2), 'utf-8');
  }
}
initAuthStore();

function getAuthStore() {
  try {
    return JSON.parse(fs.readFileSync(USERS_AUTH_FILE, 'utf-8'));
  } catch (e) {
    return { users: {}, sessions: {} };
  }
}

function saveAuthStore(data) {
  try {
    fs.writeFileSync(USERS_AUTH_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (e) { return false; }
}

function getProjectsStore() {
  try {
    return JSON.parse(fs.readFileSync(PROJECTS_FILE, 'utf-8'));
  } catch (e) { return {}; }
}

function saveProjectsStore(data) {
  try {
    fs.writeFileSync(PROJECTS_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (e) { return false; }
}

function getAuthenticatedUser(req) {
  const authHeader = req.headers['authorization'] || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const rawToken = authHeader.slice(7).trim();
  if (!rawToken) return null;
  const tokenHash = hashToken(rawToken);
  const store = getAuthStore();
  const session = store.sessions[tokenHash];
  if (!session) return null;
  if (session.expiresAt && session.expiresAt < Date.now()) {
    delete store.sessions[tokenHash];
    saveAuthStore(store);
    return null;
  }
  return session.username;
}

// User state helpers
function getUserState() {
  try {
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf-8'));
  } catch (e) {
    return { activeUser: 'DemoResearcher', users: ['DemoResearcher'] };
  }
}

function saveUserState(state) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(state, null, 2), 'utf-8');
    return true;
  } catch (e) {
    return false;
  }
}

// User-isolated history helpers
function sanitizeUsername(username) {
  return (username || 'demoresearcher').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_');
}

function getUserHistoryPath(username) {
  const clean = sanitizeUsername(username);
  return path.join(HISTORY_DIR, `${clean}.json`);
}

function readUserHistory(username) {
  const filePath = getUserHistoryPath(username);
  if (!fs.existsSync(filePath)) return [];
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function writeUserHistory(username, history) {
  const filePath = getUserHistoryPath(username);
  try {
    fs.writeFileSync(filePath, JSON.stringify(history, null, 2), 'utf-8');
    return true;
  } catch (e) {
    console.error(`Error saving history for user ${username}:`, e);
    return false;
  }
}

function readAllHistories() {
  const state = getUserState();
  const userSet = new Set(state.users || ['DemoResearcher']);
  try {
    if (fs.existsSync(HISTORY_DIR)) {
      const files = fs.readdirSync(HISTORY_DIR);
      for (const f of files) {
        if (f.endsWith('.json')) {
          userSet.add(f.replace(/\.json$/i, ''));
        }
      }
    }
  } catch (e) {}
  const all = [];
  userSet.forEach(u => {
    const userItems = readUserHistory(u);
    all.push(...userItems);
  });
  return all.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
}

module.exports = {
  hashPassword, isBreachedOrWeakPassword, verifyPassword, hashToken,
  getClientIp, checkLoginRateLimit, recordFailedLogin, clearFailedLogin,
  checkAiRateLimit, getAuthStore, saveAuthStore, getProjectsStore, saveProjectsStore,
  getAuthenticatedUser, getUserState, saveUserState, sanitizeUsername,
  getUserHistoryPath, readUserHistory, writeUserHistory, readAllHistories
};
