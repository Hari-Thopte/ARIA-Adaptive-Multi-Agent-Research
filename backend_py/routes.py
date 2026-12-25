# ── HTTP REQUEST HANDLER & SECURE STATIC FILE SERVING ──
import os
import json
import time
import secrets
import urllib.parse
import http.server
from backend_py.config import (
    BASE_DIR, PORT, MAX_BODY_SIZE, ANTHROPIC_MODEL,
    ALLOWED_STATIC_FILES, MIME_TYPES, get_allowed_origin
)
from backend_py.auth import (
    is_breached_or_weak_password, hash_password, verify_password, hash_token,
    check_login_rate_limit, record_failed_login, clear_failed_login,
    check_ai_rate_limit, get_auth_store, save_auth_store,
    get_projects_store, save_projects_store, get_authenticated_user,
    get_user_state, save_user_state, read_user_history, write_user_history,
    read_all_histories
)
from backend_py.exporters import strip_html_tags, sanitize_record
from backend_py.services import (
    confirm_arxiv_id_lookup, search_arxiv_papers, synthesize_research
)
from backend_py.web_agent import run_web_research_agent

# ── REQUEST HANDLER ──
class AriaSecureHandler(http.server.BaseHTTPRequestHandler):
    server_version = "AriaSecure/2.0"

    def send_cors_headers(self):
        origin = get_allowed_origin(self.headers)
        self.send_header('Access-Control-Allow-Origin', origin)
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key')
        self.send_header('Access-Control-Allow-Credentials', 'true')
        self.send_header('Vary', 'Origin')

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_cors_headers()
        self.end_headers()

    def send_json(self, status, data):
        body = json.dumps(data).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.send_cors_headers()
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self):
        length_header = self.headers.get('Content-Length')
        if not length_header:
            return {}
        try:
            length = int(length_header)
        except ValueError:
            return None

        if length > MAX_BODY_SIZE:
            self.send_response(413)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_cors_headers()
            self.end_headers()
            self.wfile.write(json.dumps({"error": "Payload Too Large (Max 1MB)"}).encode('utf-8'))
            return None

        raw = self.rfile.read(length).decode('utf-8')
        try:
            return json.loads(raw)
        except Exception:
            return {}

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path_str = parsed.path
        query = urllib.parse.parse_qs(parsed.query)

        # 1. Health check & status
        if path_str in ('/api/ping', '/api/status', '/api/health'):
            user_state = get_user_state()
            return self.send_json(200, {
                "status": "ok",
                "engine": "Python 3 Secure Engine",
                "port": PORT,
                "model": ANTHROPIC_MODEL,
                "hasClaudeEnvKey": bool(os.environ.get('ANTHROPIC_API_KEY') or os.environ.get('CLAUDE_API_KEY')),
                "arxivEnabled": True,
                "usersCount": len(user_state.get('users', [])),
                "activeUser": user_state.get('activeUser', 'DemoResearcher'),
                "allowedOrigin": get_allowed_origin(self.headers),
                "time": int(time.time() * 1000)
            })

        # ── AUTH & SESSIONS ENDPOINTS ──
        if path_str == '/api/auth/me':
            auth_user = get_authenticated_user(self.headers, query)
            return self.send_json(200, {
                "authenticated": bool(auth_user),
                "user": {"username": auth_user} if auth_user else None
            })

        # ── SAVED RESEARCH PROJECTS (AUTH REQUIRED) ──
        if path_str == '/api/projects':
            auth_user = get_authenticated_user(self.headers, query)
            if not auth_user:
                return self.send_json(401, {"error": "Authentication required"})
            p_store = get_projects_store()
            user_projects = p_store.get(auth_user, [
                {"id": "proj_gen", "name": "General Research", "description": "Default research workspace", "createdAt": int(time.time() * 1000)}
            ])
            return self.send_json(200, {"user": auth_user, "projects": user_projects})

        # 2. User profile query (AUTH REQUIRED)
        if path_str == '/api/user':
            auth_user = get_authenticated_user(self.headers, query)
            if not auth_user:
                return self.send_json(401, {"error": "Authentication required"})
            return self.send_json(200, {"activeUser": auth_user, "users": [auth_user]})

        # 3. History listing (AUTH REQUIRED, strictly scoped to authenticated user)
        if path_str == '/api/history':
            auth_user = get_authenticated_user(self.headers, query)
            if not auth_user:
                return self.send_json(401, {"error": "Authentication required to access research history"})
            filter_user = query.get('user', [None])[0]
            if filter_user and filter_user.lower() != auth_user.lower():
                return self.send_json(403, {"error": "Access denied: cannot access another user's history"})
            return self.send_json(200, read_user_history(auth_user))

        # 4. Single history item (AUTH REQUIRED, strictly scoped to authenticated user)
        if path_str.startswith('/api/history/'):
            auth_user = get_authenticated_user(self.headers, query)
            if not auth_user:
                return self.send_json(401, {"error": "Authentication required"})
            filter_user = query.get('user', [None])[0]
            if filter_user and filter_user.lower() != auth_user.lower():
                return self.send_json(403, {"error": "Access denied: cannot access another user's history"})
            item_id = urllib.parse.unquote(path_str.replace('/api/history/', ''))
            history = read_user_history(auth_user)
            item = next((h for h in history if h.get('id') == item_id), None)
            if item:
                return self.send_json(200, item)
            all_histories = read_all_histories()
            other_item = next((h for h in all_histories if h.get('id') == item_id), None)
            if other_item:
                return self.send_json(403, {"error": "Access denied: cannot access another user's history"})
            return self.send_json(404, {"error": "Research session not found"})

        # 5. Direct arXiv paper search & lookup confirmation endpoints
        if path_str == '/api/search/papers/confirm':
            paper_id = query.get('id', [''])[0]
            res = confirm_arxiv_id_lookup(paper_id)
            return self.send_json(200, {"id": paper_id, "confirmed": res['confirmed'], "status": res['status']})

        if path_str == '/api/search/papers':
            q = query.get('q', ['multi agent reinforcement learning'])[0]
            result = search_arxiv_papers(q, 5)
            return self.send_json(200, {"query": q, **result})

        # ── SECURE STATIC FILE SERVING ──
        safe_name = 'index.html' if path_str in ('/', '') else path_str.lstrip('/')
        basename = os.path.basename(safe_name)

        if '..' in safe_name or '\0' in safe_name or basename not in ALLOWED_STATIC_FILES:
            self.send_response(403)
            self.send_header('Content-Type', 'text/plain; charset=utf-8')
            self.send_cors_headers()
            self.end_headers()
            self.wfile.write(b"403 Forbidden: Access to sensitive or unlisted files is restricted.")
            return

        file_path = os.path.join(BASE_DIR, safe_name)
        try:
            real_path = os.path.realpath(file_path)
            if not real_path.startswith(os.path.realpath(BASE_DIR)):
                self.send_response(403)
                self.end_headers()
                return
        except Exception:
            self.send_response(404)
            self.end_headers()
            return

        if not os.path.isfile(file_path):
            self.send_response(404)
            self.send_header('Content-Type', 'text/plain; charset=utf-8')
            self.send_cors_headers()
            self.end_headers()
            self.wfile.write(b"404 Not Found")
            return

        ext = os.path.splitext(file_path)[1].lower()
        content_type = MIME_TYPES.get(ext, 'application/octet-stream')

        try:
            with open(file_path, 'rb') as f:
                content = f.read()
            self.send_response(200)
            self.send_header('Content-Type', content_type)
            self.send_header('Content-Length', str(len(content)))
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.send_header('X-Frame-Options', 'SAMEORIGIN')
            self.send_cors_headers()
            self.end_headers()
            self.wfile.write(content)
        except Exception:
            self.send_response(500)
            self.end_headers()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path_str = parsed.path

        # ── AUTH ENDPOINTS ──
        if path_str == '/api/auth/register':
            data = self.read_json_body()
            if not data or not data.get('username') or not data.get('password'):
                return self.send_json(400, {"error": "Username and password required"})
            raw_user = strip_html_tags(str(data['username'])).strip()
            raw_pass = str(data['password'])
            if len(raw_user) < 3 or len(raw_user) > 30:
                return self.send_json(400, {"error": "Username must be 3-30 characters"})
            if len(raw_pass) < 12 or len(raw_pass) > 128:
                return self.send_json(400, {"error": "Password must be between 12 and 128 characters"})
            if is_breached_or_weak_password(raw_pass):
                return self.send_json(400, {"error": "Password is too common or appears in known data breach lists. Please choose a stronger passphrase."})

            clean_key = raw_user.lower()
            store = get_auth_store()
            if clean_key in store.get('users', {}):
                return self.send_json(409, {"error": f"Username '{raw_user}' is already registered. Please login."})

            salt_hex = secrets.token_hex(16)
            pwd_hash = hash_password(raw_pass, salt_hex)
            if 'users' not in store:
                store['users'] = {}
            store['users'][clean_key] = {
                "username": raw_user,
                "salt": salt_hex,
                "passwordHash": pwd_hash,
                "createdAt": int(time.time() * 1000)
            }

            token = 'tok_' + secrets.token_hex(24)
            if 'sessions' not in store:
                store['sessions'] = {}
            store['sessions'][hash_token(token)] = {
                "username": raw_user,
                "expiresAt": int(time.time() * 1000) + (7 * 24 * 60 * 60 * 1000)
            }
            save_auth_store(store)

            p_store = get_projects_store()
            if raw_user not in p_store:
                p_store[raw_user] = [
                    {"id": "proj_gen", "name": "General Research", "description": "Default research workspace", "createdAt": int(time.time() * 1000)}
                ]
                save_projects_store(p_store)

            u_state = get_user_state()
            u_state['activeUser'] = raw_user
            if raw_user not in u_state.get('users', []):
                u_state.setdefault('users', []).append(raw_user)
            save_user_state(u_state)

            return self.send_json(200, {"success": True, "token": token, "user": {"username": raw_user}})

        if path_str == '/api/auth/login':
            data = self.read_json_body()
            if not data or not data.get('username') or not data.get('password'):
                return self.send_json(400, {"error": "Username and password required"})
            raw_user = strip_html_tags(str(data['username'])).strip()
            raw_pass = str(data['password'])
            clean_key = raw_user.lower()
            ip = self.client_address[0] if self.client_address else 'unknown'
            lockout_key = f"{ip}:{clean_key}"

            ok_limit, retry_sec = check_login_rate_limit(lockout_key)
            if not ok_limit:
                retry_sec = retry_sec or 300
                body = json.dumps({"error": f"Too many failed login attempts for user '{raw_user}'. Try again in {retry_sec}s."}).encode('utf-8')
                self.send_response(429)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Retry-After', str(retry_sec))
                self.send_header('Content-Length', str(len(body)))
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(body)
                return

            store = get_auth_store()
            user_rec = store.get('users', {}).get(clean_key)
            if not user_rec or not verify_password(raw_pass, user_rec['salt'], user_rec['passwordHash']):
                record_failed_login(lockout_key)
                return self.send_json(401, {"error": "Invalid username or password"})

            clear_failed_login(lockout_key)

            token = 'tok_' + secrets.token_hex(24)
            if 'sessions' not in store:
                store['sessions'] = {}
            store['sessions'][hash_token(token)] = {
                "username": user_rec['username'],
                "expiresAt": int(time.time() * 1000) + (7 * 24 * 60 * 60 * 1000)
            }
            save_auth_store(store)

            u_state = get_user_state()
            u_state['activeUser'] = user_rec['username']
            save_user_state(u_state)

            return self.send_json(200, {"success": True, "token": token, "user": {"username": user_rec['username']}})

        if path_str == '/api/auth/logout':
            auth_header = self.headers.get('Authorization', '')
            if auth_header.startswith('Bearer '):
                token_hash = hash_token(auth_header[7:].strip())
                store = get_auth_store()
                if token_hash in store.get('sessions', {}):
                    del store['sessions'][token_hash]
                    save_auth_store(store)
            return self.send_json(200, {"success": True})

        # ── SAVED PROJECTS CREATION (AUTH REQUIRED) ──
        if path_str == '/api/projects':
            auth_user = get_authenticated_user(self.headers)
            if not auth_user:
                return self.send_json(401, {"error": "Authentication required"})
            data = self.read_json_body()
            if not data or not data.get('name'):
                return self.send_json(400, {"error": "Project name is required"})
            clean_name = strip_html_tags(str(data['name'])).strip()[:100]
            clean_desc = strip_html_tags(str(data.get('description', ''))).strip()[:250]
            if not clean_name:
                return self.send_json(400, {"error": "Project name cannot be empty"})

            p_store = get_projects_store()

            new_proj = {
                "id": f"proj_{secrets.token_hex(6)}",
                "name": clean_name,
                "description": clean_desc,
                "createdAt": int(time.time() * 1000)
            }
            if auth_user not in p_store:
                p_store[auth_user] = []
            p_store[auth_user].append(new_proj)
            save_projects_store(p_store)
            return self.send_json(200, {"success": True, "project": new_proj})

        # 1. User profile update (disabled in favor of auth)
        if path_str == '/api/user':
            auth_user = get_authenticated_user(self.headers)
            if not auth_user:
                return self.send_json(401, {"error": "Authentication required"})
            return self.send_json(403, {"error": "Use /api/auth/login or /api/auth/register to switch accounts"})

        # 2. Save research record (AUTH REQUIRED, strictly scoped to authenticated user)
        if path_str == '/api/research':
            auth_user = get_authenticated_user(self.headers)
            if not auth_user:
                return self.send_json(401, {"error": "Authentication required"})
            data = self.read_json_body()
            if data is None:
                return
            if not data.get('id') or not data.get('query'):
                return self.send_json(400, {"error": "Invalid payload: id and query are required"})

            sanitized = sanitize_record(data)
            sanitized['user'] = auth_user

            history = read_user_history(auth_user)
            existing_idx = next((i for i, h in enumerate(history) if h.get('id') == sanitized['id']), -1)
            if existing_idx >= 0:
                history[existing_idx] = sanitized
            else:
                history.insert(0, sanitized)
            write_user_history(auth_user, history)
            return self.send_json(200, {"success": True, "saved": sanitized})

        # 2b. Reset user's workspace to curated demo seed record (AUTH REQUIRED)
        if path_str == '/api/demo/reset':
            auth_user = get_authenticated_user(self.headers)
            if not auth_user:
                return self.send_json(401, {"error": "Authentication required"})
            seed = []
            try:
                seed_path = os.path.join(BASE_DIR, 'research_history.json')
                if os.path.exists(seed_path):
                    with open(seed_path, 'r', encoding='utf-8') as f:
                        parsed = json.load(f)
                    if isinstance(parsed, list):
                        for item in parsed:
                            clean = sanitize_record(dict(item))
                            clean['user'] = auth_user
                            seed.append(clean)
            except Exception:
                pass
            write_user_history(auth_user, seed)
            return self.send_json(200, {"success": True, "count": len(seed), "records": seed})

        # 2c. Live Google & Web AI Research Agent (works for demo & logged-in users, rate-limited)
        if path_str == '/api/agent/research':
            auth_user = get_authenticated_user(self.headers)
            ip = self.client_address[0] if self.client_address else 'unknown'
            ai_limit_key = f"{ip}:{(auth_user or 'guest').lower()}"
            ok_ai, retry_ai, _ = check_ai_rate_limit(ai_limit_key)
            if not ok_ai:
                body = json.dumps({"error": f"AI agent rate limit exceeded. Try again in {retry_ai}s."}).encode('utf-8')
                self.send_response(429)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Retry-After', str(retry_ai))
                self.send_header('Content-Length', str(len(body)))
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(body)
                return
            data = self.read_json_body()
            if data is None:
                return
            if not data.get('query'):
                return self.send_json(400, {"error": "Missing topic inquiry query"})

            film = data.get('film') or {"title": "Academic Research", "discipline": "Interdisciplinary"}
            query_str = strip_html_tags(str(data['query'])).strip()[:500]
            mode = data.get('mode', 'notes')
            user = auth_user or strip_html_tags(str(data.get('user') or 'DemoResearcher'))[:40] or 'DemoResearcher'
            project = strip_html_tags(str(data.get('project') or 'General Research'))
            api_key = self.headers.get('x-api-key') or data.get('apiKey')

            try:
                synthesized = run_web_research_agent(film, query_str, mode, api_key)
                now_ts = int(time.time() * 1000)
                record_id = f"res_{now_ts}_{secrets.token_hex(3)}"
                date_formatted = time.strftime('%b %d, %Y, %I:%M %p')
                complete_record = sanitize_record({
                    "id": record_id,
                    "user": user,
                    "project": project,
                    "timestamp": now_ts,
                    "dateFormatted": date_formatted,
                    "preferredMode": mode,
                    "filmId": film.get('id', 'valley'),
                    "filmTitle": film.get('title', 'Academic Module'),
                    "discipline": film.get('discipline') or film.get('category', 'Interdisciplinary'),
                    "sub": film.get('sub') or f"{(film.get('discipline') or 'RESEARCH').upper()} · DYNAMICS & RESEARCH",
                    "category": film.get('discipline') or film.get('category', 'Interdisciplinary'),
                    "year": film.get('year', 2024),
                    "pages": film.get('pages', 100),
                    "query": query_str,
                    **synthesized
                })
                if auth_user:
                    user_history = read_user_history(auth_user)
                    user_history.insert(0, complete_record)
                    write_user_history(auth_user, user_history)
                return self.send_json(200, {"success": True, "record": complete_record})
            except Exception as e:
                return self.send_json(500, {"error": str(e)})

        # 3. Real-time Streaming Research Synthesis (SSE, AUTH REQUIRED + AI RATE LIMIT)
        if path_str == '/api/research/stream':
            auth_user = get_authenticated_user(self.headers)
            if not auth_user:
                return self.send_json(401, {"error": "Authentication required"})
            ip = self.client_address[0] if self.client_address else 'unknown'
            ai_limit_key = f"{ip}:{auth_user.lower()}"
            ok_ai, retry_ai, _ = check_ai_rate_limit(ai_limit_key)
            if not ok_ai:
                body = json.dumps({"error": f"AI synthesis rate limit exceeded. Try again in {retry_ai}s."}).encode('utf-8')
                self.send_response(429)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Retry-After', str(retry_ai))
                self.send_header('Content-Length', str(len(body)))
                self.send_cors_headers()
                self.end_headers()
                self.wfile.write(body)
                return
            data = self.read_json_body()
            if data is None:
                return
            if not data.get('query'):
                return self.send_json(400, {"error": "Missing topic inquiry query"})

            film = data.get('film') or {"title": "Academic Research", "discipline": "Interdisciplinary"}
            query_str = strip_html_tags(str(data['query'])).strip()[:500]
            mode = data.get('mode', 'notes')
            user = auth_user
            project = strip_html_tags(str(data.get('project') or 'General Research'))
            api_key = self.headers.get('x-api-key') or data.get('apiKey')

            # Start SSE response with restricted Origin
            self.send_response(200)
            self.send_header('Content-Type', 'text/event-stream; charset=utf-8')
            self.send_header('Cache-Control', 'no-cache')
            self.send_header('Connection', 'keep-alive')
            self.send_cors_headers()
            self.end_headers()

            def send_event(event, payload):
                msg = f"event: {event}\ndata: {json.dumps(payload)}\n\n".encode('utf-8')
                self.wfile.write(msg)
                self.wfile.flush()

            try:
                def progress_cb(step, msg):
                    send_event('progress', {"step": step, "msg": msg})

                synthesized = run_web_research_agent(film, query_str, mode, api_key, progress_cb)

                now_ts = int(time.time() * 1000)
                record_id = f"res_{now_ts}_{secrets.token_hex(3)}"
                date_formatted = time.strftime('%b %d, %Y, %I:%M %p')

                complete_record = sanitize_record({
                    "id": record_id,
                    "user": user,
                    "project": project,
                    "timestamp": now_ts,
                    "dateFormatted": date_formatted,
                    "preferredMode": mode,
                    "filmId": film.get('id', 'valley'),
                    "filmTitle": film.get('title', 'Academic Module'),
                    "discipline": film.get('discipline') or film.get('category', 'Research'),
                    "sub": film.get('sub') or f"{(film.get('discipline') or 'RESEARCH').upper()} · DYNAMICS & RESEARCH",
                    "category": film.get('discipline') or film.get('category', 'Research'),
                    "year": film.get('year', 2024),
                    "pages": film.get('pages', 100),
                    "query": query_str,
                    **synthesized
                })

                user_history = read_user_history(user)
                user_history.insert(0, complete_record)
                write_user_history(user, user_history)

                send_event('complete', {"record": complete_record})
            except Exception as e:
                send_event('error', {"error": str(e)})

            return

        self.send_json(404, {"error": "Unknown endpoint"})

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        path_str = parsed.path
        query = urllib.parse.parse_qs(parsed.query)

        # 1. User deletion (disabled)
        if path_str.startswith('/api/user/'):
            auth_user = get_authenticated_user(self.headers, query)
            if not auth_user:
                return self.send_json(401, {"error": "Authentication required"})
            return self.send_json(403, {"error": "Account deletion via this endpoint is disabled"})

        # 2. History deletion (AUTH REQUIRED, strictly scoped to authenticated user)
        if path_str == '/api/history':
            auth_user = get_authenticated_user(self.headers, query)
            if not auth_user:
                return self.send_json(401, {"error": "Authentication required"})
            filter_user = query.get('user', [None])[0]
            if filter_user and filter_user.lower() != auth_user.lower():
                return self.send_json(403, {"error": "Access denied: cannot delete another user's research"})
            history = read_user_history(auth_user)
            cleared_count = len(history)
            write_user_history(auth_user, [])
            return self.send_json(200, {"success": True, "cleared": cleared_count})

        if path_str.startswith('/api/history/'):
            auth_user = get_authenticated_user(self.headers, query)
            if not auth_user:
                return self.send_json(401, {"error": "Authentication required"})
            filter_user = query.get('user', [None])[0]
            if filter_user and filter_user.lower() != auth_user.lower():
                return self.send_json(403, {"error": "Access denied: cannot delete another user's research"})
            item_id = urllib.parse.unquote(path_str.replace('/api/history/', ''))
            history = read_user_history(auth_user)
            if item_id == 'clear':
                cleared_count = len(history)
                write_user_history(auth_user, [])
                return self.send_json(200, {"success": True, "cleared": cleared_count})

            item = next((h for h in history if h.get('id') == item_id), None)
            if not item:
                all_histories = read_all_histories()
                other_item = next((h for h in all_histories if h.get('id') == item_id), None)
                if other_item:
                    return self.send_json(403, {"error": "Access denied: cannot delete another user's research"})
                return self.send_json(404, {"error": "Research session not found"})

            updated = [h for h in history if h.get('id') != item_id]
            write_user_history(auth_user, updated)
            return self.send_json(200, {"success": True, "deleted": item_id})

        self.send_json(404, {"error": "Unknown endpoint"})

