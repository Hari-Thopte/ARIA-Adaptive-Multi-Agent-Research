# ── ARIA CONFIGURATION, PATHS, CORS & STATIC WHITELIST ──
import os
import re
import json

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(os.environ.get('PORT', 3000))
DATA_DIR = os.path.join(BASE_DIR, 'data')
USERS_FILE = os.path.join(DATA_DIR, 'users.json')
USERS_AUTH_FILE = os.path.join(DATA_DIR, 'users_auth.json')
PROJECTS_FILE = os.path.join(DATA_DIR, 'projects.json')
RATE_LIMITS_DB = os.path.join(DATA_DIR, 'rate_limits.db')
HISTORY_DIR = os.path.join(DATA_DIR, 'history')
MAX_BODY_SIZE = 1 * 1024 * 1024
ALLOWED_ORIGIN = os.environ.get('ALLOWED_ORIGIN', '')
ANTHROPIC_MODEL = os.environ.get('ANTHROPIC_MODEL', 'claude-sonnet-4-20250514')
PBKDF2_ITERATIONS = 200000
LOGIN_MAX_ATTEMPTS = 5
LOGIN_WINDOW_SEC = 5 * 60
AI_RATE_LIMIT_MAX = 10
AI_RATE_LIMIT_WINDOW_SEC = 60
ARXIV_MIN_INTERVAL_SEC = 3.0
ARXIV_CACHE_TTL_SEC = 60 * 60
ARXIV_UNREACHABLE_TTL_SEC = 5 * 60

os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(HISTORY_DIR, exist_ok=True)

def get_allowed_origin(headers):
    origin = headers.get('Origin', '') if headers else ''
    if not origin:
        return f"http://localhost:{PORT}"
    if re.match(r'^http://(localhost|127\.0\.0\.1)(:\d+)?$', origin):
        return origin
    if ALLOWED_ORIGIN and origin == ALLOWED_ORIGIN:
        return origin
    return f"http://localhost:{PORT}"

ALLOWED_STATIC_FILES = {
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
}

MIME_TYPES = {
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
}

def migrate_legacy_storage():
    legacy_db = os.path.join(BASE_DIR, 'research_history.json')
    legacy_user = os.path.join(BASE_DIR, 'user_state.json')

    if not os.path.exists(USERS_FILE):
        initial_users = {"activeUser": "DemoResearcher", "users": ["DemoResearcher"]}
        if os.path.exists(legacy_user):
            try:
                with open(legacy_user, 'r', encoding='utf-8') as f:
                    u = json.load(f)
                    if isinstance(u, dict) and u.get('activeUser'):
                        initial_users = u
            except Exception:
                pass
        with open(USERS_FILE, 'w', encoding='utf-8') as f:
            json.dump(initial_users, f, indent=2)

    default_history = os.path.join(HISTORY_DIR, 'demoresearcher.json')
    if not os.path.exists(default_history) and os.path.exists(legacy_db):
        try:
            with open(legacy_db, 'r', encoding='utf-8') as f:
                items = json.load(f)
                if isinstance(items, list):
                    with open(default_history, 'w', encoding='utf-8') as out:
                        json.dump(items, out, indent=2)
        except Exception:
            pass

migrate_legacy_storage()
