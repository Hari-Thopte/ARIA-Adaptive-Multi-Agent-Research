// ── ARIA RESEARCH TUTOR: UNIFIED STORAGE & RESEARCH SYNTHESIS ENGINE ──
// Works with Node.js/Python backend (REST API + SSE Streaming) or falls back seamlessly to LocalStorage.

(function (window) {
  const API_BASE = window.location.origin.startsWith('http') ? '' : 'http://localhost:3000';
  const STORAGE_KEY_USER = 'aria_active_user';
  const STORAGE_KEY_USERS = 'aria_users_list';
  const STORAGE_KEY_HISTORY = 'aria_research_history';
  const STORAGE_KEY_API_KEY = 'aria_anthropic_api_key';
  const STORAGE_KEY_TOKEN = 'aria_auth_token';

  // ── XSS PROTECTION: GLOBAL HTML ESCAPING ──
  function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&(?!(?:amp|lt|gt|quot|#39|#039|#x27);)/gi, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
  window.escapeHTML = escapeHTML;


  const MODULE_KNOWLEDGE = window.ARIA_MODULE_KNOWLEDGE || {};
  function resolveDomainEngine(disciplineCode, disciplineName, query) {
    if (typeof window.ariaResolveDomainEngine === 'function') {
      return window.ariaResolveDomainEngine(disciplineCode, disciplineName, query);
    }
    return {};
  }

  class AriaStorage {
    constructor() {
      this.hasBackend = false;
      this.hasClaudeEnvKey = false;
      this.initAccounts();
      this.checkBackend();
    }

    initAccounts() {
      try {
        let users = this.getUsers();
        if (!users || !users.length) {
          users = ['DemoResearcher', 'Research Lab', 'Student Profile'];
          localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
        }
        if (!localStorage.getItem(STORAGE_KEY_USER)) {
          localStorage.setItem(STORAGE_KEY_USER, users[0]);
        }
      } catch (e) {}
    }

    // ── API KEY MANAGEMENT (EPHEMERAL / SESSION-ONLY STORAGE) ──
    // Keys are NEVER stored persistently in localStorage to protect against stored XSS / token exfiltration.
    // Server-side environment variables (process.env.ANTHROPIC_API_KEY) are preferred.
    getApiKey() {
      try {
        // Explicitly purge any legacy keys from persistent localStorage if present
        localStorage.removeItem(STORAGE_KEY_API_KEY);
      } catch (e) {}

      try {
        return sessionStorage.getItem(STORAGE_KEY_API_KEY) || this._sessionApiKey || '';
      } catch (e) {
        return this._sessionApiKey || '';
      }
    }

    setApiKey(key) {
      const clean = (key || '').trim();
      this._sessionApiKey = clean;
      try {
        localStorage.removeItem(STORAGE_KEY_API_KEY); // Purge from permanent storage
        if (clean) {
          sessionStorage.setItem(STORAGE_KEY_API_KEY, clean);
        } else {
          sessionStorage.removeItem(STORAGE_KEY_API_KEY);
        }
      } catch (e) {}
      return clean;
    }

    getUsers() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_USERS);
        const list = raw ? JSON.parse(raw) : ['DemoResearcher', 'Research Lab', 'Student Profile'];
        return Array.isArray(list) && list.length ? list : ['DemoResearcher'];
      } catch (e) {
        return ['DemoResearcher'];
      }
    }

    addUser(name) {
      const clean = (name || '').trim();
      if (!clean) return this.getActiveUser();
      let users = this.getUsers();
      if (!users.includes(clean)) {
        users.push(clean);
        localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
      }
      this.setActiveUser(clean);
      return clean;
    }

    deleteUser(name) {
      let users = this.getUsers();
      if (users.length <= 1) return false;
      users = users.filter(u => u !== name);
      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
      if (this.getActiveUser() === name) {
        this.setActiveUser(users[0]);
      }
      if (this.hasBackend) {
        fetch(`${API_BASE}/api/user/${encodeURIComponent(name)}`, { method: 'DELETE' }).catch(() => {});
      }
      return true;
    }

    async checkBackend() {
      try {
        const res = await fetch(`${API_BASE}/api/status`, { method: 'GET', cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          this.hasBackend = data.status === 'ok';
          this.hasClaudeEnvKey = Boolean(data.hasClaudeEnvKey);
        }
      } catch (err) {
        this.hasBackend = false;
      }
      this.updateStatusBadge();
      return this.hasBackend;
    }

    updateStatusBadge() {
      const badges = document.querySelectorAll('.backend-status-pill');
      badges.forEach(b => {
        if (this.hasBackend) {
          const hasKey = this.hasClaudeEnvKey || Boolean(this.getApiKey());
          b.className = 'backend-status-pill online';
          b.innerHTML = `<span class="status-dot"></span> Backend Active ${hasKey ? '· Claude 3.5' : '· arXiv Search'}`;
          b.title = hasKey
            ? 'Connected to Backend with Claude 3.5 Sonnet & arXiv Search'
            : 'Connected to Backend with live arXiv academic paper retrieval';
        } else {
          b.className = 'backend-status-pill offline';
          b.innerHTML = '<span class="status-dot"></span> Local Storage Active';
          b.title = 'Running directly in browser with LocalStorage history';
        }
      });
    }

    getActiveUser() {
      return localStorage.getItem(STORAGE_KEY_USER) || 'DemoResearcher';
    }

    setActiveUser(username) {
      const clean = (username || 'DemoResearcher').trim();
      localStorage.setItem(STORAGE_KEY_USER, clean);
      let users = this.getUsers();
      if (!users.includes(clean)) {
        users.push(clean);
        localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
      }
      if (this.hasBackend) {
        fetch(`${API_BASE}/api/user`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: clean })
        }).catch(() => {});
      }
      return clean;
    }

    getLocalHistory() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
        return raw ? JSON.parse(raw) : [];
      } catch (e) {
        return [];
      }
    }

    saveLocalHistory(history) {
      try {
        localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
      } catch (e) {
        console.warn('LocalStorage save failed', e);
      }
    }

    getAuthHeaders(extra = {}) {
      const token = this.getAuthToken();
      const headers = { ...extra };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      return headers;
    }

    async getHistory(username) {
      const user = username !== undefined ? username : this.getActiveUser();
      let allItems = [];

      if (this.hasBackend) {
        try {
          const token = this.getAuthToken();
          if (!token) {
            return [];
          }
          const url = `${API_BASE}/api/history`;
          const res = await fetch(url, { headers: this.getAuthHeaders() });
          if (res.status === 401 || res.status === 403) {
            return [];
          }
          if (res.ok) {
            const serverHistory = await res.json();
            allItems = Array.isArray(serverHistory) ? serverHistory : [];
            return allItems.sort((a,b) => (b.timestamp || 0) - (a.timestamp || 0));
          }
        } catch (e) {
          allItems = this.getLocalHistory();
        }
      } else {
        allItems = this.getLocalHistory();
      }

      if (user === 'ALL') {
        return allItems.sort((a,b) => (b.timestamp || 0) - (a.timestamp || 0));
      }
      return allItems.filter(item => !item.user || item.user.toLowerCase() === user.toLowerCase())
                      .sort((a,b) => (b.timestamp || 0) - (a.timestamp || 0));
    }

    async getResearchById(id) {
      if (!id) return null;
      if (this.hasBackend) {
        try {
          const token = this.getAuthToken();
          if (token) {
            const res = await fetch(`${API_BASE}/api/history/${encodeURIComponent(id)}`, {
              headers: this.getAuthHeaders()
            });
            if (res.ok) return await res.json();
          }
        } catch (e) {}
      }
      const local = this.getLocalHistory();
      return local.find(item => item.id === id) || null;
    }

    async saveResearch(record) {
      const local = this.getLocalHistory();
      const existingIdx = local.findIndex(i => i.id === record.id);
      if (existingIdx >= 0) {
        local[existingIdx] = record;
      } else {
        local.unshift(record);
      }
      this.saveLocalHistory(local);

      if (this.hasBackend && this.getAuthToken()) {
        try {
          await fetch(`${API_BASE}/api/research`, {
            method: 'POST',
            headers: this.getAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify(record)
          });
        } catch (e) {}
      }
      return record;
    }

    async deleteResearch(id) {
      let local = this.getLocalHistory();
      local = local.filter(item => item.id !== id);
      this.saveLocalHistory(local);

      if (this.hasBackend && this.getAuthToken()) {
        try {
          await fetch(`${API_BASE}/api/history/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: this.getAuthHeaders()
          });
        } catch (e) {}
      }
      return true;
    }

    async clearAllHistory() {
      const user = this.getActiveUser();
      let local = this.getLocalHistory();
      local = local.filter(item => item.user && item.user.toLowerCase() !== user.toLowerCase());
      this.saveLocalHistory(local);

      if (this.hasBackend && this.getAuthToken()) {
        try {
          const res = await fetch(`${API_BASE}/api/history/clear`, {
            method: 'DELETE',
            headers: this.getAuthHeaders()
          });
          if (res.ok) {
            return await res.json();
          }
        } catch (e) {}
      }
      return { success: true, cleared: true };
    }

    async resetDemoData() {
      const user = this.getActiveUser() || 'DemoResearcher';
      if (this.hasBackend && this.getAuthToken()) {
        try {
          const res = await fetch(`${API_BASE}/api/demo/reset`, {
            method: 'POST',
            headers: this.getAuthHeaders()
          });
          if (res.ok) {
            const payload = await res.json();
            if (Array.isArray(payload.records)) {
              let local = this.getLocalHistory().filter(item => !item.user || item.user.toLowerCase() !== user.toLowerCase());
              this.saveLocalHistory([...payload.records, ...local]);
            }
            return payload;
          }
        } catch (e) {}
      }

      // Offline / unauthenticated fallback: restore curated demo record locally
      const demoRecord = {
        id: 'res_demo_manifold',
        user,
        timestamp: Date.now(),
        dateFormatted: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        preferredMode: 'notes',
        filmId: 'valley',
        filmTitle: 'Autonomous Agents & Foundation Models',
        discipline: 'Computer Science / AI / Data',
        sub: 'REASONING ARCHITECTURES & ADAPTIVE AGENTS',
        category: 'Computer Science / AI / Data',
        year: 2023,
        pages: 114,
        query: 'Multi-Agent Coordination & Consensus Manifolds',
        overviewP1: 'Synthesized foundational principles of <em>"Multi-Agent Coordination & Consensus Manifolds"</em> grounded in peer-reviewed literature.',
        overviewP2: 'Empirical studies show information-bottlenecked communication channels and manifold alignment yield provable equilibrium bounds.',
        keyConcept: '<strong>Consensus Manifold Alignment</strong> ensures distributed agent policies converge onto a shared Pareto-optimal equilibrium manifold.',
        tags: ['multi-agent', 'consensus-manifold', 'adaptive-learning', 'game-theory'],
        papers: [],
        aiPowered: false,
        model: 'Demo Showcase Seed'
      };
      let local = this.getLocalHistory().filter(item => !item.user || item.user.toLowerCase() !== user.toLowerCase());
      this.saveLocalHistory([demoRecord, ...local]);
      return { success: true, count: 1, records: [demoRecord] };
    }

    async exportAllHistoryJSON() {
      const history = await this.getHistory();
      const user = this.getActiveUser();
      const blob = new Blob([JSON.stringify(history, null, 2)], { type: 'application/json' });
      const filename = `ARIA_Research_Data_${user}_${Date.now()}.json`;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    }


    generateHistoryMarkdown(history, user) { return window.AriaExporters.generateHistoryMarkdown(history, user); }
    async exportAllHistoryMarkdown() {
      const history = await this.getHistory();
      const user = this.getActiveUser();
      const md = this.generateHistoryMarkdown(history, user);
      window.AriaExporters.downloadBlob(md, 'text/markdown;charset=utf-8;', `ARIA_Research_History_${user}_${Date.now()}.md`);
    }
    generateHistoryBibTeX(history, user) { return window.AriaExporters.generateHistoryBibTeX(history, user); }
    async exportAllHistoryBibTeX() {
      const history = await this.getHistory();
      const user = this.getActiveUser();
      const bib = this.generateHistoryBibTeX(history, user);
      window.AriaExporters.downloadBlob(bib, 'application/x-bibtex;charset=utf-8;', `ARIA_Research_History_${user}_${Date.now()}.bib`);
    }

    getModuleKnowledge(moduleId) {
      return MODULE_KNOWLEDGE[moduleId] || MODULE_KNOWLEDGE.valley;
    }

    async streamResearchSynthesis(film, query, mode = 'notes', onProgress) {
      const user = this.getActiveUser();
      const apiKey = this.getApiKey();

      if (this.hasBackend && this.getAuthToken()) {
        try {
          const res = await fetch(`${API_BASE}/api/research/stream`, {
            method: 'POST',
            headers: this.getAuthHeaders({
              'Content-Type': 'application/json',
              'x-api-key': apiKey
            }),
            body: JSON.stringify({ film, query, mode, user, apiKey })
          });

          if (res.ok && res.body) {
            const reader = res.body.getReader();
            const decoder = new TextDecoder('utf-8');
            let buffer = '';
            let completeRecord = null;

            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              buffer += decoder.decode(value, { stream: true });

              // Process complete SSE chunks
              const parts = buffer.split('\n\n');
              buffer = parts.pop(); // keep trailing incomplete part

              for (const part of parts) {
                const eventMatch = part.match(/event:\s*(\w+)/);
                const dataMatch = part.match(/data:\s*([\s\S]*)/);
                if (eventMatch && dataMatch) {
                  const eventName = eventMatch[1];
                  try {
                    const dataObj = JSON.parse(dataMatch[1]);
                    if (eventName === 'progress' && onProgress) {
                      onProgress(dataObj.step, dataObj.msg);
                    } else if (eventName === 'complete') {
                      completeRecord = dataObj.record;
                    }
                  } catch (e) {}
                }
              }
            }

            if (completeRecord) {
              await this.saveResearch(completeRecord);
              return completeRecord;
            }
          }
        } catch (err) {
          console.warn('Backend streaming failed, using offline structured generator:', err);
        }
      } else if (this.hasBackend) {
        // Live Google & Web AI Agent via POST /api/agent/research (no login required)
        try {
          if (onProgress) onProgress(1, `Agent searching Google & Wikipedia for "${query}"...`);
          const res = await fetch(`${API_BASE}/api/agent/research`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(apiKey ? { 'x-api-key': apiKey } : {})
            },
            body: JSON.stringify({ film, query, mode, user, apiKey })
          });
          if (onProgress) onProgress(2, `Jotting down findings from Google & web sources...`);
          if (res.ok) {
            const payload = await res.json();
            if (payload && payload.record) {
              if (onProgress) onProgress(3, `Organizing jotted notes & citations...`);
              await this.saveResearch(payload.record);
              if (onProgress) onProgress(4, `Completed live Google research brief!`);
              return payload.record;
            }
          }
        } catch (err) {
          console.warn('Live Google agent failed, falling back to local generator:', err);
        }
      }

      // Offline / unauthenticated fallback generator (no fabricated citations)
      if (onProgress) onProgress(1, `Synthesizing theoretical foundations for "${query}"...`);
      await new Promise(r => setTimeout(r, 200));
      if (onProgress) onProgress(2, `No verified sources found (offline or unauthenticated mode).`);
      await new Promise(r => setTimeout(r, 200));
      if (onProgress) onProgress(3, `Organizing learning pathway and conceptual framework...`);
      await new Promise(r => setTimeout(r, 200));

      const record = this.generateResearchNotes(film, query, mode);
      await this.saveResearch(record);
      if (onProgress) onProgress(4, `Completed synthesis — no verified sources found.`);
      return record;
    }

    // Client-side grounded generator with realistic domain-specific citations
    generateResearchNotes(film, topicQuery, mode = 'notes') {
      const user = this.getActiveUser();
      const query = (topicQuery || film.quickTopics?.[0] || 'Core Dynamics & Foundations').trim();
      const id = 'res_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
      const timestamp = Date.now();
      const dateFormatted = new Date().toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
      });

      const discipline = film.discipline || film.category || "Interdisciplinary Research";
      const engine = resolveDomainEngine(film.disciplineCode, discipline, query);

      const ov = engine.makeOverview(query, film.title || 'Research Module');
      const overviewP1 = ov.overviewP1;
      const overviewP2 = ov.overviewP2;
      const keyConcept = ov.keyConcept;

      const tags = [
        discipline.toLowerCase().split(' / ')[0],
        query.toLowerCase().split(' ').slice(0, 3).join('-'),
        engine.key.toLowerCase(),
        'academic-research'
      ];

      const concepts = engine.concepts(query);
      const pathway = engine.pathway(query);
      const papers = []; // Never fabricate citations offline
      const assessment = engine.assessment(query);
      const flashcards = engine.flashcards;
      const rawDiag = typeof engine.diagram === 'function' ? engine.diagram(query) : engine.diagram;
      const diagram = rawDiag ? JSON.parse(JSON.stringify(rawDiag)) : null;

      return {
        id,
        user,
        timestamp,
        dateFormatted,
        preferredMode: mode,
        filmId: film.id,
        filmTitle: film.title,
        discipline: discipline,
        disciplineCode: film.disciplineCode || engine.key,
        sub: film.sub || `${discipline.toUpperCase()} · DYNAMICS & RESEARCH`,
        category: discipline,
        year: film.year,
        pages: film.pages,
        query,
        overviewP1,
        overviewP2,
        keyConcept,
        tags,
        concepts,
        pathway,
        papers,
        assessment,
        flashcards,
        diagram,
        aiPowered: false,
        fallbackUsed: true,
        noSourcesFound: true,
        sourceQuality: {
          score: 0,
          tier: 'No Verified Sources Found',
          verifiedCitations: false,
          breakdown: {
            peerReview: 'No verified sources retrieved',
            recency: 'N/A',
            confidence: '0%'
          }
        },
        model: 'No Verified Sources Found'
      };
    }

    // ── BIBTEX CITATION EXPORT UTILITY ──

    generateBibTeX(record) { return window.AriaExporters.generateBibTeX(record); }
    downloadBibTeX(record) { return window.AriaExporters.downloadBibTeX(record); }

    async register(username, password) {
      if (!this.hasBackend) {
        this.setActiveUser(username);
        return { success: true, user: { username } };
      }
      try {
        const res = await fetch(`${API_BASE}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (res.ok && data.token) {
          this.setAuthToken(data.token);
          this.setActiveUser(data.user.username);
        }
        return data;
      } catch (err) {
        return { error: err.message || 'Registration failed' };
      }
    }

    async login(username, password) {
      if (!this.hasBackend) {
        this.setActiveUser(username);
        return { success: true, user: { username } };
      }
      try {
        const res = await fetch(`${API_BASE}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (res.ok && data.token) {
          this.setAuthToken(data.token);
          this.setActiveUser(data.user.username);
        }
        return data;
      } catch (err) {
        return { error: err.message || 'Login failed' };
      }
    }

    async logout() {
      const token = this.getAuthToken();
      if (token && this.hasBackend) {
        try {
          await fetch(`${API_BASE}/api/auth/logout`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
          });
        } catch (e) {}
      }
      this.setAuthToken('');
      return { success: true };
    }

    async getAuthUser() {
      const token = this.getAuthToken();
      if (!token || !this.hasBackend) {
        return { authenticated: false, user: { username: this.getActiveUser() } };
      }
      try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated && data.user) {
            this.setActiveUser(data.user.username);
          }
          return data;
        }
      } catch (e) {}
      return { authenticated: false, user: { username: this.getActiveUser() } };
    }

    getAuthToken() {
      try {
        return sessionStorage.getItem(STORAGE_KEY_TOKEN) || localStorage.getItem(STORAGE_KEY_TOKEN) || '';
      } catch (e) {
        return this._sessionToken || '';
      }
    }

    setAuthToken(token) {
      this._sessionToken = token || '';
      try {
        if (token) {
          sessionStorage.setItem(STORAGE_KEY_TOKEN, token);
          localStorage.setItem(STORAGE_KEY_TOKEN, token);
        } else {
          sessionStorage.removeItem(STORAGE_KEY_TOKEN);
          localStorage.removeItem(STORAGE_KEY_TOKEN);
        }
      } catch (e) {}
    }

    // ── RESEARCH PROJECTS ──
    async getProjects() {
      const token = this.getAuthToken();
      const user = this.getActiveUser();
      if (this.hasBackend) {
        try {
          const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
          const res = await fetch(`${API_BASE}/api/projects`, { headers });
          if (res.ok) {
            const data = await res.json();
            return data.projects || [];
          }
        } catch (e) {}
      }
      try {
        const raw = localStorage.getItem(`aria_projects_${user}`);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return [{ id: 'proj_gen', name: 'General Research', description: 'Default research workspace', createdAt: Date.now() }];
    }

    async createProject(name, description) {
      const token = this.getAuthToken();
      const user = this.getActiveUser();
      if (this.hasBackend) {
        try {
          const headers = { 'Content-Type': 'application/json' };
          if (token) headers['Authorization'] = `Bearer ${token}`;
          const res = await fetch(`${API_BASE}/api/projects`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ name, description })
          });
          if (res.ok) {
            const data = await res.json();
            return data.project;
          }
        } catch (e) {}
      }
      const newProj = {
        id: 'proj_' + Date.now().toString(36),
        name: (name || 'New Project').trim(),
        description: (description || '').trim(),
        createdAt: Date.now()
      };
      const projects = await this.getProjects();
      projects.push(newProj);
      localStorage.setItem(`aria_projects_${user}`, JSON.stringify(projects));
      return newProj;
    }


    generateMarkdown(record) { return window.AriaExporters.generateMarkdown(record); }
    downloadMarkdown(record) { return window.AriaExporters.downloadMarkdown(record); }
    generateDocxHTML(record) { return window.AriaExporters.generateDocxHTML(record); }
    downloadDocx(record) { return window.AriaExporters.downloadDocx(record); }
  }

  window.ariaStorage = new AriaStorage();
})(window);
