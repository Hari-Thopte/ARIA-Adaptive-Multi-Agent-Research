# ARIA — Adaptive Multi-Agent Research Tutor

An adaptive academic research workspace with dual-backend parity (**Node.js** & **Python**), a live multi-site web & **arXiv** research agent, dual-mode study notes & structured academic paper views, and full export to **BibTeX, Markdown, DOCX, PDF, and JSON**.

---

## Screenshots

### 3D Research Shelf (`index.html`)
![ARIA 3D Research Shelf](docs/screenshots/bookshelf.png)

### Dual-Mode Research Notes (`research-output.html`)
![ARIA Research Notes](docs/screenshots/research-notes.png)

### Core Loop Walkthrough
![ARIA Walkthrough](docs/screenshots/demo-walkthrough.gif)

---

## Quick Start

Zero external `npm` or `pip` dependencies required.

```bash
# Start Node.js backend (port 3000)
node server.js

# Or start Python 3 backend (port 3000)
python server.py
```

Open **http://localhost:3000** (or double-click `start-server.bat` on Windows).

### Environment Configuration (`.env`)

Copy `.env.example` to `.env` to configure AI synthesis and optional search settings on the server (browser-entered keys stay in `sessionStorage` only and are never written to `localStorage`):

- **AI Providers (optional — falls back to deterministic extractive synthesis without a key):** `GROQ_API_KEY` (`GROQ_MODEL`) or `DEEPSEEK_API_KEY` (`DEEPSEEK_MODEL`).
- **Google Custom Search (optional):** `GOOGLE_CSE_ID` (falls back to Google News RSS, Wikipedia, DuckDuckGo, and arXiv when unset).
- **Research Depth Limits (optional):** `WEB_MAX_GOOGLE`, `WEB_MAX_WIKI`, `WEB_MAX_ARXIV`, `WEB_PAGE_FETCH_TOP_N`, `WEB_PAGE_MAX_CHARS`, and `AI_MAX_TOKENS`.

---

## Key Features

- **Live Multi-Site Web & Academic Research Agent:** Searches Google (Custom Search API / News RSS), Wikipedia, DuckDuckGo, Wikimedia Commons, and arXiv (`POST /api/agent/research`), extracts clean prose from top pages (filtering out scripts/boilerplate), and structures findings into concepts, study pathways, and full paper sections.
- **Dual-Mode Output (Study Notes & Research Paper):** Switch seamlessly between **Study Mode** (visual concept cards, learning pathway, interactive knowledge graph, flashcards, and self-assessment) and **Briefing / Research Paper Mode** (Abstract, Introduction, Background, Literature Review, Methodology, Structure & Formulation, Analysis, Applications, Limitations, Conclusion, and References).
- **Live arXiv Citation Confirmation:** Queries the arXiv API (`GET /api/search/papers` and `GET /api/search/papers/confirm?id=...`) to confirm repository existence, deduplicate papers, and label unconfirmed citations transparently.
- **Research Quality & Gap Analysis:** Computes weighted source quality scores, generates 4 structured research gap frontiers, and renders an interactive knowledge graph.
- **Exports & History Controls:** Export individual briefs or your entire research history to **Markdown (`.md`)**, **BibTeX (`.bib`)**, **Word (`.doc`)**, **PDF**, or **JSON**, with per-user clear/delete controls.
- **Security & Parity:** PBKDF2 password hashing (12+ chars, breached-password checks), SHA-256 session tokens, strict per-user ownership checks, `(IP + username)` login lockout, and rate limiting on AI synthesis (`POST /api/research/stream`).

---

## Security Model & API-Key Handling

- **Server-Side Keys (Recommended):** Set `ANTHROPIC_API_KEY` (or `CLAUDE_API_KEY`) in the server environment so credentials never touch the browser.
- **Session-Only Browser Keys:** Any API key entered in the UI Settings dialog is kept strictly in tab-scoped `sessionStorage` and in-memory state — it is **never** written to `localStorage` (legacy keys are automatically purged on load) and is cleared as soon as the browser tab closes.
- **Transit & Storage:** Browser-provided keys are sent only to your local ARIA backend over `x-api-key` during active synthesis (`POST /api/research/stream`) and are never written to `data/history/`, `data/users_auth.json`, or exports.
- **Auth & Abuse Controls:** PBKDF2 password hashing (12+ chars, breached-password blocking), SHA-256 session tokens, strict per-user ownership checks, `(IP + username)` login lockout, and SQLite-backed AI rate limiting (`data/rate_limits.db`).

---

## Tests & CI

Run both automated test suites locally:

```bash
node tests/parity_test.js
node tests/e2e_contract_test.js
```

GitHub Actions (`.github/workflows/ci.yml`) runs syntax validation, dependency-hygiene checks, parity tests, and E2E/contract tests automatically on every `push` and `pull_request`. Weekly GitHub Actions updates are configured via `.github/dependabot.yml`.

---

## Architecture & Limitations

- **Architecture Decision Records:** See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for system diagrams and ADRs covering dual-backend parity, SQLite WAL rate limiting, throttled arXiv verification, and ephemeral key handling.
- **Limitations & Known Issues:**
  - **arXiv Rate Limits:** Shared or cloud IPs may occasionally receive `HTTP 429` from `export.arxiv.org`; ARIA marks affected citations as *"Couldn't check (arXiv unreachable)"* and caches that state for 5 minutes rather than failing open.
  - **Offline Heuristic Mode:** Without `ANTHROPIC_API_KEY` (or a session key), synthesis uses deterministic domain templates with lower gap confidence (`30%`).
  - **Single-Host Persistence:** User data (`data/history/`) and SQLite rate limits (`data/rate_limits.db`) target single-host deployments; multi-instance horizontal scaling would require a shared database/Redis.

---

## Project Structure

| File / Directory | Purpose |
|---|---|
| `index.html`, `index.css`, `index-app.js` | 3D research shelf, topic modal, auth, and history drawer |
| `research-output.html`, `research-output.css`, `research-output.js` | Dual-mode research reader (Study & Paper views), quality/gap provenance UI, and knowledge graph |
| `storage.js`, `storage-exporters.js`, `storage-templates.js` | Client storage, SSE client, domain templates, and Markdown / BibTeX / DOCX / JSON exporters |
| `server.js`, `backend_node/` | Modular Node.js backend (`config`, `auth`, `arxiv`, `gaps`, `synthesis`, `web_agent`, `exporters`, `services`, `routes`) |
| `server.py`, `backend_py/` | Modular Python 3 backend (`config`, `auth`, `arxiv`, `gaps`, `synthesis`, `web_agent`, `exporters`, `services`, `routes`) |
| `tests/parity_test.js`, `tests/e2e_contract_test.js` | Automated cross-backend parity, security, contract, and E2E test suites |
| `.env.example` | Sample environment configuration for AI providers, Google Search, and agent limits |
| `.github/workflows/ci.yml`, `.github/dependabot.yml` | CI workflow and automated dependency/action updates |
| `data/` | Isolated user auth store, per-user research histories, and SQLite rate-limit DB |
