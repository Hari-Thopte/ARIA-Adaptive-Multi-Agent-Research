// ── ARIA CONFIGURATION, PATHS, CORS & STATIC WHITELIST ──
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const USERS_AUTH_FILE = path.join(DATA_DIR, 'users_auth.json');
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json');
const RATE_LIMITS_DB = path.join(DATA_DIR, 'rate_limits.db');
const HISTORY_DIR = path.join(DATA_DIR, 'history');
const MAX_BODY_SIZE = 1 * 1024 * 1024;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '';
const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514';
const PBKDF2_ITERATIONS = 200000;
const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 5 * 60 * 1000;
const AI_RATE_LIMIT_MAX = 10;
const AI_RATE_LIMIT_WINDOW_MS = 60 * 1000;
const ARXIV_MIN_INTERVAL_MS = 3000;
const ARXIV_CACHE_TTL_MS = 60 * 60 * 1000;
const ARXIV_UNREACHABLE_TTL_MS = 5 * 60 * 1000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

const ALLOWED_STATIC_FILES = new Set([
  'index.html',
  'research-output.html',
  'storage.js',
  'storage-templates.js',
  'storage-exporters.js',
  'index.css',
  'index-app.js',
  'research-output.css',
  'research-output.js',
  'favicon.ico'
]);

function getAllowedOrigin(req) {
  const origin = (req && req.headers && req.headers.origin) ? req.headers.origin : '';
  if (!origin) return 'http://localhost:' + PORT;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return origin;
  }
  if (ALLOWED_ORIGIN && origin === ALLOWED_ORIGIN) {
    return origin;
  }
  return 'http://localhost:' + PORT;
}

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(HISTORY_DIR)) fs.mkdirSync(HISTORY_DIR, { recursive: true });

function migrateLegacyStorage() {
  const legacyDb = path.join(ROOT_DIR, 'research_history.json');
  const legacyUser = path.join(ROOT_DIR, 'user_state.json');

  if (!fs.existsSync(USERS_FILE)) {
    let initialUsers = { activeUser: 'DemoResearcher', users: ['DemoResearcher'] };
    if (fs.existsSync(legacyUser)) {
      try {
        const u = JSON.parse(fs.readFileSync(legacyUser, 'utf-8'));
        if (u.activeUser) initialUsers = u;
      } catch (e) { }
    }
    fs.writeFileSync(USERS_FILE, JSON.stringify(initialUsers, null, 2), 'utf-8');
  }

  const defaultUserHistory = path.join(HISTORY_DIR, 'demoresearcher.json');
  if (!fs.existsSync(defaultUserHistory) && fs.existsSync(legacyDb)) {
    try {
      const items = JSON.parse(fs.readFileSync(legacyDb, 'utf-8'));
      if (Array.isArray(items)) {
        fs.writeFileSync(defaultUserHistory, JSON.stringify(items, null, 2), 'utf-8');
      }
    } catch (e) { }
  }
}
migrateLegacyStorage();

module.exports = {
  ROOT_DIR, PORT, DATA_DIR, USERS_FILE, USERS_AUTH_FILE, PROJECTS_FILE,
  RATE_LIMITS_DB, HISTORY_DIR, MAX_BODY_SIZE, ALLOWED_ORIGIN, ANTHROPIC_MODEL,
  PBKDF2_ITERATIONS, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS,
  AI_RATE_LIMIT_MAX, AI_RATE_LIMIT_WINDOW_MS,
  ARXIV_MIN_INTERVAL_MS, ARXIV_CACHE_TTL_MS, ARXIV_UNREACHABLE_TTL_MS,
  MIME_TYPES, ALLOWED_STATIC_FILES, getAllowedOrigin
};
