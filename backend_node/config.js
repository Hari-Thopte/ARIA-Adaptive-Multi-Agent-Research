// ── ARIA CONFIGURATION, PATHS, CORS & STATIC WHITELIST ──
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');

function loadEnvFile(envPath) {
  try {
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (key && !(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch (e) {}
}
loadEnvFile(path.join(ROOT_DIR, '.env'));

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
const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const PBKDF2_ITERATIONS = 200000;
const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 5 * 60 * 1000;
const AI_RATE_LIMIT_MAX = 10;
const AI_RATE_LIMIT_WINDOW_MS = 60 * 1000;
const ARXIV_MIN_INTERVAL_MS = 3000;
const ARXIV_CACHE_TTL_MS = 60 * 60 * 1000;
const ARXIV_UNREACHABLE_TTL_MS = 5 * 60 * 1000;

// Deep web research defaults (override via .env)
const WEB_MAX_GOOGLE = parseInt(process.env.WEB_MAX_GOOGLE || '10', 10);
const WEB_MAX_WIKI = parseInt(process.env.WEB_MAX_WIKI || '3', 10);
const WEB_MAX_ARXIV = parseInt(process.env.WEB_MAX_ARXIV || '8', 10);
const WEB_PAGE_FETCH_TOP_N = parseInt(process.env.WEB_PAGE_FETCH_TOP_N || '6', 10);
const WEB_PAGE_MAX_CHARS = parseInt(process.env.WEB_PAGE_MAX_CHARS || '8000', 10);
const WIKI_EXTRACT_CHARS = parseInt(process.env.WIKI_EXTRACT_CHARS || '5000', 10);
const AI_MAX_TOKENS = parseInt(process.env.AI_MAX_TOKENS || '8000', 10);
const AI_HTTP_TIMEOUT_MS = parseInt(process.env.AI_HTTP_TIMEOUT_MS || '90000', 10);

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
  RATE_LIMITS_DB, HISTORY_DIR, MAX_BODY_SIZE, ALLOWED_ORIGIN, ANTHROPIC_MODEL, GROQ_MODEL, DEEPSEEK_MODEL,
  PBKDF2_ITERATIONS, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS,
  AI_RATE_LIMIT_MAX, AI_RATE_LIMIT_WINDOW_MS,
  ARXIV_MIN_INTERVAL_MS, ARXIV_CACHE_TTL_MS, ARXIV_UNREACHABLE_TTL_MS,
  WEB_MAX_GOOGLE, WEB_MAX_WIKI, WEB_MAX_ARXIV, WEB_PAGE_FETCH_TOP_N, WEB_PAGE_MAX_CHARS,
  WIKI_EXTRACT_CHARS, AI_MAX_TOKENS, AI_HTTP_TIMEOUT_MS,
  MIME_TYPES, ALLOWED_STATIC_FILES, getAllowedOrigin
};
