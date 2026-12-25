# ── AUTHENTICATION, SESSIONS, SQLITE RATE LIMITING & USER STORES ──
import os
import re
import sys
import json
import time
import hmac
import hashlib
import secrets
import threading
import sqlite3
from backend_py.config import (
    USERS_FILE, USERS_AUTH_FILE, PROJECTS_FILE, RATE_LIMITS_DB, HISTORY_DIR,
    PBKDF2_ITERATIONS, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_SEC,
    AI_RATE_LIMIT_MAX, AI_RATE_LIMIT_WINDOW_SEC
)

# ── REAL USER AUTHENTICATION & SESSIONS (PBKDF2 + SHA-256 TOKEN HASHING) ──
COMMON_BREACHED_PASSWORDS = {
    'password1234', 'password12345', '123456789012', '1234567890123', 'qwertyuiop12',
    'administrator', 'iloveyou1234', 'welcome123456', 'changeme1234', 'admin1234567',
    'letmein12345', 'trustnoone12', 'sunshine1234', 'princess1234', 'football1234',
    'master123456', 'dragon123456', 'monkey123456', 'shadow123456', 'michael12345'
}

def is_breached_or_weak_password(password: str) -> bool:
    norm = str(password or '').lower().strip()
    if len(norm) < 12:
        return True
    if norm in COMMON_BREACHED_PASSWORDS:
        return True
    if len(set(norm)) <= 1:
        return True
    if norm in '01234567890123456789' or norm in 'abcdefghijklmnopqrstuvwxyz':
        return True
    return False

def hash_password(password: str, salt_hex: str) -> str:
    salt = bytes.fromhex(salt_hex)
    return hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, PBKDF2_ITERATIONS, dklen=32).hex()

def verify_password(password: str, salt_hex: str, expected_hash_hex: str) -> bool:
    actual = hash_password(password, salt_hex)
    return hmac.compare_digest(actual, str(expected_hash_hex or ''))

def hash_token(token: str) -> str:
    return hashlib.sha256(str(token or '').encode('utf-8')).hexdigest()

import threading
import sqlite3
_rate_limit_lock = threading.Lock()
_rate_limit_db_conn = None

def _get_rate_limit_db():
    global _rate_limit_db_conn
    if _rate_limit_db_conn is not None:
        return _rate_limit_db_conn
    conn = sqlite3.connect(RATE_LIMITS_DB, timeout=5.0, isolation_level=None, check_same_thread=False)
    conn.execute("PRAGMA busy_timeout=5000")
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("""
        CREATE TABLE IF NOT EXISTS rate_limits (
            bucket TEXT NOT NULL,
            rate_key TEXT NOT NULL,
            count INTEGER NOT NULL,
            reset_at INTEGER NOT NULL,
            PRIMARY KEY (bucket, rate_key)
        )
    """)
    _rate_limit_db_conn = conn
    return conn

def check_login_rate_limit(key: str):
    now_ms = int(time.time() * 1000)
    with _rate_limit_lock:
        db = _get_rate_limit_db()
        row = db.execute("SELECT count, reset_at FROM rate_limits WHERE bucket = ? AND rate_key = ?", ("login", key)).fetchone()
        if not row:
            return True, 0
        count, reset_at = row
        if now_ms > reset_at:
            db.execute("DELETE FROM rate_limits WHERE bucket = ? AND rate_key = ?", ("login", key))
            return True, 0
        if count >= LOGIN_MAX_ATTEMPTS:
            return False, max(1, int((reset_at - now_ms + 999) // 1000))
        return True, 0

def record_failed_login(key: str):
    now_ms = int(time.time() * 1000)
    with _rate_limit_lock:
        db = _get_rate_limit_db()
        db.execute("BEGIN IMMEDIATE")
        try:
            db.execute("DELETE FROM rate_limits WHERE reset_at <= ?", (now_ms,))
            row = db.execute("SELECT count, reset_at FROM rate_limits WHERE bucket = ? AND rate_key = ?", ("login", key)).fetchone()
            if not row or now_ms > row[1]:
                db.execute(
                    "INSERT INTO rate_limits (bucket, rate_key, count, reset_at) VALUES (?, ?, 1, ?) "
                    "ON CONFLICT(bucket, rate_key) DO UPDATE SET count = 1, reset_at = excluded.reset_at",
                    ("login", key, now_ms + (LOGIN_WINDOW_SEC * 1000))
                )
            else:
                db.execute("UPDATE rate_limits SET count = count + 1 WHERE bucket = ? AND rate_key = ?", ("login", key))
            db.execute("COMMIT")
        except Exception:
            try:
                db.execute("ROLLBACK")
            except Exception:
                pass
            raise

def clear_failed_login(key: str):
    with _rate_limit_lock:
        db = _get_rate_limit_db()
        db.execute("DELETE FROM rate_limits WHERE bucket = ? AND rate_key = ?", ("login", key))

def check_ai_rate_limit(key: str):
    now_ms = int(time.time() * 1000)
    with _rate_limit_lock:
        db = _get_rate_limit_db()
        db.execute("BEGIN IMMEDIATE")
        try:
            db.execute("DELETE FROM rate_limits WHERE reset_at <= ?", (now_ms,))
            row = db.execute("SELECT count, reset_at FROM rate_limits WHERE bucket = ? AND rate_key = ?", ("ai", key)).fetchone()
            if not row or now_ms > row[1]:
                db.execute(
                    "INSERT INTO rate_limits (bucket, rate_key, count, reset_at) VALUES (?, ?, 1, ?) "
                    "ON CONFLICT(bucket, rate_key) DO UPDATE SET count = 1, reset_at = excluded.reset_at",
                    ("ai", key, now_ms + (AI_RATE_LIMIT_WINDOW_SEC * 1000))
                )
                db.execute("COMMIT")
                return True, 0, AI_RATE_LIMIT_MAX - 1
            count, reset_at = row
            if count >= AI_RATE_LIMIT_MAX:
                db.execute("COMMIT")
                retry_sec = max(1, int((reset_at - now_ms + 999) // 1000))
                return False, retry_sec, 0
            db.execute("UPDATE rate_limits SET count = count + 1 WHERE bucket = ? AND rate_key = ?", ("ai", key))
            db.execute("COMMIT")
            return True, 0, AI_RATE_LIMIT_MAX - (count + 1)
        except Exception:
            try:
                db.execute("ROLLBACK")
            except Exception:
                pass
            raise

def init_auth_store():
    if not os.path.exists(USERS_AUTH_FILE):
        initial = {"users": {}, "sessions": {}}
        with open(USERS_AUTH_FILE, 'w', encoding='utf-8') as f:
            json.dump(initial, f, indent=2)

    if not os.path.exists(PROJECTS_FILE):
        with open(PROJECTS_FILE, 'w', encoding='utf-8') as f:
            json.dump({}, f, indent=2)

init_auth_store()

def get_auth_store():
    try:
        with open(USERS_AUTH_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return {"users": {}, "sessions": {}}

def save_auth_store(data):
    try:
        with open(USERS_AUTH_FILE, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2)
        return True
    except Exception:
        return False

def get_projects_store():
    try:
        with open(PROJECTS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return {}

def save_projects_store(data):
    try:
        with open(PROJECTS_FILE, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2)
        return True
    except Exception:
        return False

def get_authenticated_user(headers, query=None):
    auth_header = headers.get('Authorization', '') if headers else ''
    if not auth_header.startswith('Bearer '):
        return None
    raw_token = auth_header[7:].strip()
    if not raw_token:
        return None
    token_hash = hash_token(raw_token)
    store = get_auth_store()
    session = store.get('sessions', {}).get(token_hash)
    if not session:
        return None
    if session.get('expiresAt', 0) < int(time.time() * 1000):
        del store['sessions'][token_hash]
        save_auth_store(store)
        return None
    return session.get('username')

# ── USER STATE HELPERS ──
def get_user_state():
    try:
        with open(USERS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return {"activeUser": "DemoResearcher", "users": ["DemoResearcher"]}

def save_user_state(state):
    try:
        with open(USERS_FILE, 'w', encoding='utf-8') as f:
            json.dump(state, f, indent=2)
        return True
    except Exception:
        return False

def sanitize_username(username):
    name = (username or 'demoresearcher').strip().lower()
    return re.sub(r'[^a-z0-9_-]', '_', name)

def get_user_history_path(username):
    clean = sanitize_username(username)
    return os.path.join(HISTORY_DIR, f"{clean}.json")

def read_user_history(username):
    path = get_user_history_path(username)
    if not os.path.exists(path):
        return []
    try:
        with open(path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return []

def write_user_history(username, history):
    path = get_user_history_path(username)
    try:
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(history, f, indent=2)
        return True
    except Exception as e:
        print(f"Error saving history for user {username}:", e, file=sys.stderr)
        return False

def read_all_histories():
    state = get_user_state()
    users = set(state.get('users', ['DemoResearcher']))
    if os.path.exists(HISTORY_DIR):
        try:
            for f in os.listdir(HISTORY_DIR):
                if f.endswith('.json'):
                    users.add(f[:-5])
        except Exception:
            pass
    all_items = []
    for u in users:
        all_items.extend(read_user_history(u))
    all_items.sort(key=lambda x: x.get('timestamp', 0), reverse=True)
    return all_items

