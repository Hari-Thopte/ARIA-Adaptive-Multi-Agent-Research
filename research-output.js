// ── SECURITY & SANITIZATION UTILITIES ──
    window.escapeHTML = function (str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    };

    window.sanitizeSafeHTML = function (str) {
      if (str === null || str === undefined) return '';
      const escaped = window.escapeHTML(str);
      return escaped
        .replace(/&lt;strong&gt;/gi, '<strong>')
        .replace(/&lt;\/strong&gt;/gi, '</strong>')
        .replace(/&lt;b&gt;/gi, '<b>')
        .replace(/&lt;\/b&gt;/gi, '</b>')
        .replace(/&lt;em&gt;/gi, '<em>')
        .replace(/&lt;\/em&gt;/gi, '</em>')
        .replace(/&lt;i&gt;/gi, '<i>')
        .replace(/&lt;\/i&gt;/gi, '</i>')
        .replace(/&lt;code&gt;/gi, '<code>')
        .replace(/&lt;\/code&gt;/gi, '</code>')
        .replace(/&lt;br\s*\/?&gt;/gi, '<br>');
    };

    // ── MODE TOGGLE ──
    function setMode(mode) {
      document.body.dataset.mode = mode;
      localStorage.setItem('aria-display-mode', mode);

      const btnNotes = document.getElementById('btn-notes');
      const btnPro = document.getElementById('btn-pro');
      if (btnNotes) {
        btnNotes.classList.toggle('active', mode === 'notes');
        btnNotes.setAttribute('aria-pressed', mode === 'notes');
      }
      if (btnPro) {
        btnPro.classList.toggle('active', mode === 'pro');
        btnPro.setAttribute('aria-pressed', mode === 'pro');
      }
    }

    // ── CHECKLIST ──
    function toggleCheck(el) {
      el.classList.toggle('checked');
    }

    // ── USER & ACCOUNT CONTROLLERS ──
    const historyDrawer = document.getElementById('history-drawer');
    const historyBackdrop = document.getElementById('history-backdrop');
    const historyToggleBtn = document.getElementById('history-toggle-btn');
    const drawerClose = document.getElementById('drawer-close');
    const drawerHistoryList = document.getElementById('drawer-history-list');
    const activeUserNameEl = document.getElementById('active-user-name');
    const drawerUserNameEl = document.getElementById('drawer-user-name');
    const userBadgeBtn = document.getElementById('user-badge-btn');
    const drawerSwitchUserBtn = document.getElementById('drawer-switch-user-btn');
    const historyBadgeCount = document.getElementById('history-badge-count');

    const accountModal = document.getElementById('account-modal');
    const accountModalClose = document.getElementById('account-modal-close');
    const accountCardsList = document.getElementById('account-cards-list');
    const newAccountInput = document.getElementById('new-account-name');
    const btnAddAccount = document.getElementById('btn-add-account');
    const histTabActiveUser = document.getElementById('hist-tab-active-user');
    const histTabAll = document.getElementById('hist-tab-all');
    const histSearchInput = document.getElementById('hist-search-input');

    let currentHistFilter = 'user'; // 'user' or 'all'
    let histSearchTerm = '';

    async function openAccountModal() {
      if (!window.ariaStorage) return;
      const users = window.ariaStorage.getUsers();
      const activeUser = window.ariaStorage.getActiveUser();
      const allHistory = await window.ariaStorage.getHistory('ALL');

      accountCardsList.innerHTML = '';
      users.forEach(u => {
        const userHistoryCount = allHistory.filter(h => h.user && h.user.toLowerCase() === u.toLowerCase()).length;
        const isActive = u.toLowerCase() === activeUser.toLowerCase();
        const safeUser = (window.escapeHTML || (s => s))(u);

        const card = document.createElement('div');
        card.className = 'account-card' + (isActive ? ' active' : '');
        card.innerHTML = `
      <div class="acc-left">
        <div class="acc-avatar">${safeUser.charAt(0).toUpperCase()}</div>
        <div class="acc-info">
          <span class="acc-name">${safeUser}</span>
          <span class="acc-meta">${userHistoryCount} research sessions saved</span>
        </div>
      </div>
      <div class="acc-right">
        ${isActive
            ? `<span class="acc-badge-active">ACTIVE</span>`
            : `<button class="acc-btn-switch" data-user="${safeUser}">Switch</button>`}
        ${users.length > 1 && !isActive
            ? `<button class="acc-btn-del" data-del-user="${safeUser}" title="Delete account">✕</button>`
            : ''}
      </div>
    `;

        card.addEventListener('click', (e) => {
          if (e.target.closest('.acc-btn-del')) return;
          if (!isActive) switchAccount(u);
        });

        const switchBtn = card.querySelector('.acc-btn-switch');
        if (switchBtn) {
          switchBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            switchAccount(u);
          });
        }

        const delBtn = card.querySelector('.acc-btn-del');
        if (delBtn) {
          delBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm(`Remove profile "${u}"?`)) {
              window.ariaStorage.deleteUser(u);
              openAccountModal();
              updateUIForUser();
            }
          });
        }

        accountCardsList.appendChild(card);
      });

      accountModal.classList.add('active');
    }

    function closeAccountModal() {
      accountModal.classList.remove('active');
    }

    function switchAccount(username) {
      if (!window.ariaStorage) return;
      window.ariaStorage.setActiveUser(username);
      updateUIForUser();
      closeAccountModal();
      refreshHistoryDrawer();
      refreshHistoryBadge();
    }

    function updateUIForUser() {
      if (!window.ariaStorage) return;
      const user = window.ariaStorage.getActiveUser();
      if (activeUserNameEl) activeUserNameEl.textContent = user;
      if (drawerUserNameEl) drawerUserNameEl.textContent = user;
    }

    if (userBadgeBtn) userBadgeBtn.addEventListener('click', openAccountModal);
    if (drawerSwitchUserBtn) drawerSwitchUserBtn.addEventListener('click', openAccountModal);
    if (accountModalClose) accountModalClose.addEventListener('click', closeAccountModal);
    if (accountModal) {
      accountModal.addEventListener('click', (e) => {
        if (e.target === accountModal) closeAccountModal();
      });
    }

    if (btnAddAccount) {
      btnAddAccount.addEventListener('click', () => {
        const val = newAccountInput.value.trim();
        if (val) {
          window.ariaStorage.addUser(val);
          newAccountInput.value = '';
          updateUIForUser();
          openAccountModal();
          refreshHistoryDrawer();
          refreshHistoryBadge();
        }
      });
      newAccountInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') btnAddAccount.click();
      });
    }

    // ── HISTORY DRAWER CONTROLLERS ──
    async function refreshHistoryBadge() {
      if (!window.ariaStorage) return;
      const user = window.ariaStorage.getActiveUser();
      const list = await window.ariaStorage.getHistory(user);
      if (historyBadgeCount) historyBadgeCount.textContent = list.length;
    }

    async function refreshHistoryDrawer() {
      if (!window.ariaStorage) return;
      const activeUser = window.ariaStorage.getActiveUser();
      if (drawerUserNameEl) drawerUserNameEl.textContent = activeUser;

      const targetUser = (currentHistFilter === 'all') ? 'ALL' : activeUser;
      let history = await window.ariaStorage.getHistory(targetUser);

      if (histSearchTerm) {
        const term = histSearchTerm.toLowerCase();
        history = history.filter(h =>
          (h.filmTitle && h.filmTitle.toLowerCase().includes(term)) ||
          (h.query && h.query.toLowerCase().includes(term)) ||
          (h.category && h.category.toLowerCase().includes(term)) ||
          (h.discipline && h.discipline.toLowerCase().includes(term)) ||
          (h.user && h.user.toLowerCase().includes(term))
        );
      }

      drawerHistoryList.innerHTML = '';
      const esc = window.escapeHTML || (s => (s == null ? '' : String(s)));
      if (window.ariaStorage.hasBackend && !window.ariaStorage.getAuthToken()) {
        drawerHistoryList.innerHTML = `
      <div class="history-empty">
        <p><strong>Sign in required</strong> to view your saved server research history.</p>
        <p style="margin-top:10px;font-size:11px;color:var(--cobalt);">Click your profile badge above and use the 🔐 Real Login tab to sign in or register.</p>
      </div>`;
        return;
      }
      if (!history.length) {
        drawerHistoryList.innerHTML = `
      <div class="history-empty">
        <p>No research sessions found ${currentHistFilter === 'all' ? 'across any account' : `for <strong>${esc(activeUser)}</strong>`}${histSearchTerm ? ` matching "${esc(histSearchTerm)}"` : ''}.</p>
        <p style="margin-top:10px;font-size:11px;color:var(--cobalt);">Return to the shelf to synthesize notes!</p>
      </div>`;
        return;
      }

      history.forEach(item => {
        const card = document.createElement('div');
        card.className = 'history-item-card';

        const safeDiscipline = esc(item.discipline || item.category || 'Research');
        const safeUser = esc(item.user || 'Researcher');
        const safeTitle = esc(item.filmTitle || 'Academic Module');
        const safeQuery = esc(item.query || '');
        const safeDate = esc(item.dateFormatted || '');
        const safePages = esc(item.pages || 100);
        const safeYear = esc(item.year || 2024);
        const safeId = esc(item.id || '');
        const noSources = Boolean(item.fallbackUsed || item.noSourcesFound || !(item.papers && item.papers.length));

        card.innerHTML = `
      <div class="hist-top">
        <span class="hist-cat-badge">${safeDiscipline}</span>
        ${noSources ? '<span class="hist-cat-badge" style="background:#FEF3C7;color:#B45309;">⚠️ No sources found</span>' : ''}
        <span class="hist-user-pill">👤 ${safeUser}</span>
      </div>
      <div class="hist-title">${safeTitle}</div>
      <div class="hist-query">"${safeQuery}"</div>
      <div class="hist-meta-sub">
        <span>${safeDate}</span>
        <span>${safePages} pages · ${safeYear}</span>
      </div>
      <div class="hist-actions">
        <button class="hist-btn-notes" data-id="${safeId}" title="Open aesthetic study notes">✦ Study Notes</button>
        <button class="hist-btn-pro" data-id="${safeId}" title="Open professional research report">◼ Professional</button>
        <button class="hist-del-btn" data-id="${safeId}" title="Delete session">✕</button>
      </div>
    `;

        card.querySelector('.hist-btn-notes').addEventListener('click', () => {
          window.location.href = `research-output.html?id=${encodeURIComponent(item.id)}&mode=notes`;
        });

        card.querySelector('.hist-btn-pro').addEventListener('click', () => {
          window.location.href = `research-output.html?id=${encodeURIComponent(item.id)}&mode=pro`;
        });

        card.querySelector('.hist-del-btn').addEventListener('click', async (e) => {
          e.stopPropagation();
          if (confirm('Delete this research session?')) {
            await window.ariaStorage.deleteResearch(item.id);
            refreshHistoryDrawer();
            refreshHistoryBadge();
          }
        });

        drawerHistoryList.appendChild(card);
      });
    }

    function openHistoryDrawer() {
      if (historyBackdrop) historyBackdrop.classList.add('active');
      if (historyDrawer) historyDrawer.classList.add('open');
      refreshHistoryDrawer();
    }

    function closeHistoryDrawer() {
      if (historyBackdrop) historyBackdrop.classList.remove('active');
      if (historyDrawer) historyDrawer.classList.remove('open');
    }

    if (historyToggleBtn) historyToggleBtn.addEventListener('click', openHistoryDrawer);
    if (drawerClose) drawerClose.addEventListener('click', closeHistoryDrawer);
    if (historyBackdrop) historyBackdrop.addEventListener('click', closeHistoryDrawer);

    if (histTabActiveUser) {
      histTabActiveUser.addEventListener('click', () => {
        currentHistFilter = 'user';
        histTabActiveUser.classList.add('active');
        if (histTabAll) histTabAll.classList.remove('active');
        refreshHistoryDrawer();
      });
    }

    if (histTabAll) {
      histTabAll.addEventListener('click', () => {
        currentHistFilter = 'all';
        histTabAll.classList.add('active');
        if (histTabActiveUser) histTabActiveUser.classList.remove('active');
        refreshHistoryDrawer();
      });
    }

    if (histSearchInput) {
      histSearchInput.addEventListener('input', (e) => {
        histSearchTerm = e.target.value.trim();
        refreshHistoryDrawer();
      });
    }

    // ── EXPORT BUTTONS & REPOSITORY HANDLERS ──
    let currentLoadedRecord = null;
    const btnExportMd = document.getElementById('btn-export-md');
    const btnExportPdf = document.getElementById('btn-export-pdf');
    const btnExportBib = document.getElementById('btn-export-bib');
    const bibtexModal = document.getElementById('bibtex-modal');
    const bibtexModalClose = document.getElementById('bibtex-modal-close');
    const bibtexTextArea = document.getElementById('bibtex-text-area');
    const btnCopyBib = document.getElementById('btn-copy-bib');
    const btnDownloadBib = document.getElementById('btn-download-bib');

    if (btnExportBib) {
      btnExportBib.addEventListener('click', () => {
        if (!currentLoadedRecord && window.ariaStorage) {
          currentLoadedRecord = window.ariaStorage.generateResearchNotes({
            id: 'latent',
            title: document.getElementById('module-title-el')?.textContent || 'Research Notes',
            discipline: document.getElementById('module-badge-el')?.textContent || 'Academic Research',
            year: document.getElementById('meta-year')?.textContent || 2024
          }, document.getElementById('focus-query-text')?.textContent || 'Theoretical Foundations', 'pro');
        }
        if (bibtexTextArea && window.ariaStorage && currentLoadedRecord) {
          bibtexTextArea.value = window.ariaStorage.generateBibTeX(currentLoadedRecord);
        }
        if (bibtexModal) bibtexModal.classList.add('active');
      });
    }

    if (bibtexModalClose && bibtexModal) {
      bibtexModalClose.addEventListener('click', () => bibtexModal.classList.remove('active'));
      bibtexModal.addEventListener('click', (e) => {
        if (e.target === bibtexModal) bibtexModal.classList.remove('active');
      });
    }

    if (btnCopyBib) {
      btnCopyBib.addEventListener('click', () => {
        if (bibtexTextArea) {
          navigator.clipboard.writeText(bibtexTextArea.value).then(() => {
            const orig = btnCopyBib.textContent;
            btnCopyBib.textContent = '✅ Copied!';
            setTimeout(() => { btnCopyBib.textContent = orig; }, 1800);
          }).catch(() => {
            bibtexTextArea.select();
            document.execCommand('copy');
          });
        }
      });
    }

    if (btnDownloadBib) {
      btnDownloadBib.addEventListener('click', () => {
        if (currentLoadedRecord && window.ariaStorage) {
          window.ariaStorage.downloadBibTeX(currentLoadedRecord);
        }
      });
    }

    // Account tabs controller (Profiles / Login / Projects)
    const accTabProfiles = document.getElementById('acc-tab-profiles');
    const accTabLogin = document.getElementById('acc-tab-login');
    const accTabProjects = document.getElementById('acc-tab-projects');
    const accViewProfiles = document.getElementById('acc-view-profiles');
    const accViewLogin = document.getElementById('acc-view-login');
    const accViewProjects = document.getElementById('acc-view-projects');

    function setAccTab(tab) {
      [accTabProfiles, accTabLogin, accTabProjects].forEach(t => {
        if (t) {
          t.classList.remove('active');
          t.style.borderBottomColor = 'transparent';
        }
      });
      if (accViewProfiles) accViewProfiles.style.display = 'none';
      if (accViewLogin) accViewLogin.style.display = 'none';
      if (accViewProjects) accViewProjects.style.display = 'none';

      if (tab === 'login') {
        if (accTabLogin) { accTabLogin.classList.add('active'); accTabLogin.style.borderBottomColor = 'var(--cobalt)'; }
        if (accViewLogin) accViewLogin.style.display = 'block';
        refreshAuthUI();
      } else if (tab === 'projects') {
        if (accTabProjects) { accTabProjects.classList.add('active'); accTabProjects.style.borderBottomColor = 'var(--cobalt)'; }
        if (accViewProjects) accViewProjects.style.display = 'block';
        refreshProjectsUI();
      } else {
        if (accTabProfiles) { accTabProfiles.classList.add('active'); accTabProfiles.style.borderBottomColor = 'var(--cobalt)'; }
        if (accViewProfiles) accViewProfiles.style.display = 'block';
      }
    }

    if (accTabProfiles) accTabProfiles.addEventListener('click', () => setAccTab('profiles'));
    if (accTabLogin) accTabLogin.addEventListener('click', () => setAccTab('login'));
    if (accTabProjects) accTabProjects.addEventListener('click', () => setAccTab('projects'));

    // Auth handlers
    const btnAuthLogin = document.getElementById('btn-auth-login');
    const btnAuthRegister = document.getElementById('btn-auth-register');
    const btnAuthLogout = document.getElementById('btn-auth-logout');
    const authInputUser = document.getElementById('auth-input-user');
    const authInputPass = document.getElementById('auth-input-pass');
    const authMsg = document.getElementById('auth-msg');
    const authStatusBanner = document.getElementById('auth-status-banner');
    const authStatusText = document.getElementById('auth-status-text');

    async function refreshAuthUI() {
      if (!window.ariaStorage) return;
      const auth = await window.ariaStorage.getAuthUser();
      if (auth && auth.authenticated && auth.user) {
        if (authStatusBanner) authStatusBanner.style.display = 'flex';
        if (authStatusText) authStatusText.innerHTML = `Signed in as <strong>${window.escapeHTML(auth.user.username)}</strong> (Verified Session)`;
      } else {
        if (authStatusBanner) authStatusBanner.style.display = 'none';
      }
    }

    if (btnAuthLogin) {
      btnAuthLogin.addEventListener('click', async () => {
        const user = authInputUser ? authInputUser.value.trim() : '';
        const pass = authInputPass ? authInputPass.value : '';
        if (!user || !pass) {
          if (authMsg) { authMsg.style.color = '#DC2626'; authMsg.textContent = 'Enter username and password.'; }
          return;
        }
        const res = await window.ariaStorage.login(user, pass);
        if (res.error) {
          if (authMsg) { authMsg.style.color = '#DC2626'; authMsg.textContent = res.error; }
        } else {
          if (authMsg) { authMsg.style.color = '#059669'; authMsg.textContent = 'Login successful!'; }
          updateUIForUser();
          refreshAuthUI();
          refreshHistoryDrawer();
          refreshHistoryBadge();
        }
      });
    }

    if (btnAuthRegister) {
      btnAuthRegister.addEventListener('click', async () => {
        const user = authInputUser ? authInputUser.value.trim() : '';
        const pass = authInputPass ? authInputPass.value : '';
        if (!user || !pass) {
          if (authMsg) { authMsg.style.color = '#DC2626'; authMsg.textContent = 'Enter username and password (min 12 chars).'; }
          return;
        }
        if (pass.length < 12) {
          if (authMsg) { authMsg.style.color = '#DC2626'; authMsg.textContent = 'Password must be at least 12 characters long.'; }
          return;
        }
        const res = await window.ariaStorage.register(user, pass);
        if (res.error) {
          if (authMsg) { authMsg.style.color = '#DC2626'; authMsg.textContent = res.error; }
        } else {
          if (authMsg) { authMsg.style.color = '#059669'; authMsg.textContent = 'Account registered successfully!'; }
          updateUIForUser();
          refreshAuthUI();
          refreshHistoryDrawer();
          refreshHistoryBadge();
        }
      });
    }

    if (btnAuthLogout) {
      btnAuthLogout.addEventListener('click', async () => {
        await window.ariaStorage.logout();
        if (authMsg) { authMsg.style.color = '#059669'; authMsg.textContent = 'Logged out.'; }
        refreshAuthUI();
      });
    }

    // Projects handlers
    const projectsListContainer = document.getElementById('projects-list-container');
    const newProjectName = document.getElementById('new-project-name');
    const newProjectDesc = document.getElementById('new-project-desc');
    const btnCreateProject = document.getElementById('btn-create-project');

    async function refreshProjectsUI() {
      if (!window.ariaStorage || !projectsListContainer) return;
      const list = await window.ariaStorage.getProjects();
      projectsListContainer.innerHTML = '';
      if (!list.length) {
        projectsListContainer.innerHTML = '<div style="font-size:12px;color:var(--muted);padding:8px 0;">No projects yet.</div>';
        return;
      }
      list.forEach(p => {
        const el = document.createElement('div');
        el.style.cssText = 'padding:10px 14px;background:#fff;border:1.5px solid var(--rule);border-radius:4px;display:flex;justify-content:space-between;align-items:center;';
        el.innerHTML = `
      <div>
        <div style="font-weight:600;font-size:12px;color:var(--ink);">${window.escapeHTML(p.name)}</div>
        <div style="font-size:11px;color:var(--muted);">${window.escapeHTML(p.description || 'Active research workspace')}</div>
      </div>
      <span style="font-size:10px;padding:2px 8px;background:rgba(31,63,176,0.08);color:var(--cobalt);border-radius:10px;font-weight:600;">ACTIVE</span>
    `;
        projectsListContainer.appendChild(el);
      });
    }

    if (btnCreateProject) {
      btnCreateProject.addEventListener('click', async () => {
        const name = newProjectName ? newProjectName.value.trim() : '';
        const desc = newProjectDesc ? newProjectDesc.value.trim() : '';
        if (!name) return;
        await window.ariaStorage.createProject(name, desc);
        if (newProjectName) newProjectName.value = '';
        if (newProjectDesc) newProjectDesc.value = '';
        refreshProjectsUI();
      });
    }

    if (btnExportMd) {
      btnExportMd.addEventListener('click', () => {
        if (currentLoadedRecord && window.ariaStorage) {
          window.ariaStorage.downloadMarkdown(currentLoadedRecord);
        } else {
          alert('Generating Markdown export for current academic module...');
          if (window.ariaStorage) {
            const dummy = window.ariaStorage.generateResearchNotes({
              id: 'latent',
              title: document.getElementById('module-title-el')?.textContent || 'Research Notes',
              discipline: document.getElementById('module-badge-el')?.textContent || 'Academic Research',
              year: document.getElementById('meta-year')?.textContent || 2024
            }, document.getElementById('focus-query-text')?.textContent || 'Theoretical Foundations', 'pro');
            window.ariaStorage.downloadMarkdown(dummy);
          }
        }
      });
    }

    if (btnExportPdf) {
      btnExportPdf.addEventListener('click', () => {
        window.print();
      });
    }

    const btnExportDocx = document.getElementById('btn-export-docx');
    if (btnExportDocx) {
      btnExportDocx.addEventListener('click', () => {
        if (currentLoadedRecord && window.ariaStorage) {
          window.ariaStorage.downloadDocx(currentLoadedRecord);
        } else {
          if (window.ariaStorage) {
            const dummy = window.ariaStorage.generateResearchNotes({
              id: 'latent',
              title: document.getElementById('module-title-el')?.textContent || 'Research Notes',
              discipline: document.getElementById('module-badge-el')?.textContent || 'Academic Research',
              year: document.getElementById('meta-year')?.textContent || 2024
            }, document.getElementById('focus-query-text')?.textContent || 'Theoretical Foundations', 'pro');
            window.ariaStorage.downloadDocx(dummy);
          }
        }
      });
    }

    const btnExportAllHist = document.getElementById('btn-export-all-history');
    if (btnExportAllHist) {
      btnExportAllHist.addEventListener('click', async () => {
        if (window.ariaStorage) {
          await window.ariaStorage.exportAllHistoryJSON();
        }
      });
    }

    const btnExportAllMd = document.getElementById('btn-export-all-md');
    if (btnExportAllMd) {
      btnExportAllMd.addEventListener('click', async () => {
        if (window.ariaStorage) {
          await window.ariaStorage.exportAllHistoryMarkdown();
        }
      });
    }

    const btnExportAllBib = document.getElementById('btn-export-all-bib');
    if (btnExportAllBib) {
      btnExportAllBib.addEventListener('click', async () => {
        if (window.ariaStorage) {
          await window.ariaStorage.exportAllHistoryBibTeX();
        }
      });
    }

    const btnResetDemo = document.getElementById('btn-reset-demo');
    if (btnResetDemo) {
      btnResetDemo.addEventListener('click', async () => {
        if (confirm('Reset your research history to the curated ARIA demo showcase?')) {
          if (window.ariaStorage) {
            await window.ariaStorage.resetDemoData();
            if (typeof renderDrawerHistory === 'function') renderDrawerHistory('active');
            if (typeof refreshHistoryBadge === 'function') refreshHistoryBadge();
          }
        }
      });
    }

    const btnClearAllHist = document.getElementById('btn-clear-all-history');
    if (btnClearAllHist) {
      btnClearAllHist.addEventListener('click', async () => {
        if (confirm('Are you sure you want to permanently clear your research history?')) {
          if (window.ariaStorage) {
            await window.ariaStorage.clearAllHistory();
            if (typeof renderDrawerHistory === 'function') renderDrawerHistory('active');
            if (typeof refreshHistoryBadge === 'function') refreshHistoryBadge();
          }
        }
      });
    }

    window.copySingleBib = function (idx) {
      if (currentLoadedRecord && currentLoadedRecord.papers && currentLoadedRecord.papers[idx]) {
        const p = currentLoadedRecord.papers[idx];
        const bib = p.bibtex || (window.ariaStorage ? window.ariaStorage.generateBibTeX({ papers: [p] }) : '');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(bib).then(() => {
            alert(`Copied BibTeX citation for "${p.title}"`);
          }).catch(() => {
            prompt('BibTeX citation:', bib);
          });
        } else {
          prompt('BibTeX citation:', bib);
        }
      }
    };

    // ── DYNAMIC RESEARCH LOADER ──
    async function loadResearchContent() {
      const esc = window.escapeHTML || (s => (s == null ? '' : String(s)));
      const params = new URLSearchParams(window.location.search);
      const id = params.get('id');
      const preferredMode = params.get('mode') || localStorage.getItem('aria-display-mode') || 'notes';
      setMode(preferredMode);

      let record = null;
      if (id && window.ariaStorage) {
        record = await window.ariaStorage.getResearchById(id);
      }

      if (!record && window.ariaStorage) {
        const history = await window.ariaStorage.getHistory();
        if (history && history.length > 0) {
          record = history[0];
        }
      }

      if (!record) {
        if (window.ariaStorage) {
          const fallbackFilm = {
            id: 'quantum-gravity',
            title: 'Quantum Foundations & Spacetime Geometry',
            discipline: 'Physics & Engineering',
            disciplineCode: 'ENGINEERING',
            sub: 'QUANTUM GRAVITY & RELATIVISTIC FIELD THEORY',
            year: 2024,
            pages: 140
          };
          record = window.ariaStorage.generateResearchNotes(fallbackFilm, 'Quantum Gravity & Spacetime Curvature', preferredMode || 'pro');
        }
        if (!record) return;
      }

      currentLoadedRecord = record;

      // Populate header safely with textContent
      const badgeEl = document.getElementById('module-badge-el');
      const titleEl = document.getElementById('module-title-el');
      const subEl = document.getElementById('module-subtitle-el');
      const queryEl = document.getElementById('focus-query-text');
      const metaYear = document.getElementById('meta-year');
      const metaCat = document.getElementById('meta-cat');
      const metaPages = document.getElementById('meta-pages');
      const metaUser = document.getElementById('meta-user');
      const metaModel = document.getElementById('meta-model');

      if (badgeEl) badgeEl.textContent = record.discipline || record.category || 'Academic Research';
      if (titleEl) titleEl.textContent = record.filmTitle || 'Adaptive Research Module';
      if (subEl) subEl.textContent = record.sub || `${(record.discipline || record.category || 'RESEARCH').toUpperCase()} · THEORETICAL & APPLIED DYNAMICS`;
      if (queryEl) queryEl.textContent = record.query || 'Comprehensive Inquiry';
      if (metaYear) metaYear.textContent = record.year || '2024';
      if (metaCat) metaCat.textContent = record.discipline || record.category || 'Theory';
      if (metaPages) metaPages.textContent = `${record.pages || 100} Pages`;
      if (metaUser) metaUser.textContent = `Researched for ${record.user || 'DemoResearcher'} on ${record.dateFormatted || ''}`;
      if (metaModel) {
        if (record.aiPowered) {
          metaModel.textContent = `🤖 ${record.model || 'Claude AI'} (Neural Synthesis)`;
          metaModel.style.background = 'rgba(0, 168, 107, 0.12)';
          metaModel.style.color = '#007A4D';
        } else {
          metaModel.textContent = `📚 ${record.model || 'arXiv Academic Grounding'}`;
          metaModel.style.background = 'rgba(0, 47, 167, 0.08)';
          metaModel.style.color = 'var(--cobalt)';
        }
      }

      // No-sources-found badge & Source Quality Indicator
      const noSources = Boolean(record.fallbackUsed || record.noSourcesFound || !(record.papers && record.papers.length));
      const metaFallback = document.getElementById('meta-fallback');
      const metaQuality = document.getElementById('meta-quality');
      if (metaFallback) {
        metaFallback.style.display = noSources ? 'inline-flex' : 'none';
      }
      if (metaQuality) {
        const sq = record.sourceQuality || (noSources ? { score: 0, tier: 'No Verified Sources Found' } : { score: 92, tier: 'Tier 1 Verified Preprint' });
        const provenanceTip = sq.breakdown
          ? `Source: ${sq.breakdown.peerReview || 'N/A'} | Recency: ${sq.breakdown.recency || 'N/A'} | Confidence: ${sq.breakdown.confidence || sq.score + '%'}`
          : '';
        metaQuality.textContent = `🏆 Quality Score: ${sq.score}/100 · ${sq.tier}`;
        if (provenanceTip) metaQuality.title = provenanceTip;
        metaQuality.style.display = 'inline-flex';
        if (noSources) {
          metaQuality.style.color = '#B45309';
          metaQuality.style.background = 'rgba(245, 158, 11, 0.12)';
          metaQuality.style.borderColor = 'rgba(245, 158, 11, 0.3)';
        } else {
          metaQuality.style.color = '#047857';
          metaQuality.style.background = 'rgba(16, 185, 129, 0.1)';
          metaQuality.style.borderColor = 'rgba(16, 185, 129, 0.25)';
        }
        const metaMetrics = document.getElementById('meta-metrics');
        if (metaMetrics) {
          if (sq.metrics && sq.metrics.totalRetrieved > 0) {
            const peerTxt = sq.breakdown && sq.breakdown.peerReview ? ` · ${sq.breakdown.peerReview}` : '';
            metaMetrics.textContent = `Confirmed: ${sq.metrics.verifiedCount || 0}/${sq.metrics.totalRetrieved || 0} · Avg Rel: ${sq.metrics.averageRelevance || 0}% · Pruned Dups: ${sq.metrics.duplicateCount || 0}${peerTxt}`;
            metaMetrics.style.display = 'inline-flex';
          } else {
            metaMetrics.style.display = 'none';
          }
        }
      }

      // Self-heal stale records loaded from localStorage if topic was non-multi-agent
      const isAgentQuery = /agent|swarm|marl|multi-agent|game theory|nash|dec-pomdp|reinforcement/i.test(record.query || '');
      if (!isAgentQuery && record.overviewP1 && record.overviewP1.includes('distributed agent swarms') && window.resolveDomainEngine) {
        const eng = window.resolveDomainEngine(record.disciplineCode, record.discipline || record.category, record.query);
        if (eng && eng.makeOverview) {
          const ov = eng.makeOverview(record.query, record.filmTitle || 'Research Module');
          record.overviewP1 = ov.overviewP1;
          record.overviewP2 = ov.overviewP2;
          record.keyConcept = ov.keyConcept;
          if (eng.concepts) record.concepts = eng.concepts(record.query);
          if (eng.pathway) record.pathway = eng.pathway(record.query);
          if (eng.assessment) record.assessment = eng.assessment(record.query);
          if (eng.flashcards) record.flashcards = eng.flashcards;
          if (eng.diagram) record.diagram = typeof eng.diagram === 'function' ? eng.diagram(record.query) : eng.diagram;
        }
      }

      // Section 1: Overview (Sanitized with safe tag support)
      const sec1 = document.querySelector('.s1 .content-body');
      if (sec1 && record.overviewP1) {
        const safeHtml = window.sanitizeSafeHTML || esc;
        sec1.innerHTML = `
      <p>${safeHtml(record.overviewP1)}</p>
      <p>${safeHtml(record.overviewP2)}</p>
      <div class="callout">
        <div class="callout-label">Key Concept</div>
        <div class="callout-text">${safeHtml(record.keyConcept)}</div>
      </div>
      <div class="tags">
        ${(record.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}
      </div>
    `;
      }

      // Dynamic Architecture Diagram & Mathematical Formulation (Section 02)
      let diag = record.diagram;
      const isDSA = /queue|list|stack|tree|heap|graph|hash|sort|search|schedul|memory|cache|buffer|array|algorithm|os|process|thread|concurrency/i.test(record.query || '');
      const isStaleMultiAgent = !isAgentQuery && diag && diag.sectionTitle && /multi-agent/i.test(diag.sectionTitle);

      if (!diag || isStaleMultiAgent || (isDSA && diag.sectionTitle && diag.sectionTitle.includes('Multi-Agent'))) {
        if (window.resolveDomainEngine) {
          const eng = window.resolveDomainEngine(record.disciplineCode, record.discipline || record.category, record.query);
          if (eng) {
            diag = typeof eng.diagram === 'function' ? eng.diagram(record.query) : eng.diagram;
          }
        }
      }

      if (diag) {
        const setTxt = (id, txt) => {
          const el = document.getElementById(id);
          if (el && txt !== undefined && txt !== null) el.textContent = txt;
        };

        setTxt('diag-section-title', diag.sectionTitle || 'System Architecture & Domain Dynamics');
        const secDescEl = document.getElementById('diag-section-desc');
        if (secDescEl) {
          if (diag.sectionDesc) {
            const safeHtml = window.sanitizeSafeHTML || esc;
            secDescEl.innerHTML = safeHtml(diag.sectionDesc);
          } else {
            secDescEl.textContent = `In ${record.discipline || 'academic study'}, ${record.query || 'this inquiry'} formalizes fundamental transformations and equilibrium states across theoretical and applied manifolds, as visualized below:`;
          }
        }

        setTxt('diag-box1-title', diag.box1Title || 'Input Domain State');
        setTxt('diag-box1-sub', diag.box1Sub || 'State Space Representation');
        setTxt('diag-arrow1-lbl', diag.arrow1Lbl || 'Transform');
        setTxt('diag-bottle-title', diag.bottleTitle || '⚡ Theoretical Core Engine');
        setTxt('diag-bottle-code', diag.bottleCode || 'Equilibrium Invariant');
        setTxt('diag-bottle-sub', diag.bottleSub || 'Operational Bottleneck');
        setTxt('diag-arrow2-lbl', diag.arrow2Lbl || 'Output');
        setTxt('diag-box2-title', diag.box2Title || 'Target Equilibrium State');
        setTxt('diag-box2-sub', diag.box2Sub || 'Observable Dynamics');
        setTxt('diag-feedback-lbl', diag.feedbackLbl || '↺ Optimization & Invariant Verification Feedback');
        setTxt('diag-side1-title', diag.side1Title || 'Primary Domain Space');
        setTxt('diag-side1-sub', diag.side1Sub || 'Constituent Invariants');
        setTxt('diag-venn1-title', diag.venn1Title || 'Subsystem 1');
        setTxt('diag-venn1-sub', diag.venn1Sub || 'Local Constraints');
        setTxt('diag-overlap-title', diag.overlapTitle || 'Intersection');
        setTxt('diag-overlap-sub', diag.overlapSub || 'Consensus Manifold');
        setTxt('diag-venn2-title', diag.venn2Title || 'Subsystem 2');
        setTxt('diag-venn2-sub', diag.venn2Sub || 'Coupled Invariants');
        setTxt('diag-side2-title', diag.side2Title || 'Coupled Equilibrium');
        setTxt('diag-side2-sub', diag.side2Sub || 'System Stability');

        // Dynamic Mathematical Formulation Card
        setTxt('formula-badge', diag.formulaBadge || 'MATHEMATICAL FOUNDATION');
        setTxt('formula-title-text', diag.formulaTitle || 'Domain Theoretical Equilibrium');

        const mathDisplay = document.getElementById('formula-math-display');
        if (mathDisplay && diag.formulaMathHtml) {
          const safeFormulaHtml = esc(diag.formulaMathHtml)
            .replace(/&lt;span class=&quot;(m-[a-z-]+)&quot;&gt;/gi, '<span class="$1">')
            .replace(/&lt;\/span&gt;/gi, '</span>')
            .replace(/&lt;(sub|sup)&gt;/gi, '<$1>')
            .replace(/&lt;\/(sub|sup)&gt;/gi, '</$1>');
          mathDisplay.innerHTML = safeFormulaHtml;
        }

        setTxt('f-term1-tag', diag.fTerm1Tag || 'Term 1 · Objective Formulation');
        setTxt('f-term1-expr', diag.fTerm1Expr || 'System Constraint Equation');
        setTxt('f-term1-desc', diag.fTerm1Desc || 'Governing mathematical formulation for system dynamics.');
        setTxt('f-term2-tag', diag.fTerm2Tag || 'Term 2 · Regularization & Boundary');
        setTxt('f-term2-expr', diag.fTerm2Expr || 'Equilibrium Bound');
        setTxt('f-term2-desc', diag.fTerm2Desc || 'Stability guarantee ensuring non-divergent convergence.');
      }

      // Section 3: Core Concepts (Escaped)
      const sec2Grid = document.querySelector('.s2 .cards-grid');
      if (sec2Grid && record.concepts) {
        sec2Grid.innerHTML = (record.concepts || []).map((c, i) => `
      <div class="concept-card">
        <div class="card-num">${String(i + 1).padStart(2, '0')}</div>
        <div class="card-title">${esc(c.term)}</div>
        <div class="card-desc">${esc(c.def)}</div>
      </div>
    `).join('');
      }

      // Section 3: Learning Pathway (Escaped)
      const timeline = document.querySelector('.s3 .timeline');
      if (timeline && record.pathway) {
        timeline.innerHTML = (record.pathway || []).map((p, i) => `
      <div class="timeline-step">
        <div class="step-circle step-${(i % 5) + 1}">${esc(p.step)}</div>
        <div class="step-card">
          <div class="step-tag">${esc(p.tag)}</div>
          <div class="step-title">${esc(p.title)}</div>
        </div>
      </div>
    `).join('');
      }

      // Section 4: Key Research Papers (Sanitized citations with verification & quality metrics)
      const papersContainer = document.querySelector('.s4 .papers-list, .s4 .papers-grid');
      if (papersContainer) {
        if (!record.papers || record.papers.length === 0) {
          papersContainer.innerHTML = `
        <div class="paper-card pc1" style="grid-column: 1 / -1; background: rgba(245,158,11,0.08); border: 1px solid rgba(245,158,11,0.35); border-radius: 6px; padding: 16px;">
          <div class="paper-tag" style="color:#B45309; font-weight:700;">⚠️ NO SOURCES FOUND</div>
          <div class="paper-title" style="font-weight:600; font-size:14px; margin-top:4px;">No verified academic sources were found for "${esc(record.query || 'this topic')}".</div>
          <div class="paper-abstract" style="font-size:12.5px; opacity:0.9; margin-top:6px; line-height:1.5;">
            arXiv search returned 0 matching preprints or was unavailable. Rather than displaying unverified or fabricated citations, this section is left empty. Try broadening your query or checking your network connection.
          </div>
        </div>`;
        } else {
          papersContainer.innerHTML = record.papers.map((p, i) => {
            const safeLink = p.link && /^https?:\/\//i.test(p.link) ? esc(p.link) : null;
            const safePdf = p.pdfUrl && /^https?:\/\//i.test(p.pdfUrl) ? esc(p.pdfUrl) : null;
            const isConfirmed = Boolean(p.arxivConfirmed);
            const isUnreachable = p.confirmationStatus === 'unreachable';
            const relScore = p.relevanceScore != null ? Math.round(p.relevanceScore) : null;
            const tier = p.credibilityTier || (isConfirmed ? 'Tier 1 Confirmed Preprint' : (isUnreachable ? "Couldn't Check (arXiv Unreachable)" : 'Unconfirmed Reference'));

            const badgeBg = isConfirmed
              ? 'background:#dcfce7;color:#166534;border:1px solid #86efac;'
              : (isUnreachable ? 'background:#f1f5f9;color:#475569;border:1px solid #cbd5e1;' : 'background:#fef3c7;color:#92400e;border:1px solid #fde68a;');
            const badgeLabel = isConfirmed ? '✓ Confirmed arXiv' : (isUnreachable ? "Couldn't check (arXiv unreachable)" : (p.tag || 'Unconfirmed Reference'));

            return `
        <div class="paper-card pc${(i % 4) + 1}" style="display:flex; gap:14px; padding:14px 18px; border:1px solid var(--rule); border-radius:6px; background:#fff; margin-bottom:12px;">
          <div class="paper-index" style="font-family:'Inter Tight',sans-serif; font-weight:700; color:var(--cobalt); font-size:14px;">[${i + 1}]</div>
          <div class="paper-body" style="flex:1;">
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
              <span class="paper-badge" style="font-size:10px; font-weight:700; padding:2px 7px; border-radius:10px; ${badgeBg}">
                ${badgeLabel}
              </span>
              ${relScore != null ? `<span style="font-size:10px; font-weight:600; padding:2px 7px; border-radius:10px; background:#eff6ff; color:#1e40af; border:1px solid #bfdbfe;">Relevance: ${relScore}%</span>` : ''}
              <span style="font-size:10.5px; color:var(--muted); font-weight:600;">${esc(tier)}</span>
              ${p.arxivId ? `<span style="font-size:10px; color:var(--muted); font-family:monospace;">arXiv:${esc(p.arxivId)}</span>` : ''}
            </div>
            <div class="paper-title" style="font-size:14px; font-weight:600; color:#0f172a; line-height:1.4;">
              ${safeLink ? `<a href="${safeLink}" target="_blank" rel="noopener" style="color:inherit; text-decoration:none;">${esc(p.title)} ↗</a>` : esc(p.title)}
            </div>
            <div class="paper-meta" style="font-size:12px; color:var(--muted); margin-top:4px; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <span>${esc(p.authors)} (${esc(p.year)})</span>
            </div>
            ${p.abstract ? `<div class="paper-abstract" style="font-size:12px; color:#334155; opacity:0.9; margin-top:6px; line-height:1.45;">${esc(p.abstract)}</div>` : ''}
            <div class="paper-actions" style="margin-top:8px; display:flex; align-items:center; gap:8px;">
              ${safeLink ? `<a href="${safeLink}" target="_blank" rel="noopener" style="font-size:11px; font-weight:600; color:var(--cobalt); text-decoration:none; padding:2px 8px; border:1px solid rgba(0,47,167,0.25); border-radius:4px; background:#f8fafc;">arXiv Abstract ↗</a>` : ''}
              ${safePdf ? `<a href="${safePdf}" target="_blank" rel="noopener" style="font-size:11px; font-weight:600; color:#dc2626; text-decoration:none; padding:2px 8px; border:1px solid rgba(220,38,38,0.25); border-radius:4px; background:#fef2f2;">📄 Direct PDF ↗</a>` : ''}
              <button onclick="copySingleBib(${i})" style="font-size:11px; font-weight:600; color:#475569; background:#fff; border:1px solid var(--rule); padding:2px 8px; border-radius:4px; cursor:pointer;">📋 Copy BibTeX</button>
            </div>
          </div>
        </div>
        `;
          }).join('');
        }
      }

      // Section 5b: Research Gaps & Frontiers
      const secGaps = document.getElementById('sec-research-gaps');
      const secGapsSep = document.querySelector('.s-gaps-sep');
      const gapsGrid = document.querySelector('.gaps-grid');
      if (secGaps && gapsGrid) {
        const gaps = record.researchGaps || [];
        if (gaps.length > 0) {
          secGaps.style.display = 'block';
          if (secGapsSep) secGapsSep.style.display = 'block';
          gapsGrid.innerHTML = gaps.map(g => {
            const impactColor = g.impact === 'Critical' ? '#dc2626' : (g.impact === 'High' ? '#d97706' : '#2563eb');
            const impactBg = g.impact === 'Critical' ? '#fef2f2' : (g.impact === 'High' ? '#fffbeb' : '#eff6ff');
            const conf = typeof g.confidence === 'number' ? g.confidence : 30;
            const confColor = conf >= 70 ? '#047857' : (conf >= 50 ? '#1d4ed8' : '#64748b');
            const confBg = conf >= 70 ? '#ecfdf5' : (conf >= 50 ? '#eff6ff' : '#f1f5f9');
            const prov = g.provenance || 'Heuristic domain template';
            return `
        <div class="gap-card" style="background:#fff; border:1px solid var(--rule); border-left:4px solid ${impactColor}; border-radius:6px; padding:14px; display:flex; flex-direction:column; gap:8px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">
            <span style="font-size:10px; font-weight:700; text-transform:uppercase; color:var(--muted); letter-spacing:0.5px;">${esc(g.category)}</span>
            <div style="display:flex; align-items:center; gap:6px;">
              <span style="font-size:10px; font-weight:700; color:${confColor}; background:${confBg}; padding:2px 6px; border-radius:10px;">${conf}% Confidence</span>
              <span style="font-size:10px; font-weight:700; color:${impactColor}; background:${impactBg}; padding:2px 6px; border-radius:10px;">${esc(g.impact)} Impact</span>
            </div>
          </div>
          <div style="font-size:13.5px; font-weight:600; color:#0f172a; line-height:1.35;">${esc(g.title)}</div>
          <div style="font-size:11.5px; color:#475569; line-height:1.45;"><strong>Theoretical Bottleneck:</strong> ${esc(g.challenge)}</div>
          <div style="font-size:11.5px; color:#1e3a8a; line-height:1.45; background:#f8fafc; padding:6px 8px; border-radius:4px; border:1px solid #e2e8f0;"><strong>Research Opportunity:</strong> ${esc(g.opportunity)}</div>
          <div style="font-size:10.5px; color:#64748b; border-top:1px dashed #e2e8f0; padding-top:6px;"><strong>Provenance:</strong> ${esc(prov)}</div>
        </div>
        `;
          }).join('');
        } else {
          secGaps.style.display = 'none';
          if (secGapsSep) secGapsSep.style.display = 'none';
        }
      }

      // Section 5c: Research Knowledge Graph
      const secKg = document.getElementById('sec-knowledge-graph');
      const secKgSep = document.querySelector('.s-kgraph-sep');
      const kgContainer = document.getElementById('kg-container');
      if (secKg && kgContainer) {
        const kg = record.knowledgeGraph;
        if (kg && Array.isArray(kg.nodes) && kg.nodes.length > 0) {
          secKg.style.display = 'block';
          if (secKgSep) secKgSep.style.display = 'block';

          const width = 800;
          const height = 320;
          const nodes = kg.nodes;
          const edges = kg.edges || [];

          const levels = { 0: [], 1: [], 2: [], 3: [] };
          nodes.forEach(n => {
            const lvl = n.level != null ? n.level : 0;
            if (!levels[lvl]) levels[lvl] = [];
            levels[lvl].push(n);
          });

          const colX = { 0: 100, 1: 300, 2: 540, 3: 730 };
          const nodePos = {};

          Object.keys(levels).forEach(lvl => {
            const group = levels[lvl];
            const spacing = height / (group.length + 1);
            group.forEach((node, idx) => {
              nodePos[node.id] = {
                x: colX[lvl] || 400,
                y: spacing * (idx + 1)
              };
            });
          });

          const edgeSvg = edges.map(e => {
            const s = nodePos[e.source];
            const t = nodePos[e.target];
            if (!s || !t) return '';
            return `<line x1="${s.x}" y1="${s.y}" x2="${t.x}" y2="${t.y}" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="${e.relation === 'authored_by' ? '3,3' : 'none'}" />`;
          }).join('');

          const nodeSvg = nodes.map(n => {
            const pos = nodePos[n.id] || { x: 400, y: 160 };
            const color = n.type === 'query' ? '#2563eb' : (n.type === 'concept' ? '#7c3aed' : (n.type === 'paper' ? '#059669' : '#d97706'));
            const bg = n.type === 'query' ? '#eff6ff' : (n.type === 'concept' ? '#f5f3ff' : (n.type === 'paper' ? '#ecfdf5' : '#fffbeb'));
            const label = n.label && n.label.length > 25 ? n.label.slice(0, 23) + '...' : (n.label || '');
            return `
          <g transform="translate(${pos.x}, ${pos.y})">
            <rect x="-85" y="-16" width="170" height="32" rx="6" fill="${bg}" stroke="${color}" stroke-width="1.5" />
            <text x="0" y="4" text-anchor="middle" font-size="11" font-family="'Inter Tight', sans-serif" font-weight="600" fill="${color}">${esc(label)}</text>
          </g>
        `;
          }).join('');

          kgContainer.innerHTML = `
        <svg viewBox="0 0 ${width} ${height}" style="width:100%;max-width:${width}px;height:auto;display:block;margin:0 auto;">
          ${edgeSvg}
          ${nodeSvg}
        </svg>
        <div style="display:flex;justify-content:center;gap:16px;margin-top:12px;font-size:11px;color:var(--muted);">
          <span><strong style="color:#2563eb;">■</strong> Inquiry Root</span>
          <span><strong style="color:#7c3aed;">■</strong> Theoretical Concept</span>
          <span><strong style="color:#059669;">■</strong> Academic Preprint</span>
          <span><strong style="color:#d97706;">■</strong> Author</span>
        </div>
      `;
        } else {
          secKg.style.display = 'none';
          if (secKgSep) secKgSep.style.display = 'none';
        }
      }

      // Section 5: Self-Assessment (Escaped)
      const checkList = document.querySelector('.s5 .checklist');
      if (checkList && record.assessment) {
        checkList.innerHTML = (record.assessment || []).map(a => `
      <div class="check-item" onclick="toggleCheck(this)">
        <div class="check-box"></div>
        <div class="check-text">${esc(a)}</div>
      </div>
    `).join('');
      }

      // Section 6: Quick Revision (Escaped)
      const flashGrid = document.querySelector('.s6 .flash-grid');
      if (flashGrid && record.flashcards) {
        flashGrid.innerHTML = (record.flashcards || []).map((f, i) => `
      <div class="flash-card fc${(i % 6) + 1}">
        <div class="flash-term">${esc(f.term)}</div>
        <div class="flash-def">${esc(f.def)}</div>
      </div>
    `).join('');
      }
    }

    // ── INIT ──
    (async function init() {
      if (window.ariaStorage) {
        const user = window.ariaStorage.getActiveUser();
        if (activeUserNameEl) activeUserNameEl.textContent = user;
        if (drawerUserNameEl) drawerUserNameEl.textContent = user;
        refreshHistoryBadge();
        await window.ariaStorage.checkBackend();
      }
      await loadResearchContent();
    })();
