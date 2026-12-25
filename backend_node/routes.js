// ── HTTP ROUTE DISPATCHER & SECURE STATIC FILE SERVER ──
const fs = require('fs');
const path = require('path');
const url = require('url');
const crypto = require('crypto');
const {
  ROOT_DIR, PORT, MAX_BODY_SIZE, ANTHROPIC_MODEL, MIME_TYPES,
  ALLOWED_STATIC_FILES, getAllowedOrigin
} = require('./config');
const {
  hashPassword, isBreachedOrWeakPassword, verifyPassword, hashToken,
  getClientIp, checkLoginRateLimit, recordFailedLogin, clearFailedLogin,
  checkAiRateLimit, getAuthStore, saveAuthStore, getProjectsStore, saveProjectsStore,
  getAuthenticatedUser, getUserState, saveUserState,
  readUserHistory, writeUserHistory, readAllHistories
} = require('./auth');
const { stripHtmlTags, sanitizeRecord } = require('./exporters');
const {
  confirmArxivIdLookup, searchArxivPapers, synthesizeResearch
} = require('./services');
const { runWebResearchAgent } = require('./web_agent');

function sendJSON(res, status, data, req) {
  const origin = getAllowedOrigin(req);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-api-key',
    'Access-Control-Allow-Credentials': 'true',
    'Vary': 'Origin'
  });
  res.end(JSON.stringify(data));
}

function parseBody(req, callback) {
  let body = '';
  let size = 0;

  req.on('data', chunk => {
    size += chunk.length;
    if (size > MAX_BODY_SIZE) {
      req.destroy();
      callback(new Error('Payload Too Large'));
      return;
    }
    body += chunk.toString();
  });

  req.on('end', () => {
    try {
      const parsed = body ? JSON.parse(body) : {};
      callback(null, parsed);
    } catch (err) {
      callback(err, null);
    }
  });
}

function handleRequest(req, res) {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // CORS Preflight
  if (method === 'OPTIONS') {
    const origin = getAllowedOrigin(req);
    res.writeHead(204, {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-api-key',
      'Access-Control-Allow-Credentials': 'true',
      'Vary': 'Origin'
    });
    res.end();
    return;
  }

  // 1. Health check & system status
  if (pathname === '/api/ping' || pathname === '/api/status' || pathname === '/api/health') {
    const userState = getUserState();
    return sendJSON(res, 200, {
      status: 'ok',
      engine: 'Node.js Secure Engine',
      port: PORT,
      model: ANTHROPIC_MODEL,
      hasClaudeEnvKey: Boolean(process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY),
      arxivEnabled: true,
      usersCount: (userState.users || []).length,
      activeUser: userState.activeUser,
      allowedOrigin: getAllowedOrigin(req),
      time: Date.now()
    }, req);
  }

  // ── REAL USER AUTHENTICATION ENDPOINTS ──
  // Register new account
  if (pathname === '/api/auth/register' && method === 'POST') {
    parseBody(req, (err, data) => {
      if (err || !data || !data.username || !data.password) {
        return sendJSON(res, 400, { error: 'Username and password required' }, req);
      }
      const rawUser = stripHtmlTags(String(data.username)).trim();
      const rawPass = String(data.password);
      if (rawUser.length < 3 || rawUser.length > 30) {
        return sendJSON(res, 400, { error: 'Username must be 3-30 characters' }, req);
      }
      if (rawPass.length < 12 || rawPass.length > 128) {
        return sendJSON(res, 400, { error: 'Password must be between 12 and 128 characters' }, req);
      }
      if (isBreachedOrWeakPassword(rawPass)) {
        return sendJSON(res, 400, { error: 'Password is too common or appears in known data breach lists. Please choose a stronger passphrase.' }, req);
      }
      const cleanKey = rawUser.toLowerCase();
      const store = getAuthStore();
      if (store.users[cleanKey]) {
        return sendJSON(res, 409, { error: `Username "${rawUser}" is already registered. Please login.` }, req);
      }

      const salt = crypto.randomBytes(16).toString('hex');
      const passwordHash = hashPassword(rawPass, salt);
      store.users[cleanKey] = {
        username: rawUser,
        salt,
        passwordHash,
        createdAt: Date.now()
      };

      const token = 'tok_' + crypto.randomBytes(24).toString('hex');
      store.sessions[hashToken(token)] = {
        username: rawUser,
        expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000)
      };
      saveAuthStore(store);

      // Initialize default project workspace for new user
      const pStore = getProjectsStore();
      if (!pStore[rawUser]) {
        pStore[rawUser] = [
          { id: 'proj_gen', name: 'General Research', description: 'Default research workspace', createdAt: Date.now() }
        ];
        saveProjectsStore(pStore);
      }

      // Sync user profile state
      const uState = getUserState();
      uState.activeUser = rawUser;
      if (!uState.users.includes(rawUser)) uState.users.push(rawUser);
      saveUserState(uState);

      return sendJSON(res, 200, { success: true, token, user: { username: rawUser } }, req);
    });
    return;
  }

  // Login (with per-IP & per-username rate limiting + timing-safe PBKDF2 check)
  if (pathname === '/api/auth/login' && method === 'POST') {
    parseBody(req, (err, data) => {
      if (err || !data || !data.username || !data.password) {
        return sendJSON(res, 400, { error: 'Username and password required' }, req);
      }
      const rawUser = stripHtmlTags(String(data.username)).trim();
      const rawPass = String(data.password);
      const cleanKey = rawUser.toLowerCase();
      const ip = getClientIp(req);
      const lockoutKey = `${ip}:${cleanKey}`;

      const limit = checkLoginRateLimit(lockoutKey);
      if (!limit.allowed) {
        const retrySec = limit.retryAfterSec || 300;
        res.setHeader('Retry-After', String(retrySec));
        return sendJSON(res, 429, { error: `Too many failed login attempts for user '${rawUser}'. Try again in ${retrySec}s.` }, req);
      }

      const store = getAuthStore();
      const userRecord = store.users[cleanKey];

      if (!userRecord || !verifyPassword(rawPass, userRecord.salt, userRecord.passwordHash)) {
        recordFailedLogin(lockoutKey);
        return sendJSON(res, 401, { error: 'Invalid username or password' }, req);
      }

      clearFailedLogin(lockoutKey);

      const token = 'tok_' + crypto.randomBytes(24).toString('hex');
      store.sessions[hashToken(token)] = {
        username: userRecord.username,
        expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000)
      };
      saveAuthStore(store);

      const uState = getUserState();
      uState.activeUser = userRecord.username;
      saveUserState(uState);

      return sendJSON(res, 200, { success: true, token, user: { username: userRecord.username } }, req);
    });
    return;
  }

  // Session verification (Me)
  if (pathname === '/api/auth/me' && method === 'GET') {
    const authUser = getAuthenticatedUser(req);
    return sendJSON(res, 200, {
      authenticated: Boolean(authUser),
      user: authUser ? { username: authUser } : null
    }, req);
  }

  // Logout
  if (pathname === '/api/auth/logout' && method === 'POST') {
    const authHeader = req.headers['authorization'] || '';
    if (authHeader.startsWith('Bearer ')) {
      const tokenHash = hashToken(authHeader.slice(7).trim());
      const store = getAuthStore();
      if (store.sessions[tokenHash]) {
        delete store.sessions[tokenHash];
        saveAuthStore(store);
      }
    }
    return sendJSON(res, 200, { success: true }, req);
  }

  // ── SAVED RESEARCH PROJECTS ENDPOINTS (AUTH REQUIRED) ──
  if (pathname === '/api/projects') {
    const authUser = getAuthenticatedUser(req);
    if (!authUser) {
      return sendJSON(res, 401, { error: 'Authentication required' }, req);
    }
    const pStore = getProjectsStore();
    const userProjects = pStore[authUser] || [
      { id: 'proj_gen', name: 'General Research', description: 'Default research workspace', createdAt: Date.now() }
    ];

    if (method === 'GET') {
      return sendJSON(res, 200, { user: authUser, projects: userProjects }, req);
    }

    if (method === 'POST') {
      parseBody(req, (err, data) => {
        if (err || !data || !data.name) {
          return sendJSON(res, 400, { error: 'Project name is required' }, req);
        }
        const cleanName = stripHtmlTags(String(data.name)).trim().slice(0, 100);
        const cleanDesc = stripHtmlTags(String(data.description || '')).trim().slice(0, 250);
        if (!cleanName) return sendJSON(res, 400, { error: 'Project name cannot be empty' }, req);

        const newProj = {
          id: 'proj_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 4),
          name: cleanName,
          description: cleanDesc,
          createdAt: Date.now()
        };

        if (!pStore[authUser]) pStore[authUser] = [];
        pStore[authUser].push(newProj);
        saveProjectsStore(pStore);
        return sendJSON(res, 200, { success: true, project: newProj }, req);
      });
      return;
    }
  }

  // 2. User profile management (AUTH REQUIRED)
  if (pathname === '/api/user') {
    const authUser = getAuthenticatedUser(req);
    if (!authUser) {
      return sendJSON(res, 401, { error: 'Authentication required' }, req);
    }
    if (method === 'GET') {
      return sendJSON(res, 200, { activeUser: authUser, users: [authUser] }, req);
    }
    if (method === 'POST') {
      return sendJSON(res, 403, { error: 'Use /api/auth/login or /api/auth/register to switch accounts' }, req);
    }
  }

  // 3. User deletion (AUTH REQUIRED, self only)
  if (pathname.startsWith('/api/user/')) {
    const authUser = getAuthenticatedUser(req);
    if (!authUser) {
      return sendJSON(res, 401, { error: 'Authentication required' }, req);
    }
    return sendJSON(res, 403, { error: 'Account deletion via this endpoint is disabled' }, req);
  }

  // 4. Research history: list & query (AUTH REQUIRED, strictly scoped to authenticated user)
  if (pathname === '/api/history') {
    const authUser = getAuthenticatedUser(req);
    if (!authUser) {
      return sendJSON(res, 401, { error: 'Authentication required to access research history' }, req);
    }
    const filterUser = parsedUrl.query.user;
    if (filterUser && filterUser.toLowerCase() !== authUser.toLowerCase()) {
      return sendJSON(res, 403, { error: 'Access denied: cannot access another user\'s history' }, req);
    }
    if (method === 'GET') {
      return sendJSON(res, 200, readUserHistory(authUser), req);
    }
    if (method === 'DELETE') {
      const history = readUserHistory(authUser);
      const count = history.length;
      writeUserHistory(authUser, []);
      return sendJSON(res, 200, { success: true, cleared: count }, req);
    }
  }

  // 5. Research history: single item actions (AUTH REQUIRED, strictly scoped to authenticated user)
  if (pathname.startsWith('/api/history/')) {
    const authUser = getAuthenticatedUser(req);
    if (!authUser) {
      return sendJSON(res, 401, { error: 'Authentication required' }, req);
    }
    const filterUser = parsedUrl.query.user;
    if (filterUser && filterUser.toLowerCase() !== authUser.toLowerCase()) {
      return sendJSON(res, 403, { error: 'Access denied: cannot access another user\'s history' }, req);
    }

    const id = decodeURIComponent(pathname.replace('/api/history/', ''));
    const history = readUserHistory(authUser);

    if (method === 'GET') {
      const item = history.find(h => h.id === id);
      if (item) return sendJSON(res, 200, item, req);
      const allHistories = readAllHistories();
      const otherItem = allHistories.find(h => h.id === id);
      if (otherItem) {
        return sendJSON(res, 403, { error: 'Access denied: cannot access another user\'s history' }, req);
      }
      return sendJSON(res, 404, { error: 'Research session not found' }, req);
    }

    if (method === 'DELETE') {
      if (id === 'clear') {
        const count = history.length;
        writeUserHistory(authUser, []);
        return sendJSON(res, 200, { success: true, cleared: count }, req);
      }
      const existing = history.find(h => h.id === id);
      if (!existing) {
        const allHistories = readAllHistories();
        const otherItem = allHistories.find(h => h.id === id);
        if (otherItem) {
          return sendJSON(res, 403, { error: "Access denied: cannot delete another user's research" }, req);
        }
        return sendJSON(res, 404, { error: 'Research session not found' }, req);
      }
      const updated = history.filter(h => h.id !== id);
      writeUserHistory(authUser, updated);
      return sendJSON(res, 200, { success: true, deleted: id }, req);
    }
  }

  // 6. Direct arXiv paper search & lookup confirmation endpoints
  if (pathname === '/api/search/papers/confirm' && method === 'GET') {
    const paperId = parsedUrl.query.id || '';
    confirmArxivIdLookup(paperId).then(result => {
      sendJSON(res, 200, { id: paperId, confirmed: result.confirmed, status: result.status }, req);
    }).catch(() => {
      sendJSON(res, 200, { id: paperId, confirmed: false, status: 'unreachable' }, req);
    });
    return;
  }

  if (pathname === '/api/search/papers' && method === 'GET') {
    const query = parsedUrl.query.q || 'multi agent reinforcement learning';
    searchArxivPapers(query, 5).then(result => {
      sendJSON(res, 200, { query, ...result }, req);
    }).catch(err => {
      sendJSON(res, 500, { error: err.message }, req);
    });
    return;
  }

  // 7. Save research record (AUTH REQUIRED, strictly scoped to authenticated user)
  if (pathname === '/api/research' && method === 'POST') {
    const authUser = getAuthenticatedUser(req);
    if (!authUser) {
      return sendJSON(res, 401, { error: 'Authentication required' }, req);
    }
    parseBody(req, (err, data) => {
      if (err || !data || !data.id || !data.query) {
        return sendJSON(res, 400, { error: 'Invalid research data payload: id and query are required' }, req);
      }

      // Sanitize all input fields against XSS and force owner to authUser
      const sanitized = sanitizeRecord(data);
      sanitized.user = authUser;

      const history = readUserHistory(authUser);
      const existingIdx = history.findIndex(h => h.id === sanitized.id);
      if (existingIdx >= 0) {
        history[existingIdx] = sanitized;
      } else {
        history.unshift(sanitized);
      }
      writeUserHistory(authUser, history);
      return sendJSON(res, 200, { success: true, saved: sanitized }, req);
    });
    return;
  }

  // 7b. Reset user's workspace to curated demo seed record (AUTH REQUIRED)
  if (pathname === '/api/demo/reset' && method === 'POST') {
    const authUser = getAuthenticatedUser(req);
    if (!authUser) {
      return sendJSON(res, 401, { error: 'Authentication required' }, req);
    }
    let seed = [];
    try {
      const seedPath = path.join(ROOT_DIR, 'research_history.json');
      if (fs.existsSync(seedPath)) {
        const parsed = JSON.parse(fs.readFileSync(seedPath, 'utf-8'));
        if (Array.isArray(parsed)) {
          seed = parsed.map(item => {
            const clean = sanitizeRecord({ ...item });
            clean.user = authUser;
            return clean;
          });
        }
      }
    } catch (e) {}
    writeUserHistory(authUser, seed);
    return sendJSON(res, 200, { success: true, count: seed.length, records: seed }, req);
  }

  // 7c. Live Google & Web AI Research Agent (works immediately for demo & logged-in users, rate-limited)
  if (pathname === '/api/agent/research' && method === 'POST') {
    const authUser = getAuthenticatedUser(req);
    const ip = getClientIp(req);
    const aiLimitKey = `${ip}:${(authUser || 'guest').toLowerCase()}`;
    const aiLimit = checkAiRateLimit(aiLimitKey);
    if (!aiLimit.allowed) {
      res.setHeader('Retry-After', String(aiLimit.retryAfterSec));
      return sendJSON(res, 429, { error: `AI agent rate limit exceeded. Try again in ${aiLimit.retryAfterSec}s.` }, req);
    }
    parseBody(req, async (err, data) => {
      if (err || !data || !data.query) {
        return sendJSON(res, 400, { error: 'Missing topic inquiry query' }, req);
      }
      const film = data.film || { title: 'Academic Research', discipline: 'Interdisciplinary' };
      const query = stripHtmlTags(String(data.query)).trim().slice(0, 500);
      const mode = data.mode || 'notes';
      const user = authUser || stripHtmlTags(String(data.user || 'DemoResearcher')).slice(0, 40) || 'DemoResearcher';
      const project = stripHtmlTags(String(data.project || 'General Research'));
      const apiKey = req.headers['x-api-key'] || data.apiKey;

      try {
        const synthesized = await runWebResearchAgent(film, query, mode, apiKey);
        const id = 'res_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
        const timestamp = Date.now();
        const dateFormatted = new Date().toLocaleDateString('en-US', {
          month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
        const completeRecord = sanitizeRecord({
          id,
          user,
          project,
          timestamp,
          dateFormatted,
          preferredMode: mode,
          filmId: film.id || 'valley',
          filmTitle: film.title || 'Academic Module',
          discipline: film.discipline || film.category || 'Interdisciplinary',
          sub: film.sub || `${(film.discipline || 'RESEARCH').toUpperCase()} · DYNAMICS & RESEARCH`,
          category: film.discipline || film.category || 'Interdisciplinary',
          year: film.year || 2024,
          pages: film.pages || 100,
          query,
          ...synthesized
        });

        if (authUser) {
          const userHistory = readUserHistory(authUser);
          userHistory.unshift(completeRecord);
          writeUserHistory(authUser, userHistory);
        }
        return sendJSON(res, 200, { success: true, record: completeRecord }, req);
      } catch (agentErr) {
        return sendJSON(res, 500, { error: agentErr.message || 'Web agent execution failed' }, req);
      }
    });
    return;
  }

  // 8. Real-time Streaming Research Synthesis (SSE, AUTH REQUIRED + AI RATE LIMIT)
  if (pathname === '/api/research/stream' && method === 'POST') {
    const authUser = getAuthenticatedUser(req);
    if (!authUser) {
      return sendJSON(res, 401, { error: 'Authentication required' }, req);
    }
    const aiLimitKey = `${getClientIp(req)}:${authUser.toLowerCase()}`;
    const aiLimit = checkAiRateLimit(aiLimitKey);
    if (!aiLimit.allowed) {
      res.setHeader('Retry-After', String(aiLimit.retryAfterSec));
      return sendJSON(res, 429, { error: `AI synthesis rate limit exceeded. Try again in ${aiLimit.retryAfterSec}s.` }, req);
    }
    parseBody(req, async (err, data) => {
      if (err || !data.query) return sendJSON(res, 400, { error: 'Missing topic inquiry query' }, req);

      const film = data.film || { title: 'Academic Research', discipline: 'Interdisciplinary' };
      const query = stripHtmlTags(String(data.query)).trim();
      const mode = data.mode || 'notes';
      const user = authUser;
      const project = stripHtmlTags(String(data.project || 'General Research'));
      const apiKey = req.headers['x-api-key'] || data.apiKey;

      // Start SSE with restricted Origin
      const origin = getAllowedOrigin(req);
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Credentials': 'true',
        'Vary': 'Origin'
      });

      const sendEvent = (event, payload) => {
        res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
      };

      try {
        const synthesized = await runWebResearchAgent(film, query, mode, apiKey, (step, msg) => {
          sendEvent('progress', { step, msg });
        });

        const id = 'res_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
        const timestamp = Date.now();
        const dateFormatted = new Date().toLocaleDateString('en-US', {
          month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });

        const completeRecord = sanitizeRecord({
          id,
          user,
          project,
          timestamp,
          dateFormatted,
          preferredMode: mode,
          filmId: film.id || 'valley',
          filmTitle: film.title,
          discipline: film.discipline || film.category,
          sub: film.sub || `${(film.discipline || 'RESEARCH').toUpperCase()} · DYNAMICS & RESEARCH`,
          category: film.discipline || film.category,
          year: film.year || 2024,
          pages: film.pages || 100,
          query,
          ...synthesized
        });

        // Persist to user history
        const userHistory = readUserHistory(user);
        userHistory.unshift(completeRecord);
        writeUserHistory(user, userHistory);

        sendEvent('complete', { record: completeRecord });
        res.end();
      } catch (streamErr) {
        sendEvent('error', { error: streamErr.message });
        res.end();
      }
    });
    return;
  }

  // ── SECURE STATIC FILE SERVING ──
  // Enforces a strict whitelist: blocks all .json, server files, .py, .bat, .env, hidden files
  let safePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const basename = path.basename(safePath);

  // Security checks: block directory traversal and unapproved files
  if (safePath.includes('..') || safePath.includes('\0') || !ALLOWED_STATIC_FILES.has(basename)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden: Access to sensitive or unlisted files is restricted.');
    return;
  }

  const filePath = path.join(ROOT_DIR, safePath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const origin = getAllowedOrigin(req);
    res.writeHead(200, {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': origin,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN'
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

module.exports = { handleRequest, sendJSON, parseBody };
