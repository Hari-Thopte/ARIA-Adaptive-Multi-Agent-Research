/**
 * ARIA Service Contract & End-to-End Happy-Path Test Suite
 * Zero external dependencies. Runs against modular backend_node services and live server.
 * Usage: node tests/e2e_contract_test.js
 */

const assert = require('assert');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const { generateResearchGaps, generateKnowledgeGraph, calculateSourceQuality } = require('../backend_node/services');
const { formatBibTeX, sanitizeRecord } = require('../backend_node/exporters');

const E2E_PORT = 3092;

function request(method, reqPath, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const reqHeaders = { ...headers };
    if (payload) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }
    const req = http.request({
      hostname: '127.0.0.1',
      port: E2E_PORT,
      path: reqPath,
      method,
      headers: reqHeaders,
      timeout: 10000
    }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        let json = null;
        try { json = JSON.parse(data); } catch (e) {}
        resolve({ status: res.statusCode, headers: res.headers, data, json });
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
    if (payload) req.write(payload);
    req.end();
  });
}

async function waitForServer() {
  for (let i = 0; i < 30; i++) {
    try {
      const r = await request('GET', '/api/health');
      if (r.status === 200) return;
    } catch (e) {}
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('Server failed to start');
}

async function run() {
  console.log('====================================================');
  console.log('🔬 ARIA Contract & End-to-End Happy-Path Suite');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;
  async function test(name, fn) {
    try {
      await fn();
      console.log(`  ✅ [PASS] ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ❌ [FAIL] ${name}\n     ${err.message}`);
      failed++;
    }
  }

  // ── 1. SERVICE <-> EXPORTER CONTRACT TESTS ──
  await test('Contract: services.generateResearchGaps -> exporters.sanitizeRecord preserves provenance & confidence', async () => {
    const confirmedPaper = {
      title: 'Consensus {Manifolds} & 100% Stability',
      authorsList: ['Alice', 'Bob'],
      year: 2025,
      arxivId: '2401.00001',
      relevanceScore: 88,
      verified: true,
      arxivConfirmed: true
    };
    const gaps = generateResearchGaps('Consensus', 'CS & AI', [confirmedPaper]);
    assert.strictEqual(gaps.length, 4);
    assert(gaps[0].confidence >= 55 && gaps[0].confidence <= 95, 'Confidence out of expected grounded range');
    assert(gaps[0].provenance.includes('1 confirmed arXiv'), 'Missing grounded provenance');

    const quality = calculateSourceQuality([confirmedPaper], false);
    assert.strictEqual(quality.metrics.verifiedCount, 1);

    const kg = generateKnowledgeGraph('Consensus', [{ term: 'Manifold', def: 'Subspace' }], [confirmedPaper]);
    assert(kg.nodes.length >= 4 && kg.edges.length >= 3);

    const bib = formatBibTeX(confirmedPaper);
    assert(bib.includes('\\{Manifolds\\}') && bib.includes('\\&') && bib.includes('100\\%'));

    const clean = sanitizeRecord({
      id: 'c_1',
      query: 'Consensus',
      researchGaps: gaps,
      papers: [confirmedPaper],
      knowledgeGraph: kg
    });
    assert.strictEqual(clean.researchGaps[0].confidence, gaps[0].confidence);
    assert.strictEqual(clean.researchGaps[0].provenance, gaps[0].provenance);
  });

  await test('Contract: unconfirmed papers produce heuristic confidence (30%)', async () => {
    const gaps = generateResearchGaps('Unverified Topic', 'CS', [{ title: 'X', arxivConfirmed: false }]);
    assert.strictEqual(gaps[0].confidence, 30);
    assert(gaps[0].provenance.includes('Heuristic domain template'));
  });

  // ── 2. END-TO-END HAPPY-PATH TESTS ──
  const srv = spawn('node', ['server.js'], {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, PORT: String(E2E_PORT) },
    stdio: 'ignore'
  });

  function cleanup() {
    try { srv.kill(); } catch (e) {}
    const dataDir = path.resolve(__dirname, '..', 'data');
    const histDir = path.join(dataDir, 'history');
    if (fs.existsSync(histDir)) {
      for (const f of fs.readdirSync(histDir)) {
        if (f !== 'demoresearcher.json') {
          try { fs.unlinkSync(path.join(histDir, f)); } catch (e) {}
        }
      }
    }
    try { fs.writeFileSync(path.join(dataDir, 'users_auth.json'), JSON.stringify({ users: {}, sessions: {} }, null, 2)); } catch (e) {}
    try { fs.writeFileSync(path.join(dataDir, 'users.json'), JSON.stringify({ activeUser: 'DemoResearcher', users: ['DemoResearcher'] }, null, 2)); } catch (e) {}
    try {
      fs.writeFileSync(path.join(dataDir, 'projects.json'), JSON.stringify({
        DemoResearcher: [{ id: 'proj_demo', name: 'General Research', description: 'Default research workspace', createdAt: 1700000000000 }]
      }, null, 2));
    } catch (e) {}
    for (const s of ['', '-wal', '-shm']) {
      const p = path.join(dataDir, 'rate_limits.db' + s);
      if (fs.existsSync(p)) try { fs.unlinkSync(p); } catch (e) {}
    }
  }
  process.on('exit', cleanup);

  try {
    await waitForServer();

    await test('E2E Happy Path: Register -> Create Project -> Save Research -> Read -> Reset Demo -> Delete', async () => {
      const user = 'e2e_u_' + Date.now().toString(36).slice(-5);
      const reg = await request('POST', '/api/auth/register', {}, { username: user, password: 'E2E_StrongPass_123!' });
      assert.strictEqual(reg.status, 200);
      const token = reg.json.token;
      assert(token);

      const proj = await request('POST', '/api/projects', { Authorization: `Bearer ${token}` }, { name: 'E2E Shelf', description: 'Integration test' });
      assert.strictEqual(proj.status, 200);
      assert(proj.json.success);

      const recId = 'e2e_rec_' + Date.now();
      const save = await request('POST', '/api/research', { Authorization: `Bearer ${token}` }, {
        id: recId,
        query: 'Decentralized Consensus',
        filmTitle: 'Autonomous Agents',
        discipline: 'CS & AI',
        researchGaps: generateResearchGaps('Decentralized Consensus', 'CS & AI', [])
      });
      assert.strictEqual(save.status, 200);

      const getOne = await request('GET', `/api/history/${recId}`, { Authorization: `Bearer ${token}` });
      assert.strictEqual(getOne.status, 200);
      assert.strictEqual(getOne.json.researchGaps[0].confidence, 30);

      const reset = await request('POST', '/api/demo/reset', { Authorization: `Bearer ${token}` });
      assert.strictEqual(reset.status, 200);
      assert(reset.json.success && reset.json.count >= 1);

      const histAfterReset = await request('GET', '/api/history', { Authorization: `Bearer ${token}` });
      assert.strictEqual(histAfterReset.status, 200);
      assert(histAfterReset.json.some(r => r.id === 'res_demo_manifold'));

      const del = await request('DELETE', '/api/history/res_demo_manifold', { Authorization: `Bearer ${token}` });
      assert.strictEqual(del.status, 200);
    });

    await test('E2E Static Assets: Extracted client modules served (200) while backend modules blocked (403)', async () => {
      for (const pub of ['/index.css', '/index-app.js', '/research-output.css', '/research-output.js']) {
        const res = await request('GET', pub);
        assert.strictEqual(res.status, 200, `Expected 200 for ${pub}, got ${res.status}`);
      }
      for (const priv of ['/backend_node/config.js', '/backend_py/config.py', '/data/rate_limits.db']) {
        const res = await request('GET', priv);
        assert.strictEqual(res.status, 403, `Expected 403 for ${priv}, got ${res.status}`);
      }
    });

    await test('E2E Live Web Agent: POST /api/agent/research searches Google/Web and jots down notes', async () => {
      const res = await request('POST', '/api/agent/research', {}, {
        query: 'quantum computing',
        film: { id: 'valley', title: 'Quantum Foundations', discipline: 'Physics & Engineering' },
        mode: 'notes'
      });
      assert.strictEqual(res.status, 200);
      assert(res.json && res.json.success && res.json.record, 'Missing agent record');
      assert(Array.isArray(res.json.record.agentLog) && res.json.record.agentLog.length >= 2, 'Missing agentLog');
      assert(Array.isArray(res.json.record.webSources) && res.json.record.webSources.length >= 1, 'Expected live Google/Wikipedia webSources');
      assert(Array.isArray(res.json.record.agentNotes) && res.json.record.agentNotes.length >= 1, 'Expected jotted agentNotes');
    });
  } finally {
    cleanup();
  }

  console.log(`\n📊 Contract & E2E Results: ${passed} Passed, ${failed} Failed`);
  process.exit(failed > 0 ? 1 : 0);
}

run();
