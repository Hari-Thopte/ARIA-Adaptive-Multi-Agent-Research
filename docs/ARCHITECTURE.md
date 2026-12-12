# ARIA — Architecture Decision Records (ADRs)

## System Overview
ARIA (Adaptive Multi-Agent Research Tutor) uses a zero-dependency dual-backend architecture (**Node.js** + **Python 3**) serving a modular vanilla HTML/CSS/JS client.

```
Browser (index.html / research-output.html + storage.js)
   │  REST + SSE (x-api-key in sessionStorage only)
   ▼
Backend Entrypoint (server.js | server.py)
   ├── routes   ── HTTP dispatch, CORS, static whitelist
   ├── auth     ── PBKDF2, SHA-256 sessions, SQLite rate limits
   ├── services ── Throttled arXiv lookup, gap confidence, Claude SSE
   └── exporters── BibTeX/APA escaping, HTML/record sanitization
```

---

## ADR-001: Dual-Backend Parity with Zero Third-Party Dependencies
- **Decision:** Implement identical APIs in `backend_node/` (Node.js built-ins) and `backend_py/` (Python 3 stdlib), verified by `tests/parity_test.js`.
- **Rationale:** Zero `npm` or `pip` dependencies eliminate supply-chain drift and allow instant startup on any machine with Node or Python.
- **Trade-off:** Feature changes must be mirrored across both backends and covered by cross-backend parity tests.

## ADR-002: Atomic SQLite WAL Rate Limiting (`data/rate_limits.db`)
- **Decision:** Store `(IP + username)` login lockouts and AI synthesis rate limits in SQLite (`WAL` mode, `busy_timeout = 5000`, `BEGIN IMMEDIATE` transactions), pruning expired rows periodically.
- **Rationale:** In-memory maps reset on restart, while naive JSON read-modify-write drops concurrent increments across processes. SQLite serializes writes atomically across threads and processes with zero external services.
- **Trade-off:** Single-host local disk persistence; multi-instance horizontal scaling would require Redis.

## ADR-003: 3-State Throttled arXiv Citation Confirmation
- **Decision:** Check each citation's arXiv ID sequentially (`>= 3s` spacing for uncached lookups) against `export.arxiv.org`, returning `confirmed`, `not_found`, or `unreachable` (cached 5 min on timeout/HTTP >= 400).
- **Rationale:** Regex + relevance alone produced false "Verified" badges; unthrottled bursts triggered arXiv `429` errors; and treating timeouts as `not_found` mislabeled valid papers during outages.

## ADR-004: Ephemeral Session-Only Client API Keys
- **Decision:** Store browser-entered Anthropic API keys exclusively in tab-scoped `sessionStorage` (purging any legacy `localStorage` entries on load) and recommend server-side `ANTHROPIC_API_KEY` for shared deployments.
- **Rationale:** Persistent `localStorage` keys survive tab closure and are exposed to any same-origin script.
