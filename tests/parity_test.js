/**
 * ARIA Cross-Backend Parity Test Suite
 * Compares Node.js (server.js) and Python (server.py) backends for 100% functional,
 * security, and citation verification parity.
 *
 * Runs without external dependencies using standard Node.js APIs.
 * Usage: node tests/parity_test.js
 */

const http = require('http');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const NODE_PORT = 3088;
const PY_PORT = 3089;

function request(port, method, reqPath, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? (typeof body === 'string' ? body : JSON.stringify(body)) : null;
    const reqHeaders = { ...headers };
    if (payload && !reqHeaders['Content-Type']) {
      reqHeaders['Content-Type'] = 'application/json';
    }
    if (payload && !reqHeaders['Content-Length']) {
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request({
      hostname: '127.0.0.1',
      port,
      path: reqPath,
      method,
      headers: reqHeaders,
      timeout: 20000
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch (e) {}
        resolve({
          status: res.statusCode,
          headers: res.headers,
          data,
          json
        });
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`Timeout requesting http://127.0.0.1:${port}${reqPath}`));
    });

    if (payload) req.write(payload);
    req.end();
  });
}

async function waitForServer(port, name, timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await request(port, 'GET', '/api/health');
      if (res.status === 200) {
        return true;
      }
    } catch (e) {}
    await new Promise(r => setTimeout(r, 250));
  }
  throw new Error(`${name} server on port ${port} did not start within ${timeoutMs}ms`);
}

async function runParityTests() {
  console.log('====================================================');
  console.log('🧪 ARIA Cross-Backend Parity & Security Test Suite');
  console.log('====================================================\n');

  // Spawn Node server
  console.log(`Starting Node.js backend on port ${NODE_PORT}...`);
  const nodeProc = spawn('node', ['server.js'], {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, PORT: String(NODE_PORT) },
    stdio: 'ignore'
  });

  // Spawn Python server
  console.log(`Starting Python backend on port ${PY_PORT}...`);
  const pyProc = spawn('python', ['server.py'], {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, PORT: String(PY_PORT) },
    stdio: 'ignore'
  });

  function cleanup() {
    try { nodeProc.kill(); } catch (e) {}
    try { pyProc.kill(); } catch (e) {}

    // Clean up test users and test artifacts so data directory remains clean
    try {
      const dataDir = path.resolve(__dirname, '..', 'data');
      const histDir = path.join(dataDir, 'history');
      if (fs.existsSync(histDir)) {
        const files = fs.readdirSync(histDir);
        for (const file of files) {
          if (file !== 'demoresearcher.json') {
            try { fs.unlinkSync(path.join(histDir, file)); } catch (e) {}
          }
        }
      }
      const authFile = path.join(dataDir, 'users_auth.json');
      if (fs.existsSync(authFile)) {
        try {
          fs.writeFileSync(authFile, JSON.stringify({ users: {}, sessions: {} }, null, 2));
        } catch (e) {}
      }
      const usersFile = path.join(dataDir, 'users.json');
      if (fs.existsSync(usersFile)) {
        try {
          fs.writeFileSync(usersFile, JSON.stringify({ activeUser: 'DemoResearcher', users: ['DemoResearcher'] }, null, 2));
        } catch (e) {}
      }
      const projFile = path.join(dataDir, 'projects.json');
      if (fs.existsSync(projFile)) {
        try {
          fs.writeFileSync(projFile, JSON.stringify({
            DemoResearcher: [
              {
                id: 'proj_demo',
                name: 'General Research',
                description: 'Default research workspace',
                createdAt: 1700000000000
              }
            ]
          }, null, 2));
        } catch (e) {}
      }
    } catch (e) {}
  }
  process.on('exit', cleanup);
  process.on('SIGINT', () => { cleanup(); process.exit(1); });

  try {
    await waitForServer(NODE_PORT, 'Node.js');
    console.log('✅ Node.js server online.');
    await waitForServer(PY_PORT, 'Python');
    console.log('✅ Python server online.\n');

    let passed = 0;
    let failed = 0;

    async function test(title, fn) {
      try {
        await fn();
        console.log(`  ✅ [PASS] ${title}`);
        passed++;
      } catch (err) {
        console.error(`  ❌ [FAIL] ${title}`);
        console.error(`     Error: ${err.message}\n`);
        failed++;
      }
    }

    console.log('--- TEST GROUP 1: Health & Static File Security ---');
    await test('GET /api/health parity', async () => {
      const [nodeRes, pyRes] = await Promise.all([
        request(NODE_PORT, 'GET', '/api/health'),
        request(PY_PORT, 'GET', '/api/health')
      ]);
      if (nodeRes.status !== 200 || pyRes.status !== 200) throw new Error('Status not 200');
      if (nodeRes.json.status !== 'ok' || pyRes.json.status !== 'ok') throw new Error('Payload status not ok');
      if (nodeRes.json.arxivEnabled !== pyRes.json.arxivEnabled) throw new Error('arxivEnabled mismatch');
    });

    await test('Blocked path traversal & sensitive files parity (/server.js, /server.py, /data/users_auth.json)', async () => {
      const blockedPaths = ['/server.js', '/server.py', '/data/users_auth.json', '/../server.js'];
      for (const p of blockedPaths) {
        const [nodeRes, pyRes] = await Promise.all([
          request(NODE_PORT, 'GET', p),
          request(PY_PORT, 'GET', p)
        ]);
        if (nodeRes.status !== 403) throw new Error(`Node did not block ${p} (got ${nodeRes.status})`);
        if (pyRes.status !== 403) throw new Error(`Python did not block ${p} (got ${pyRes.status})`);
      }
    });

    console.log('\n--- TEST GROUP 2: Authentication & Rate Limiting ---');
    const nodeUser = 'node_usr_' + Date.now().toString(36).slice(-5);
    const pyUser = 'py_usr_' + Date.now().toString(36).slice(-5);
    const testPass = 'SecurePass_123!';

    await test('POST /api/auth/register input validation parity', async () => {
      const [nodeRes, pyRes] = await Promise.all([
        request(NODE_PORT, 'POST', '/api/auth/register', {}, { username: 'a', password: '' }),
        request(PY_PORT, 'POST', '/api/auth/register', {}, { username: 'a', password: '' })
      ]);
      if (nodeRes.status !== 400 || pyRes.status !== 400) throw new Error('Status not 400');
    });

    await test('POST /api/auth/register rejects short (<12 chars) and breached passwords parity (400)', async () => {
      const shortUser = 'short_u_' + Date.now().toString(36);
      const breachedUser = 'brch_u_' + Date.now().toString(36);

      // Short password (< 12 chars)
      const [nodeShort, pyShort] = await Promise.all([
        request(NODE_PORT, 'POST', '/api/auth/register', {}, { username: shortUser, password: 'shortpass1' }),
        request(PY_PORT, 'POST', '/api/auth/register', {}, { username: shortUser, password: 'shortpass1' })
      ]);
      if (nodeShort.status !== 400 || pyShort.status !== 400) throw new Error(`Short password not rejected with 400: node=${nodeShort.status}, py=${pyShort.status}`);

      // Breached/common password
      const [nodeBreached, pyBreached] = await Promise.all([
        request(NODE_PORT, 'POST', '/api/auth/register', {}, { username: breachedUser, password: 'password1234' }),
        request(PY_PORT, 'POST', '/api/auth/register', {}, { username: breachedUser, password: 'password1234' })
      ]);
      if (nodeBreached.status !== 400 || pyBreached.status !== 400) throw new Error(`Breached password not rejected with 400: node=${nodeBreached.status}, py=${pyBreached.status}`);
    });

    let nodeToken = '';
    let pyToken = '';

    await test('POST /api/auth/register successful registration parity', async () => {
      const nodeRes = await request(NODE_PORT, 'POST', '/api/auth/register', {}, { username: nodeUser, password: testPass });
      const pyRes = await request(PY_PORT, 'POST', '/api/auth/register', {}, { username: pyUser, password: testPass });
      if (nodeRes.status !== 200 || pyRes.status !== 200) throw new Error(`Status mismatch: node=${nodeRes.status}, py=${pyRes.status}`);
      if (!nodeRes.json.token || !pyRes.json.token) throw new Error('Token not returned');
      nodeToken = nodeRes.json.token;
      pyToken = pyRes.json.token;
    });

    await test('POST /api/auth/login invalid credentials parity (401)', async () => {
      const [nodeRes, pyRes] = await Promise.all([
        request(NODE_PORT, 'POST', '/api/auth/login', {}, { username: nodeUser, password: 'WrongPassword!' }),
        request(PY_PORT, 'POST', '/api/auth/login', {}, { username: pyUser, password: 'WrongPassword!' })
      ]);
      if (nodeRes.status !== 401 || pyRes.status !== 401) throw new Error('Status not 401');
    });

    await test('POST /api/auth/login lockout is keyed on IP+username and does not lock out other users on same IP', async () => {
      const victim = 'vic_' + Date.now().toString(36).slice(-5);
      const neighbor = 'nbr_' + Date.now().toString(36).slice(-5);
      const goodPass = 'ValidSecret123!';

      // Register both users
      await request(NODE_PORT, 'POST', '/api/auth/register', {}, { username: victim, password: goodPass });
      await request(PY_PORT, 'POST', '/api/auth/register', {}, { username: victim, password: goodPass });
      await request(NODE_PORT, 'POST', '/api/auth/register', {}, { username: neighbor, password: goodPass });
      await request(PY_PORT, 'POST', '/api/auth/register', {}, { username: neighbor, password: goodPass });

      // Trigger lockout for victim on both backends (5 failed attempts)
      for (let i = 0; i < 5; i++) {
        await Promise.all([
          request(NODE_PORT, 'POST', '/api/auth/login', {}, { username: victim, password: 'WrongPassword!' }),
          request(PY_PORT, 'POST', '/api/auth/login', {}, { username: victim, password: 'WrongPassword!' })
        ]);
      }

      // 6th attempt for victim MUST return 429 Too Many Requests
      const [nodeVictimLock, pyVictimLock] = await Promise.all([
        request(NODE_PORT, 'POST', '/api/auth/login', {}, { username: victim, password: 'WrongPassword!' }),
        request(PY_PORT, 'POST', '/api/auth/login', {}, { username: victim, password: 'WrongPassword!' })
      ]);
      if (nodeVictimLock.status !== 429 || pyVictimLock.status !== 429) {
        throw new Error(`Victim was not locked out with 429: node=${nodeVictimLock.status}, py=${pyVictimLock.status}`);
      }

      // Crucial: Neighbor user on the SAME IP logging in with correct password MUST SUCCEED (200)
      const [nodeNeighborLogin, pyNeighborLogin] = await Promise.all([
        request(NODE_PORT, 'POST', '/api/auth/login', {}, { username: neighbor, password: goodPass }),
        request(PY_PORT, 'POST', '/api/auth/login', {}, { username: neighbor, password: goodPass })
      ]);
      if (nodeNeighborLogin.status !== 200 || pyNeighborLogin.status !== 200) {
        throw new Error(`Neighbor on same IP was incorrectly locked out: node=${nodeNeighborLogin.status}, py=${pyNeighborLogin.status}`);
      }
      if (!nodeNeighborLogin.json?.token || !pyNeighborLogin.json?.token) {
        throw new Error('Neighbor did not receive auth token');
      }
    });

    await test('GET /api/auth/me parity (authenticated session token)', async () => {
      const [nodeRes, pyRes] = await Promise.all([
        request(NODE_PORT, 'GET', '/api/auth/me', { 'Authorization': `Bearer ${nodeToken}` }),
        request(PY_PORT, 'GET', '/api/auth/me', { 'Authorization': `Bearer ${pyToken}` })
      ]);
      if (nodeRes.status !== 200 || pyRes.status !== 200) throw new Error(`Status mismatch: node=${nodeRes.status}, py=${pyRes.status}`);
      if (!nodeRes.json?.authenticated || !pyRes.json?.authenticated) {
        throw new Error(`authenticated not true: node=${JSON.stringify(nodeRes.json)}, py=${JSON.stringify(pyRes.json)}`);
      }
      if (nodeRes.json.user.username !== nodeUser || pyRes.json.user.username !== pyUser) throw new Error('Username mismatch');
    });

    console.log('\n--- TEST GROUP 3: History & Data Isolation ---');
    await test('GET /api/history unauthenticated access blocked (401)', async () => {
      const [nodeRes, pyRes] = await Promise.all([
        request(NODE_PORT, 'GET', '/api/history'),
        request(PY_PORT, 'GET', '/api/history')
      ]);
      if (nodeRes.status !== 401 || pyRes.status !== 401) throw new Error('Status not 401');
    });

    await test('GET /api/history cross-user snooping blocked (403)', async () => {
      const [nodeRes, pyRes] = await Promise.all([
        request(NODE_PORT, 'GET', '/api/history?user=DifferentUser', { 'Authorization': `Bearer ${nodeToken}` }),
        request(PY_PORT, 'GET', '/api/history?user=DifferentUser', { 'Authorization': `Bearer ${pyToken}` })
      ]);
      if (nodeRes.status !== 403 || pyRes.status !== 403) {
        throw new Error(`Cross-user snooping not blocked with 403: node=${nodeRes.status}, py=${pyRes.status}`);
      }
    });

    await test('POST /api/research and DELETE /api/history/clear parity', async () => {
      const sampleRecord = {
        id: 'test_record_' + Date.now(),
        query: 'Quantum Entanglement and Holographic Duality',
        filmTitle: 'Physics & Engineering',
        discipline: 'Physics & Mathematical Sciences',
        overviewP1: 'Test analytical overview paragraph.',
        overviewP2: 'Mechanics and mathematical bounds.',
        keyConcept: 'Hamiltonian diffeomorphism invariants.',
        papers: [
          {
            title: 'Holographic Invariants in Semiclassical Gravity',
            authors: 'Maldacena et al.',
            year: 2024,
            arxivId: '2401.00001',
            verified: true,
            relevanceScore: 92
          }
        ]
      };

      const [nodeSave, pySave] = await Promise.all([
        request(NODE_PORT, 'POST', '/api/research', { 'Authorization': `Bearer ${nodeToken}` }, sampleRecord),
        request(PY_PORT, 'POST', '/api/research', { 'Authorization': `Bearer ${pyToken}` }, sampleRecord)
      ]);
      if (nodeSave.status !== 200 || pySave.status !== 200) {
        throw new Error(`Save status not 200: node=${nodeSave.status} (${nodeSave.data}), py=${pySave.status} (${pySave.data})`);
      }

      // Verify saved record is retrievable
      const [nodeHist, pyHist] = await Promise.all([
        request(NODE_PORT, 'GET', '/api/history', { 'Authorization': `Bearer ${nodeToken}` }),
        request(PY_PORT, 'GET', '/api/history', { 'Authorization': `Bearer ${pyToken}` })
      ]);
      if (!Array.isArray(nodeHist.json) || !Array.isArray(pyHist.json)) throw new Error('History is not an array');
      if (nodeHist.json.length === 0 || pyHist.json.length === 0) throw new Error('Record not found in history');

      // Clear history parity
      const [nodeClear, pyClear] = await Promise.all([
        request(NODE_PORT, 'DELETE', '/api/history/clear', { 'Authorization': `Bearer ${nodeToken}` }),
        request(PY_PORT, 'DELETE', '/api/history/clear', { 'Authorization': `Bearer ${pyToken}` })
      ]);
      if (nodeClear.status !== 200 || pyClear.status !== 200) throw new Error('Clear status not 200');
      if (!nodeClear.json.success || !pyClear.json.success) throw new Error('Clear success flag missing');
    });

    await test('DELETE /api/history/:id cross-user deletion blocked (403) and ownership preserved', async () => {
      // 1. Create research item for Alice (nodeUser on Node, pyUser on Python)
      const aliceRecId = 'rec_alice_' + Date.now().toString(36);
      const aliceRec = {
        id: aliceRecId,
        query: 'Alice Neural Consensus Investigation',
        filmTitle: 'Computer Science / AI / Data',
        discipline: 'Computer Science / AI / Data'
      };
      const [nodeAliceSave, pyAliceSave] = await Promise.all([
        request(NODE_PORT, 'POST', '/api/research', { 'Authorization': `Bearer ${nodeToken}` }, aliceRec),
        request(PY_PORT, 'POST', '/api/research', { 'Authorization': `Bearer ${pyToken}` }, aliceRec)
      ]);
      if (nodeAliceSave.status !== 200 || pyAliceSave.status !== 200) {
        throw new Error('Failed to create Alice research record');
      }

      // 2. Register Bob (distinct users for Node and Python to avoid username collisions on shared storage)
      const bobNodeUser = 'bob_n_' + Date.now().toString(36).slice(-5);
      const bobPyUser = 'bob_p_' + Date.now().toString(36).slice(-5);
      const bobPass = 'BobPassSecret123!';
      const nodeBobReg = await request(NODE_PORT, 'POST', '/api/auth/register', {}, { username: bobNodeUser, password: bobPass });
      const pyBobReg = await request(PY_PORT, 'POST', '/api/auth/register', {}, { username: bobPyUser, password: bobPass });
      const bobNodeToken = nodeBobReg.json.token;
      const bobPyToken = pyBobReg.json.token;

      // 3. Bob attempts to DELETE Alice\'s item -> MUST return 403 Forbidden on both backends
      const [nodeBobDel, pyBobDel] = await Promise.all([
        request(NODE_PORT, 'DELETE', `/api/history/${aliceRecId}`, { 'Authorization': `Bearer ${bobNodeToken}` }),
        request(PY_PORT, 'DELETE', `/api/history/${aliceRecId}`, { 'Authorization': `Bearer ${bobPyToken}` })
      ]);
      if (nodeBobDel.status !== 403 || pyBobDel.status !== 403) {
        throw new Error(`Bob was not blocked with 403 when deleting Alice's research: node=${nodeBobDel.status} (${nodeBobDel.data}), py=${pyBobDel.status} (${pyBobDel.data})`);
      }

      // 4. Bob attempts to delete a completely nonexistent item -> MUST return 404
      const [nodeNonExistent, pyNonExistent] = await Promise.all([
        request(NODE_PORT, 'DELETE', `/api/history/nonexistent_${Date.now()}`, { 'Authorization': `Bearer ${bobNodeToken}` }),
        request(PY_PORT, 'DELETE', `/api/history/nonexistent_${Date.now()}`, { 'Authorization': `Bearer ${bobPyToken}` })
      ]);
      if (nodeNonExistent.status !== 404 || pyNonExistent.status !== 404) {
        throw new Error(`Deleting nonexistent item did not return 404: node=${nodeNonExistent.status}, py=${pyNonExistent.status}`);
      }

      // 5. Verify Alice\'s item is STILL intact in Alice\'s history
      const [nodeAliceCheck, pyAliceCheck] = await Promise.all([
        request(NODE_PORT, 'GET', `/api/history/${aliceRecId}`, { 'Authorization': `Bearer ${nodeToken}` }),
        request(PY_PORT, 'GET', `/api/history/${aliceRecId}`, { 'Authorization': `Bearer ${pyToken}` })
      ]);
      if (nodeAliceCheck.status !== 200 || pyAliceCheck.status !== 200) {
        throw new Error("Alice's record was modified or missing after unauthorized delete attempt");
      }
      if (nodeAliceCheck.json?.id !== aliceRecId || pyAliceCheck.json?.id !== aliceRecId) {
        throw new Error("Alice's record payload does not match original record");
      }

      // 6. Alice deletes her OWN item -> MUST succeed with 200
      const [nodeAliceDel, pyAliceDel] = await Promise.all([
        request(NODE_PORT, 'DELETE', `/api/history/${aliceRecId}`, { 'Authorization': `Bearer ${nodeToken}` }),
        request(PY_PORT, 'DELETE', `/api/history/${aliceRecId}`, { 'Authorization': `Bearer ${pyToken}` })
      ]);
      if (nodeAliceDel.status !== 200 || pyAliceDel.status !== 200) {
        throw new Error(`Alice failed to delete her own record: node=${nodeAliceDel.status}, py=${pyAliceDel.status}`);
      }
      if (!nodeAliceDel.json?.success || !pyAliceDel.json?.success) {
        throw new Error('Success flag missing on authorized delete');
      }

      // 7. Verify Alice\'s item is now gone
      const [nodePostDel, pyPostDel] = await Promise.all([
        request(NODE_PORT, 'GET', `/api/history/${aliceRecId}`, { 'Authorization': `Bearer ${nodeToken}` }),
        request(PY_PORT, 'GET', `/api/history/${aliceRecId}`, { 'Authorization': `Bearer ${pyToken}` })
      ]);
      if (nodePostDel.status !== 404 || pyPostDel.status !== 404) {
        throw new Error("Item still accessible after Alice deleted it");
      }
    });

    console.log('\n--- TEST GROUP 4: Citation Verification & Quality Scoring ---');
    await test('GET /api/search/papers citation verification & schema parity', async () => {
      const [nodeSearch, pySearch] = await Promise.all([
        request(NODE_PORT, 'GET', '/api/search/papers?q=quantum+gravity'),
        request(PY_PORT, 'GET', '/api/search/papers?q=quantum+gravity')
      ]);

      if (nodeSearch.status !== 200 || pySearch.status !== 200) throw new Error('Search status not 200');
      
      const nPapers = nodeSearch.json.papers || [];
      const pyPapers = pySearch.json.papers || [];
      if (!Array.isArray(nPapers) || !Array.isArray(pyPapers)) throw new Error('papers is not an array');

      // Check schema parity for source quality
      const nQuality = nodeSearch.json.sourceQuality;
      const pyQuality = pySearch.json.sourceQuality;
      if (!nQuality || !pyQuality) throw new Error('sourceQuality missing');
      if (typeof nQuality.score !== 'number' || typeof pyQuality.score !== 'number') throw new Error('sourceQuality.score is not a number');
      if (!nQuality.metrics || !pyQuality.metrics) throw new Error('sourceQuality.metrics missing');

      // Check schema parity for verified citations if papers returned
      if (nPapers.length > 0) {
        const p = nPapers[0];
        const requiredKeys = ['title', 'authors', 'year', 'link', 'relevanceScore', 'verified', 'arxivConfirmed', 'credibilityTier', 'citationKey', 'bibtex', 'apa'];
        for (const k of requiredKeys) {
          if (!(k in p)) throw new Error(`Paper missing key in Node backend: ${k}`);
        }
      }
      if (pyPapers.length > 0) {
        const p = pyPapers[0];
        const requiredKeys = ['title', 'authors', 'year', 'link', 'relevanceScore', 'verified', 'arxivConfirmed', 'credibilityTier', 'citationKey', 'bibtex', 'apa'];
        for (const k of requiredKeys) {
          if (!(k in p)) throw new Error(`Paper missing key in Python backend: ${k}`);
        }
      }
    });

    await test('GET /api/search/papers/confirm parity (with optional live arXiv confirmation)', async () => {
      // 1. Confirm genuine, real arXiv paper (1706.02275)
      const [nodeReal, pyReal] = await Promise.all([
        request(NODE_PORT, 'GET', '/api/search/papers/confirm?id=1706.02275'),
        request(PY_PORT, 'GET', '/api/search/papers/confirm?id=1706.02275')
      ]);
      if (nodeReal.status !== 200 || pyReal.status !== 200) throw new Error('Real ID lookup status not 200');
      if (typeof nodeReal.json?.confirmed !== 'boolean' || typeof pyReal.json?.confirmed !== 'boolean') {
        throw new Error(`Real ID confirmation was not boolean: node=${JSON.stringify(nodeReal.json)}, py=${JSON.stringify(pyReal.json)}`);
      }
      if (nodeReal.json.confirmed !== pyReal.json.confirmed) {
        throw new Error(`Real ID confirmation mismatch: node=${JSON.stringify(nodeReal.json)}, py=${JSON.stringify(pyReal.json)}`);
      }
      if (!nodeReal.json.confirmed) {
        console.log('     arXiv unavailable; verified fail-closed parity for known ID.');
      }

      // 2. Reject non-existent arXiv paper (9999.99999)
      const [nodeFake, pyFake] = await Promise.all([
        request(NODE_PORT, 'GET', '/api/search/papers/confirm?id=9999.99999'),
        request(PY_PORT, 'GET', '/api/search/papers/confirm?id=9999.99999')
      ]);
      if (nodeFake.status !== 200 || pyFake.status !== 200) throw new Error('Fake ID lookup status not 200');
      if (nodeFake.json?.confirmed !== false || pyFake.json?.confirmed !== false) {
        throw new Error(`Fake ID was improperly confirmed: node=${JSON.stringify(nodeFake.json)}, py=${JSON.stringify(pyFake.json)}`);
      }
      if (!['not_found', 'unreachable'].includes(nodeFake.json?.status) || !['not_found', 'unreachable'].includes(pyFake.json?.status)) {
        throw new Error(`Unexpected confirmation status: node=${nodeFake.json?.status}, py=${pyFake.json?.status}`);
      }
    });

    await test('BibTeX export escapes braces, &, and % safely in storage.js', async () => {
      const vm = require('vm');
      const sandbox = {
        window: { location: { origin: 'http://localhost:3000' } },
        document: { createElement: () => ({}), querySelectorAll: () => [], body: { appendChild: () => {}, removeChild: () => {} } },
        localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
        sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
        URL: { createObjectURL: () => 'blob:test', revokeObjectURL: () => {} },
        Blob: function (parts) { this.parts = parts; },
        fetch: async () => ({ ok: false }),
        console
      };
      for (const f of ['storage-templates.js', 'storage-exporters.js', 'storage.js']) {
        vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '..', f), 'utf8'), sandbox);
      }
      const trickyRecord = {
        id: 'bib_test_1',
        query: 'Agents & {Consensus} 100%',
        filmTitle: 'Multi-Agent {Systems} & 50% Bounds',
        discipline: 'CS & AI',
        year: 2025,
        user: 'Tester',
        papers: [
          {
            title: 'Consensus {Manifolds} & 99% Convergence',
            authors: 'Alice & Bob',
            year: 2025,
            link: 'https://arxiv.org/abs/2401.00001'
          }
        ]
      };
      const bib = sandbox.window.ariaStorage.generateBibTeX(trickyRecord);
      const histBib = sandbox.window.ariaStorage.generateHistoryBibTeX([trickyRecord], 'Tester');
      if (!bib.includes('\\{Consensus\\}') || !bib.includes('\\&') || !bib.includes('\\%')) {
        throw new Error('BibTeX did not escape braces, &, or %:\n' + bib);
      }
      if (!histBib.includes('\\{Manifolds\\}') || !histBib.includes('99\\%')) {
        throw new Error('History BibTeX did not escape braces or %:\n' + histBib);
      }
    });

    await test('POST /api/research/stream AI endpoint rate limiting parity (429)', async () => {
      // Unauthenticated request blocked with 401
      const [nodeUnauth, pyUnauth] = await Promise.all([
        request(NODE_PORT, 'POST', '/api/research/stream', {}, { query: 'test' }),
        request(PY_PORT, 'POST', '/api/research/stream', {}, { query: 'test' })
      ]);
      if (nodeUnauth.status !== 401 || pyUnauth.status !== 401) {
        throw new Error(`Unauthenticated stream not blocked with 401: node=${nodeUnauth.status}, py=${pyUnauth.status}`);
      }

      // Register isolated user for AI rate limit test
      const aiUser = 'ai_lim_' + Date.now().toString(36).slice(-5);
      const aiUserPy = 'ai_limp_' + Date.now().toString(36).slice(-5);
      const aiPass = 'AiLimitPass123!';
      const nodeReg = await request(NODE_PORT, 'POST', '/api/auth/register', {}, { username: aiUser, password: aiPass });
      const pyReg = await request(PY_PORT, 'POST', '/api/auth/register', {}, { username: aiUserPy, password: aiPass });
      const aiNodeTok = nodeReg.json.token;
      const aiPyTok = pyReg.json.token;

      // Exhaust the 10-request window (empty payload triggers 400 after rate limit passes)
      for (let i = 0; i < 10; i++) {
        const [nRes, pRes] = await Promise.all([
          request(NODE_PORT, 'POST', '/api/research/stream', { 'Authorization': `Bearer ${aiNodeTok}` }, {}),
          request(PY_PORT, 'POST', '/api/research/stream', { 'Authorization': `Bearer ${aiPyTok}` }, {})
        ]);
        if (nRes.status === 429 || pRes.status === 429) {
          throw new Error(`Rate limit triggered too early at attempt ${i + 1}: node=${nRes.status}, py=${pRes.status}`);
        }
      }

      // 11th request MUST be rate-limited with 429 and Retry-After header
      const [nLim, pLim] = await Promise.all([
        request(NODE_PORT, 'POST', '/api/research/stream', { 'Authorization': `Bearer ${aiNodeTok}` }, { query: 'quantum' }),
        request(PY_PORT, 'POST', '/api/research/stream', { 'Authorization': `Bearer ${aiPyTok}` }, { query: 'quantum' })
      ]);
      if (nLim.status !== 429 || pLim.status !== 429) {
        throw new Error(`AI rate limit did not return 429 on 11th request: node=${nLim.status}, py=${pLim.status}`);
      }
      if (!nLim.headers['retry-after'] || !pLim.headers['retry-after']) {
        throw new Error('Retry-After header missing on 429 response');
      }

      // Different user on the same IP MUST NOT be rate-limited
      const [nOther, pOther] = await Promise.all([
        request(NODE_PORT, 'POST', '/api/research/stream', { 'Authorization': `Bearer ${nodeToken}` }, {}),
        request(PY_PORT, 'POST', '/api/research/stream', { 'Authorization': `Bearer ${pyToken}` }, {})
      ]);
      if (nOther.status === 429 || pOther.status === 429) {
        throw new Error(`Other user on same IP was incorrectly AI rate-limited: node=${nOther.status}, py=${pOther.status}`);
      }

      // Concurrent burst accuracy: 10 simultaneous requests per server must all be counted (11th -> 429)
      const burstUserN = 'ai_bn_' + Date.now().toString(36).slice(-5);
      const burstUserP = 'ai_bp_' + Date.now().toString(36).slice(-5);
      const burstPass = 'BurstRatePass123!';
      const burstRegN = await request(NODE_PORT, 'POST', '/api/auth/register', {}, { username: burstUserN, password: burstPass });
      const burstRegP = await request(PY_PORT, 'POST', '/api/auth/register', {}, { username: burstUserP, password: burstPass });
      const burstTokN = burstRegN.json.token;
      const burstTokP = burstRegP.json.token;

      const burstReqs = [];
      for (let i = 0; i < 10; i++) {
        burstReqs.push(request(NODE_PORT, 'POST', '/api/research/stream', { 'Authorization': `Bearer ${burstTokN}` }, {}));
        burstReqs.push(request(PY_PORT, 'POST', '/api/research/stream', { 'Authorization': `Bearer ${burstTokP}` }, {}));
      }
      const burstResults = await Promise.all(burstReqs);
      if (burstResults.some(r => r.status === 429)) {
        throw new Error('Concurrent burst triggered 429 within first 10 requests');
      }

      const [nBurst11, pBurst11] = await Promise.all([
        request(NODE_PORT, 'POST', '/api/research/stream', { 'Authorization': `Bearer ${burstTokN}` }, { query: 'test' }),
        request(PY_PORT, 'POST', '/api/research/stream', { 'Authorization': `Bearer ${burstTokP}` }, { query: 'test' })
      ]);
      if (nBurst11.status !== 429 || pBurst11.status !== 429) {
        throw new Error(`Concurrent burst missed count on 11th request: node=${nBurst11.status}, py=${pBurst11.status}`);
      }

      // Cross-process SQLite persistence: 5 requests to Node + 5 to Python for same user -> 11th returns 429
      const sqlUser = 'ai_sql_' + Date.now().toString(36).slice(-5);
      const sqlReg = await request(NODE_PORT, 'POST', '/api/auth/register', {}, { username: sqlUser, password: burstPass });
      const sqlTok = sqlReg.json.token;
      for (let i = 0; i < 5; i++) {
        await request(NODE_PORT, 'POST', '/api/research/stream', { 'Authorization': `Bearer ${sqlTok}` }, {});
      }
      for (let i = 0; i < 5; i++) {
        await request(PY_PORT, 'POST', '/api/research/stream', { 'Authorization': `Bearer ${sqlTok}` }, {});
      }
      const sql11 = await request(PY_PORT, 'POST', '/api/research/stream', { 'Authorization': `Bearer ${sqlTok}` }, { query: 'test' });
      if (sql11.status !== 429) {
        throw new Error(`SQLite rate limit did not persist/share across Node and Python: got ${sql11.status}`);
      }
    });

    console.log('\n====================================================');
    console.log(`📊 Parity Test Results: ${passed} Passed, ${failed} Failed`);
    console.log('====================================================');

    cleanup();
    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  } catch (err) {
    console.error('Fatal test error:', err);
    cleanup();
    process.exit(1);
  }
}

runParityTests();
