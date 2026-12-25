// ── DATA: 7 ACADEMIC DISCIPLINES REQUESTED BY USER ──
const FILMS = [
  {
    id: "valley",
    discipline: "Computer Science / AI / Data",
    disciplineCode: "CS & AI",
    title: "Autonomous Agents & Foundation Models",
    sub: "REASONING ARCHITECTURES & ADAPTIVE AGENTS",
    year: 2021,
    pages: 114,
    category: "Computer Science / AI / Data",
    synopsis: "Autonomous foundation agents equipped with dynamic tool-use planning, self-reflection buffers, and uncertainty bounds to autonomously solve complex multi-step reasoning tasks."
  },
  {
    id: "bluehour",
    discipline: "Computer Science / AI / Data",
    disciplineCode: "CS & AI",
    title: "Distributed Swarms & Graph Intelligence",
    sub: "LATENT DYNAMICS & TOPOLOGY LEARNING",
    year: 2021,
    pages: 108,
    category: "Computer Science / AI / Data",
    synopsis: "Decentralized consensus optimization and message passing across dynamically evolving graph topologies, mitigating communication bottlenecks in large-scale multi-agent networks."
  },
  {
    id: "river",
    discipline: "Healthcare & Life Sciences",
    disciplineCode: "HEALTHCARE",
    title: "AI Molecular Therapeutics & Drug Discovery",
    sub: "PROTEIN FOLDING & BINDING AFFINITY NETWORKS",
    year: 2022,
    pages: 126,
    category: "Healthcare & Life Sciences",
    synopsis: "Multi-agent generative diffusion models navigating 3D conformational manifolds for targeted ligand design, protein-protein interface prediction, and in-silico pharmacokinetics."
  },
  {
    id: "summer",
    discipline: "Healthcare & Life Sciences",
    disciplineCode: "HEALTHCARE",
    title: "Clinical Diagnostic Swarms & Genomics",
    sub: "PRECISION ONCOLOGY & MULTI-OMICS FUSION",
    year: 2022,
    pages: 119,
    category: "Healthcare & Life Sciences",
    synopsis: "Federated clinical intelligence swarms synthesizing whole-slide pathology with single-cell RNA sequencing to forecast patient survival trajectories under counterfactual therapies."
  },
  {
    id: "green",
    discipline: "Climate, Energy & Environment",
    disciplineCode: "CLIMATE",
    title: "Planetary Climate Digital Twins",
    sub: "EARTH SYSTEM DYNAMICS & WEATHER FORECASTING",
    year: 2022,
    pages: 132,
    category: "Climate, Energy & Environment",
    synopsis: "High-resolution physics-informed neural operators simulating global coupled atmospheric-oceanic teleconnections and attributing severe weather anomalies under non-stationary warming."
  },
  {
    id: "noon",
    discipline: "Climate, Energy & Environment",
    disciplineCode: "CLIMATE",
    title: "Smart Decarbonization & Clean Energy Grids",
    sub: "RENEWABLE INTEGRATION & MICROGRID OPTIMIZATION",
    year: 2023,
    pages: 116,
    category: "Climate, Energy & Environment",
    synopsis: "Multi-agent reinforcement learning orchestrating real-time load dispatch, storage cycles, and microgrid frequency stability across variable solar-wind generation networks."
  },
  {
    id: "observer",
    discipline: "Social Sciences & Humanities",
    disciplineCode: "SOCIAL",
    title: "Computational Social Dynamics & Governance",
    sub: "OPINION POLARIZATION & INSTITUTIONAL EVOLUTION",
    year: 2023,
    pages: 102,
    category: "Social Sciences & Humanities",
    synopsis: "Agent-based epistemic modeling analyzing algorithmic recommendation cascades, legislative deliberation equilibria, and democratic resilience against information pollution."
  },
  {
    id: "birds",
    discipline: "Social Sciences & Humanities",
    disciplineCode: "SOCIAL",
    title: "Cognitive Linguistics & Collective Intelligence",
    sub: "SEMANTIC NETWORKS & EMERGENT LANGUAGE",
    year: 2023,
    pages: 115,
    category: "Social Sciences & Humanities",
    synopsis: "Investigating how semantic consensus and emergent symbolic communication protocols spontaneously develop between collaborative agents solving novel multi-modal games."
  },
  {
    id: "storm",
    discipline: "Business, Economics & Management",
    disciplineCode: "BUSINESS",
    title: "Algorithmic Market Equilibria & Mechanism Design",
    sub: "AUCTION THEORY & HIGH-FREQUENCY EQUILIBRIA",
    year: 2024,
    pages: 122,
    category: "Business, Economics & Management",
    synopsis: "Deep structural estimation and game-theoretic mechanism design for automated market makers, multi-tier supply chain networks, and macroeconomic equilibrium modeling."
  },
  {
    id: "tide",
    discipline: "Business, Economics & Management",
    disciplineCode: "BUSINESS",
    title: "Strategic Game Theory & Decentralized Orgs",
    sub: "INCENTIVE COMPATIBILITY & GOVERNANCE CONTRACTS",
    year: 2024,
    pages: 110,
    category: "Business, Economics & Management",
    synopsis: "Incentive-compatible mechanism design for decentralized autonomous organizations, quadratic voting protocols, and strategic contract theory under principal-agent asymmetries."
  },
  {
    id: "war",
    discipline: "Engineering & Physical Sciences",
    disciplineCode: "ENGINEERING",
    title: "Quantum Materials Discovery & Applied Physics",
    sub: "HAMILTONIAN SIMULATION & CRYSTAL GENERATION",
    year: 2024,
    pages: 130,
    category: "Engineering & Physical Sciences",
    synopsis: "Equivariant geometric neural networks discovering unconventional high-temperature superconductors, thermoelectric alloys, and topological insulators via ab-initio DFT simulation."
  },
  {
    id: "door",
    discipline: "Emerging / Interdisciplinary",
    disciplineCode: "EMERGING",
    title: "Neuromorphic AI & Synthetic Bio-Interfaces",
    sub: "SPIKING NETWORKS & BIO-DIGITAL SYMBIOSIS",
    year: 2025,
    pages: 128,
    category: "Emerging / Interdisciplinary",
    synopsis: "Ultra-low-power event-driven spiking neural architectures interfacing directly with in-vitro neural organoids and motor cortex implants for adaptive bio-digital computation."
  }
];

// ── IMAGE SHEETS ──
const SHEET_COVERS = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_010644_837e04ca-2418-45c1-b8e0-0233265c4cd5.png&w=1744&q=85";
const SHEET_SPINES = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_010738_a3e47ead-18f2-4974-9468-06d16a25edc5.png&w=2688&q=85";
const SHEET_FIX   = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_010831_3ebb874b-93dc-433e-87ed-6299aba720f0.png&w=1520&q=85";
const SHEET_FIX2  = "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_092020_f96bc094-db7b-46de-9298-074a24e0a3b8.png&w=1520&q=85";

// ── CROP DATA ──
// spine: [sheet, x, y, w, h], cover: [sheet, x, y, w, h]
// Sheet sizes: covers=1744x2336, spines=2688x1152, fix=1520x2688, fix2=1520x2688
const CROPS = {
  valley:   { spine:[SHEET_SPINES,266,31,189,1089,  2688,1152], cover:[SHEET_COVERS,497,72,344,659,   1744,2336] },
  bluehour: { spine:[SHEET_SPINES,492,31,189,1089,  2688,1152], cover:[SHEET_COVERS,914,72,342,659,   1744,2336] },
  river:    { spine:[SHEET_FIX,  197,54,324,2566,   1520,2688], cover:[SHEET_COVERS,1332,72,344,659,  1744,2336] },
  summer:   { spine:[SHEET_SPINES,937,31,188,1089,  2688,1152], cover:[SHEET_COVERS,74,813,344,676,   1744,2336] },
  green:    { spine:[SHEET_SPINES,1157,31,185,1090, 2688,1152], cover:[SHEET_COVERS,497,815,344,674,  1744,2336] },
  noon:     { spine:[SHEET_SPINES,44,32,184,1088,   2688,1152], cover:[SHEET_COVERS,74,72,347,659,    1744,2336] },
  observer: { spine:[SHEET_FIX2,371,15,349,2655,    1520,2688], cover:[SHEET_COVERS,915,815,342,675,  1744,2336] },
  birds:    { spine:[SHEET_SPINES,1573,31,183,1089, 2688,1152], cover:[SHEET_COVERS,1331,815,345,675, 1744,2336] },
  storm:    { spine:[SHEET_FIX2,808,15,347,2656,    1520,2688], cover:[SHEET_COVERS,74,1571,345,681,  1744,2336] },
  tide:     { spine:[SHEET_SPINES,2012,31,188,1089, 2688,1152], cover:[SHEET_COVERS,496,1577,343,678, 1744,2336] },
  war:      { spine:[SHEET_SPINES,2236,31,189,1089, 2688,1152], cover:[SHEET_COVERS,913,1579,343,676, 1744,2336] },
  door:     { spine:[SHEET_SPINES,2462,31,188,1089, 2688,1152], cover:[SHEET_COVERS,1331,1579,344,677,1744,2336] },
};

function bgCrop(sheet, x, y, w, h, W, H) {
  const sizeW = (W/w*100).toFixed(4)+'%';
  const sizeH = (H/h*100).toFixed(4)+'%';
  const posX  = W===w ? '0%' : ((x/(W-w))*100).toFixed(4)+'%';
  const posY  = H===h ? '0%' : ((y/(H-h))*100).toFixed(4)+'%';
  return `url("${sheet}") ${posX} ${posY} / ${sizeW} ${sizeH}`;
}

// ── PRELOAD IMAGES ──
[SHEET_COVERS, SHEET_SPINES, SHEET_FIX, SHEET_FIX2].forEach(src => {
  const img = new Image(); img.src = src;
});

// ── STATE ──
let H = 0, ws = 0, d = 0, gap = 0;
let s = 17, T = 17;
let hoverIdx = -1;
let activeFilm = 5; // noon = index 5
let isOpen = false;
let isDragging = false;
let dragStartX = 0, dragT0 = 0;
let dragMoved = false;
let mx = 0, my = 0;
let cx = 0, cy = 0;
let tiltX = 0, tiltY = 0;
let onCover = false;
let liftTarget = 0;
let liftVal = 0;
let lastTime = 0;
let wheelTimer = null;
let cursorState = 'default'; // default | spine | btn | open
let shelfCY = 0;
let W = window.innerWidth;
let winH = window.innerHeight;
let prevActive = -1;
let capAnimDir = 1;
const TOTAL = 36; // 3 copies × 12
const N = 12;

// ── ELEMENTS ──
const stage    = document.getElementById('stage');
const shelf    = document.getElementById('shelf');
const caption  = document.getElementById('caption');
const capTitle = document.getElementById('cap-title');
const capSub   = document.getElementById('cap-sub');
const capYear  = document.getElementById('cap-year');
const capTitleWrap = document.getElementById('cap-title-wrap');
const capSubWrap   = document.getElementById('cap-sub-wrap');
const capYearWrap  = document.getElementById('cap-year-wrap');
const playRing = document.getElementById('play-ring');
const arrowPrev = document.getElementById('arrow-prev');
const arrowNext = document.getElementById('arrow-next');
// Modal & History elements
const researchModal = document.getElementById('research-modal');
const modalClose = document.getElementById('modal-close');
const modalSubjectTitle = document.getElementById('modal-subject-title');
const modalSubjectSub = document.getElementById('modal-subject-sub');
const modalCategory = document.getElementById('modal-category');
const modalUserDisplay = document.getElementById('modal-user-display');
const topicChipsContainer = document.getElementById('topic-chips-container');
const modalQueryInput = document.getElementById('modal-query-input');
const btnSubmitNotes = document.getElementById('btn-submit-notes');
const btnSubmitPro = document.getElementById('btn-submit-pro');
const progressOverlay = document.getElementById('research-progress-overlay');
const progressQueryDesc = document.getElementById('progress-query-desc');

const historyDrawer = document.getElementById('history-drawer');
const historyToggleBtn = document.getElementById('history-toggle-btn');
const drawerClose = document.getElementById('drawer-close');
const drawerHistoryList = document.getElementById('drawer-history-list');
const activeUserNameEl = document.getElementById('active-user-name');
const drawerUserNameEl = document.getElementById('drawer-user-name');
const userBadgeBtn = document.getElementById('user-badge-btn');
const modalSwitchUserBtn = document.getElementById('modal-switch-user-btn');
const drawerSwitchUserBtn = document.getElementById('drawer-switch-user-btn');
const historyBadgeCount = document.getElementById('history-badge-count');
const cursorEl  = document.getElementById('cursor');
const cursorRing = document.getElementById('cursor-ring');
const cursorDot  = document.getElementById('cursor-dot');
const cursorLabel = document.getElementById('cursor-label');
const eraBtns = document.querySelectorAll('.era-btn');
const tabIndicator = document.getElementById('tab-indicator');

// ── PROBE H ──
function measureH() {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;height:var(--H);width:0;';
  document.body.appendChild(probe);
  H = probe.offsetHeight;
  document.body.removeChild(probe);
  ws  = H * 142/840;
  d   = H * 474/900;
  gap = H * 0.03;
}

// ── BUILD TAPES ──
let tapeEls = [];

function buildTapes() {
  stage.innerHTML = '';
  tapeEls = [];
  for (let v = 0; v < TOTAL; v++) {
    const fi = v % N;
    const film = FILMS[fi];
    const crop = CROPS[film.id];

    const tape = document.createElement('div');
    tape.className = 'tape';
    tape.dataset.v = v;

    // Spine face
    const sp = document.createElement('div');
    sp.className = 'sp';
    sp.style.width = ws + 'px';
    sp.style.left  = (-ws/2) + 'px';
    sp.style.transform = 'translateZ(' + (d/2) + 'px)';
    const sc = crop.spine;
    sp.style.background = bgCrop(sc[0],sc[1],sc[2],sc[3],sc[4],sc[5],sc[6]);

    // Cover face
    const cv = document.createElement('div');
    cv.className = 'cv';
    cv.style.width = d + 'px';
    cv.style.left  = (-d/2) + 'px';
    cv.style.transform = `rotateY(90deg) translateZ(${ws/2}px)`;
    const cc = crop.cover;
    cv.style.background = bgCrop(cc[0],cc[1],cc[2],cc[3],cc[4],cc[5],cc[6]);

    tape.appendChild(sp);
    tape.appendChild(cv);

    // Direct click handler on spine, cover, and tape container
    const onTapeSelect = (ev) => {
      ev.stopPropagation();
      if (dragMoved) return;
      handleTapeClick(v);
    };

    sp.addEventListener('click', onTapeSelect);
    cv.addEventListener('click', onTapeSelect);
    tape.addEventListener('click', onTapeSelect);

    stage.appendChild(tape);
    tapeEls.push({ el: tape, sp, cv, v, fi });
  }
}

// ── MATH HELPERS ──
function smoothstep(x) { return x*x*(3-2*x); }
function B(r) {
  if (Math.abs(r) >= 1) return Math.sign(r)*0.5;
  return (r + Math.sin(Math.PI*r)/Math.PI)/2;
}
function mod(n, m) { return ((n % m) + m) % m; }

// ── CAPTION SWAP ──
function swapCaption(film, dir) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dur = prefersReduced ? 0 : 650;

  const lines = [
    { wrap: capTitleWrap, el: capTitle, val: film.title },
    { wrap: capSubWrap,   el: capSub,   val: film.sub + ' · ' + film.disciplineCode },
    { wrap: capYearWrap,  el: capYear,  val: film.year + '' },
  ];

  if (dur === 0) {
    lines.forEach(l => { l.el.textContent = l.val; });
    return;
  }

  lines.forEach(l => {
    const oldSpan = l.el;
    const newSpan = document.createElement('span');
    newSpan.textContent = l.val;
    newSpan.className = l.el.className;
    newSpan.id = l.el.id;
    newSpan.style.display = 'block';
    newSpan.style.transform = `translateY(${dir*105}%)`;

    // Animate old out
    oldSpan.style.transform = 'translateY(0)';
    oldSpan.animate(
      [{ transform: 'translateY(0)' }, { transform: `translateY(${-dir*105}%)` }],
      { duration: dur, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
    );

    // Animate new in
    l.wrap.appendChild(newSpan);
    newSpan.animate(
      [{ transform: `translateY(${dir*105}%)` }, { transform: 'translateY(0)' }],
      { duration: dur, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
    ).onfinish = () => {
      if (oldSpan.parentNode) oldSpan.parentNode.removeChild(oldSpan);
    };
  });
}

// ── SUBJECT DISCIPLINE TAB UPDATE ──
function filmEra(film) {
  return film.disciplineCode || 'CS & AI';
}

function updateTabs(film) {
  const era = filmEra(film);
  let activeBtn = null;
  eraBtns.forEach(btn => {
    const isActive = btn.dataset.era === era;
    btn.classList.toggle('active', isActive);
    if (isActive) activeBtn = btn;
  });
  // Move indicator
  if (activeBtn) {
    const nav = activeBtn.parentElement;
    const navRect = nav.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    tabIndicator.style.left   = (btnRect.left - navRect.left) + 'px';
    tabIndicator.style.width  = btnRect.width + 'px';
    tabIndicator.style.height = btnRect.height + 'px';
    tabIndicator.style.top    = (btnRect.top - navRect.top) + 'px';
  }
}

// ── PLAY RING POSITION ──
function updatePlayRing() {
  const shelfRect = shelf.getBoundingClientRect();
  shelfCY = shelfRect.top + shelfRect.height/2;
  const ringLeft = W/2 - 0.5*d - 6;
  const ringTop  = shelfCY + 0.36*H;
  playRing.style.left = ringLeft + 'px';
  playRing.style.top  = ringTop  + 'px';
  playRing.style.marginLeft = '-21px';
  playRing.style.marginTop  = '-21px';
}

// ── MODAL & RESEARCH CONTROLLER ──
let selectedFilmIdx = 5;
let modalOpenTime = 0;
const modalFilmSelect = document.getElementById('modal-film-select');

// Populate film selector dropdown on load
if (modalFilmSelect && typeof FILMS !== 'undefined') {
  modalFilmSelect.innerHTML = '';
  FILMS.forEach((f, idx) => {
    const opt = document.createElement('option');
    opt.value = String(idx);
    opt.textContent = `${idx + 1}. ${f.title} (${f.disciplineCode || f.discipline})`;
    modalFilmSelect.appendChild(opt);
  });

  modalFilmSelect.addEventListener('change', (e) => {
    const newIdx = parseInt(e.target.value);
    if (!isNaN(newIdx) && FILMS[newIdx]) {
      selectedFilmIdx = newIdx;
      activeFilm = newIdx;
      jumpToFilm(newIdx);
      const chosen = FILMS[newIdx];
      modalCategory.textContent = (chosen.discipline || chosen.category).toUpperCase();
      modalSubjectTitle.textContent = chosen.title;
      modalSubjectSub.textContent = `${chosen.sub} · ${chosen.pages} PAGES (${chosen.year})`;
      if (capTitle) capTitle.textContent = chosen.title;
      if (capSub) capSub.textContent = chosen.sub + ' · ' + (chosen.disciplineCode || 'CS & AI');
      if (capYear) capYear.textContent = chosen.year + '';
      updateTabs(chosen);

      // Refresh topic chips for chosen module
      topicChipsContainer.innerHTML = '';
      const knowledge = window.ariaStorage ? window.ariaStorage.getModuleKnowledge(chosen.id) : null;
      const topics = (knowledge && knowledge.quickTopics) ? knowledge.quickTopics : [
        "Core Dynamics & Theoretical Formulations",
        "Empirical Analysis & Multi-Agent Applications",
        "Convergence & Optimization Analysis",
        "Benchmarking & Ablation Studies"
      ];
      modalQueryInput.value = topics[0] || 'Core Mechanics & Applications';
      topics.forEach((t, i) => {
        const chip = document.createElement('div');
        chip.className = 'topic-chip' + (i === 0 ? ' selected' : '');
        chip.textContent = '⚡ ' + t;
        chip.addEventListener('click', () => {
          document.querySelectorAll('.topic-chip').forEach(c => c.classList.remove('selected'));
          chip.classList.add('selected');
          modalQueryInput.value = t;
        });
        topicChipsContainer.appendChild(chip);
      });
    }
  });
}

function openTopicModal(filmIdx) {
  modalOpenTime = Date.now();
  const rawIdx = filmIdx !== undefined ? filmIdx : (activeFilm !== undefined ? activeFilm : Math.round(s) % N);
  selectedFilmIdx = ((rawIdx % N) + N) % N;
  activeFilm = selectedFilmIdx;
  const film = FILMS[selectedFilmIdx];
  isOpen = true;

  if (modalFilmSelect) {
    modalFilmSelect.value = String(selectedFilmIdx);
  }

  modalCategory.textContent = (film.discipline || film.category).toUpperCase();
  modalSubjectTitle.textContent = film.title;
  modalSubjectSub.textContent = `${film.sub} · ${film.pages} PAGES (${film.year})`;
  modalUserDisplay.textContent = window.ariaStorage ? window.ariaStorage.getActiveUser() : 'DemoResearcher';

  // Populate quick topic chips
  topicChipsContainer.innerHTML = '';
  const knowledge = window.ariaStorage ? window.ariaStorage.getModuleKnowledge(film.id) : null;
  const topics = (knowledge && knowledge.quickTopics) ? knowledge.quickTopics : [
    "Core Dynamics & Theoretical Formulations",
    "Empirical Analysis & Multi-Agent Applications",
    "Convergence & Optimization Analysis",
    "Benchmarking & Ablation Studies"
  ];

  let selectedTopic = topics[0] || 'Core Mechanics & Applications';
  modalQueryInput.value = selectedTopic;

  topics.forEach((t, i) => {
    const chip = document.createElement('div');
    chip.className = 'topic-chip' + (i === 0 ? ' selected' : '');
    chip.textContent = '⚡ ' + t;
    chip.addEventListener('click', () => {
      document.querySelectorAll('.topic-chip').forEach(c => c.classList.remove('selected'));
      chip.classList.add('selected');
      modalQueryInput.value = t;
    });
    topicChipsContainer.appendChild(chip);
  });

  researchModal.classList.add('active');
}

function closeTopicModal() {
  isOpen = false;
  researchModal.classList.remove('active');
}

modalClose.addEventListener('click', (e) => {
  e.stopPropagation();
  closeTopicModal();
});

researchModal.addEventListener('click', (e) => {
  // Prevent immediate ghost click closing right after opening
  if (Date.now() - modalOpenTime < 350) return;
  if (e.target === researchModal) closeTopicModal();
});

// ── SECURITY & HTML ESCAPING ──
function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&(?!(?:amp|lt|gt|quot|#39|#039|#x27);)/gi, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ── RESEARCH SYNTHESIS PROGRESS & GENERATION ──
async function triggerResearchGeneration(mode, customQueryOverride) {
  const customTopic = typeof customQueryOverride === 'string' ? customQueryOverride.trim() : '';
  const film = customTopic
    ? {
        id: 'custom-topic',
        title: customTopic,
        discipline: 'Open Web Research',
        category: 'General Research',
        sub: 'LIVE WEB & AI RESEARCH',
        year: new Date().getFullYear(),
        pages: 100
      }
    : FILMS[selectedFilmIdx];
  const query = customTopic || modalQueryInput.value.trim() || 'Core Theoretical & Applied Dynamics';

  closeTopicModal();
  progressOverlay.classList.add('active');
  progressQueryDesc.textContent = `Investigating "${query}" for ${film.title}...`;

  const step1 = document.getElementById('pstep-1');
  const step2 = document.getElementById('pstep-2');
  const step3 = document.getElementById('pstep-3');
  const step4 = document.getElementById('pstep-4');
  const steps = [step1, step2, step3, step4];

  steps.forEach(s => {
    if (s) {
      s.classList.remove('done');
      const icon = s.querySelector('.step-icon');
      if (icon) icon.textContent = '⋯';
    }
  });

  try {
    // Real-time streaming research synthesis via backend SSE (arXiv + Claude)
    const record = await window.ariaStorage.streamResearchSynthesis(film, query, mode, (stepNum, statusMsg) => {
      progressQueryDesc.textContent = statusMsg;
      steps.forEach((s, idx) => {
        if (!s) return;
        const icon = s.querySelector('.step-icon');
        if (idx + 1 < stepNum) {
          s.classList.add('done');
          if (icon) icon.textContent = '✓';
        } else if (idx + 1 === stepNum) {
          s.classList.add('done');
          if (icon) icon.textContent = '⏳';
        }
      });
    });

    // Mark all steps complete
    steps.forEach(s => {
      if (s) {
        s.classList.add('done');
        const icon = s.querySelector('.step-icon');
        if (icon) icon.textContent = '✓';
      }
    });

    await refreshHistoryBadge();

    setTimeout(() => {
      window.location.href = `research-output.html?id=${encodeURIComponent(record.id)}&mode=${mode}`;
    }, 400);
  } catch (err) {
    console.error('Synthesis error:', err);
    progressQueryDesc.textContent = 'Error during synthesis. Retrying with grounded generator...';
    try {
      const fallbackRecord = window.ariaStorage.generateResearchNotes(film, query, mode);
      await window.ariaStorage.saveResearch(fallbackRecord);
      await refreshHistoryBadge();
      setTimeout(() => {
        window.location.href = `research-output.html?id=${encodeURIComponent(fallbackRecord.id)}&mode=${mode}`;
      }, 400);
    } catch (fallbackErr) {
      console.error('Fallback synthesis failed:', fallbackErr);
      progressOverlay.classList.remove('active');
      alert('Unable to synthesize research notes: ' + (fallbackErr.message || 'Unknown error'));
    }
  }
}

btnSubmitNotes.addEventListener('click', () => triggerResearchGeneration('notes'));
btnSubmitPro.addEventListener('click', () => triggerResearchGeneration('pro'));

const directTopicInput = document.getElementById('direct-topic-input');
const btnDirectNotes = document.getElementById('btn-direct-notes');
const btnDirectPro = document.getElementById('btn-direct-pro');

function runDirectTopic(mode) {
  if (!directTopicInput) return;
  const topic = directTopicInput.value.trim();
  if (!topic) {
    directTopicInput.focus();
    return;
  }
  triggerResearchGeneration(mode, topic);
}

if (btnDirectNotes) btnDirectNotes.addEventListener('click', () => runDirectTopic('notes'));
if (btnDirectPro) btnDirectPro.addEventListener('click', () => runDirectTopic('pro'));
if (directTopicInput) {
  directTopicInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      runDirectTopic('notes');
    }
  });
}

// ── ACCOUNT & PROFILE MODAL CONTROLLER ──
const accountModal = document.getElementById('account-modal');
const accountModalClose = document.getElementById('account-modal-close');
const accountCardsList = document.getElementById('account-cards-list');
const newAccountInput = document.getElementById('new-account-name');
const btnAddAccount = document.getElementById('btn-add-account');
const historyBackdrop = document.getElementById('history-backdrop');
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
    const safeUser = escapeHTML(u);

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
  if (modalUserDisplay) modalUserDisplay.textContent = user;
  if (drawerUserNameEl) drawerUserNameEl.textContent = user;
}

if (userBadgeBtn) userBadgeBtn.addEventListener('click', openAccountModal);
if (modalSwitchUserBtn) modalSwitchUserBtn.addEventListener('click', openAccountModal);
if (drawerSwitchUserBtn) drawerSwitchUserBtn.addEventListener('click', openAccountModal);
if (accountModalClose) accountModalClose.addEventListener('click', closeAccountModal);
if (accountModal) {
  accountModal.addEventListener('click', (e) => {
    if (e.target === accountModal) closeAccountModal();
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
    if (authStatusText) authStatusText.innerHTML = `Signed in as <strong>${escapeHTML(auth.user.username)}</strong> (Verified Session)`;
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
    if (!user || !pass || pass.length < 12) {
      if (authMsg) { authMsg.style.color = '#DC2626'; authMsg.textContent = 'Username and password (min 12 chars) required.'; }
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
        <div style="font-weight:600;font-size:12px;color:var(--ink);">${escapeHTML(p.name)}</div>
        <div style="font-size:11px;color:var(--muted);">${escapeHTML(p.description || 'Active research workspace')}</div>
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
    if (e.key === 'Enter') {
      btnAddAccount.click();
    }
  });
}

// ── HISTORY DRAWER & MODAL CONTROLLER ──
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
        <p>No research sessions found ${currentHistFilter === 'all' ? 'across any account' : `for <strong>${escapeHTML(activeUser)}</strong>`}${histSearchTerm ? ` matching "${escapeHTML(histSearchTerm)}"` : ''}.</p>
        <p style="margin-top:10px;font-size:11px;color:var(--cobalt);">Select any book on the shelf to synthesize notes!</p>
      </div>`;
    return;
  }

  history.forEach(item => {
    const card = document.createElement('div');
    card.className = 'history-item-card';

    const safeDiscipline = escapeHTML(item.discipline || item.category || 'Research');
    const safeUser = escapeHTML(item.user || 'Researcher');
    const safeTitle = escapeHTML(item.filmTitle || 'Academic Module');
    const safeQuery = escapeHTML(item.query || '');
    const safeDate = escapeHTML(item.dateFormatted || '');
    const safePages = escapeHTML(item.pages || 100);
    const safeYear = escapeHTML(item.year || 2024);
    const safeId = escapeHTML(item.id || '');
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
        refreshHistoryDrawer();
        refreshHistoryBadge();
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
        refreshHistoryDrawer();
        refreshHistoryBadge();
      }
    }
  });
}
if (historyBackdrop) historyBackdrop.addEventListener('click', closeHistoryDrawer);

// ── SETTINGS MODAL CONTROLLER ──
const settingsModal = document.getElementById('settings-modal');
const settingsToggleBtn = document.getElementById('settings-toggle-btn');
const settingsModalClose = document.getElementById('settings-modal-close');
const settingsApiKeyInput = document.getElementById('settings-api-key-input');
const settingsBtnSaveKey = document.getElementById('settings-btn-save-key');
const settingsBtnClearKey = document.getElementById('settings-btn-clear-key');
const settingsServerStatus = document.getElementById('settings-server-status');
const settingsServerDetails = document.getElementById('settings-server-details');
const settingsBtnTestConn = document.getElementById('settings-btn-test-conn');
const settingsArxivToggle = document.getElementById('settings-arxiv-toggle');

function openSettingsModal() {
  if (settingsApiKeyInput && window.ariaStorage) {
    settingsApiKeyInput.value = window.ariaStorage.getApiKey() || '';
  }
  if (settingsArxivToggle) {
    settingsArxivToggle.checked = localStorage.getItem('aria_arxiv_enabled') !== 'false';
  }
  checkSettingsBackend();
  if (settingsModal) settingsModal.classList.add('active');
}

function closeSettingsModal() {
  if (settingsModal) settingsModal.classList.remove('active');
}

async function checkSettingsBackend() {
  if (!settingsServerStatus) return;
  settingsServerStatus.textContent = 'Pinging...';
  settingsServerStatus.style.color = '#E8872A';
  try {
    const res = await fetch('/api/status');
    if (res.ok) {
      const data = await res.json();
      settingsServerStatus.textContent = `Online (${data.engine || 'Active'})`;
      settingsServerStatus.style.color = '#10B981';
      if (settingsServerDetails) {
        settingsServerDetails.textContent = `Model: ${data.model} · Real arXiv: ${data.arxivEnabled ? 'Enabled' : 'Disabled'} · Profiles: ${data.usersCount || 1}`;
      }
    } else {
      throw new Error('Status ' + res.status);
    }
  } catch (e) {
    settingsServerStatus.textContent = 'Local Standalone Mode';
    settingsServerStatus.style.color = '#6D6A63';
    if (settingsServerDetails) {
      settingsServerDetails.textContent = 'Client storage active. Connect Node.js or Python backend for live streaming arXiv citations & Claude API.';
    }
  }
}

if (settingsToggleBtn) settingsToggleBtn.addEventListener('click', openSettingsModal);
if (settingsModalClose) settingsModalClose.addEventListener('click', closeSettingsModal);
if (settingsModal) {
  settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) closeSettingsModal();
  });
}

if (settingsBtnSaveKey) {
  settingsBtnSaveKey.addEventListener('click', () => {
    const key = settingsApiKeyInput ? settingsApiKeyInput.value.trim() : '';
    if (window.ariaStorage) {
      window.ariaStorage.setApiKey(key);
      alert(key ? 'Anthropic API Key saved securely in browser session!' : 'API Key cleared.');
    }
  });
}

if (settingsBtnClearKey) {
  settingsBtnClearKey.addEventListener('click', () => {
    if (settingsApiKeyInput) settingsApiKeyInput.value = '';
    if (window.ariaStorage) {
      window.ariaStorage.setApiKey('');
      alert('Anthropic API Key cleared.');
    }
  });
}

if (settingsBtnTestConn) {
  settingsBtnTestConn.addEventListener('click', checkSettingsBackend);
}

if (settingsArxivToggle) {
  settingsArxivToggle.addEventListener('change', (e) => {
    localStorage.setItem('aria_arxiv_enabled', e.target.checked ? 'true' : 'false');
  });
}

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

// ── TAPE CLICK & SELECTION HANDLER ──
let lastTapeClickTime = 0;
function handleTapeClick(v) {
  const now = Date.now();
  if (now - lastTapeClickTime < 250) return;
  lastTapeClickTime = now;
  if (isOpen) return;
  const filmIdx = ((v % N) + N) % N;
  const r = computeRelIndex(v, s);
  
  jumpToFilm(filmIdx);
  activeFilm = filmIdx;
  selectedFilmIdx = filmIdx;

  const chosen = FILMS[filmIdx];
  if (capTitle) capTitle.textContent = chosen.title;
  if (capSub) capSub.textContent = chosen.sub + ' · ' + (chosen.disciplineCode || 'CS & AI');
  if (capYear) capYear.textContent = chosen.year + '';
  updateTabs(chosen);

  if (Math.abs(r) < 0.45) {
    // Clicked the active centered book -> Open Research Topic Modal directly!
    openTopicModal(filmIdx);
  }
}

// ── ERA TAB NAVIGATION ──
eraBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const era = btn.dataset.era;
    if (era === 'ALL') {
      // Jump to module 0 (valley) by shortest path
      jumpToFilm(0);
      activeFilm = 0;
      selectedFilmIdx = 0;
      return;
    }
    // Find nearest film in era
    const eraFilms = FILMS.map((f,i) => ({f,i})).filter(({f}) => filmEra(f) === era);
    if (!eraFilms.length) return;
    // Find closest by shortest path from current s
    let best = null, bestDist = Infinity, bestFilmIdx = 0;
    eraFilms.forEach(({f,i}) => {
      // Try each of 3 copies
      for (let copy = 0; copy < 3; copy++) {
        const v = i + copy * N;
        const dist = Math.abs(v - s);
        if (dist < bestDist) { bestDist = dist; best = v; bestFilmIdx = i; }
      }
    });
    if (best !== null) {
      T = Math.round(best);
      activeFilm = bestFilmIdx;
      selectedFilmIdx = bestFilmIdx;
    }
  });
});

function jumpToFilm(filmIdx) {
  let best = null, bestDist = Infinity;
  for (let copy = 0; copy < 3; copy++) {
    const v = filmIdx + copy * N;
    const dist = Math.abs(v - s);
    if (dist < bestDist) { bestDist = dist; best = v; }
  }
  if (best !== null) {
    T = Math.round(best);
    activeFilm = filmIdx;
    selectedFilmIdx = filmIdx;
  }
}

// ── WHEEL ──
shelf.addEventListener('wheel', e => {
  if (isOpen) return;
  e.preventDefault();
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  T += delta / (ws + gap) * 0.5;
  if (wheelTimer) clearTimeout(wheelTimer);
  wheelTimer = setTimeout(() => { T = Math.round(T); wheelTimer = null; }, 160);
}, { passive: false });

// ── DRAG & CLICK ON SHELF ──
let downX = 0, downY = 0, downTime = 0;
let downTapeIndex = -1;

shelf.addEventListener('pointerdown', e => {
  if (isOpen) return;
  if (e.target.closest('#play-ring') || e.target.closest('button')) return;

  isDragging = false;
  dragMoved = false;
  downX = e.clientX;
  downY = e.clientY;
  downTime = Date.now();
  dragStartX = e.clientX;
  dragT0 = T;

  const tape = e.target.closest('.tape');
  downTapeIndex = tape ? parseInt(tape.dataset.v) : -1;
});

shelf.addEventListener('pointermove', e => {
  if (e.buttons === 0) {
    if (isDragging) {
      isDragging = false;
      T = Math.round(T);
    }
    return;
  }
  const dx = e.clientX - dragStartX;
  const dy = e.clientY - downY;
  const dist = Math.hypot(dx, dy);

  if (!dragMoved && dist > 14) {
    isDragging = true;
    dragMoved = true;
    try { shelf.setPointerCapture(e.pointerId); } catch(err) {}
  }
  if (isDragging) {
    T = dragT0 - dx / (ws + gap);
  }
});

shelf.addEventListener('pointerup', e => {
  try {
    if (shelf.hasPointerCapture(e.pointerId)) {
      shelf.releasePointerCapture(e.pointerId);
    }
  } catch (err) {}

  if (isDragging) {
    T = Math.round(T);
    isDragging = false;
    setTimeout(() => { dragMoved = false; }, 60);
    return;
  }

  // Check if click was performed (generous tolerance to prevent click dropping)
  const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
  const elapsed = Date.now() - downTime;
  if (dist < 14 && elapsed < 900) {
    let clickedTape = e.target.closest('.tape');
    let v = clickedTape ? parseInt(clickedTape.dataset.v) : downTapeIndex;

    if (v === -1 || isNaN(v)) {
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('.tape');
      if (el) v = parseInt(el.dataset.v);
    }

    if (v === -1 || isNaN(v)) {
      const midX = window.innerWidth / 2;
      if (Math.abs(e.clientX - midX) < d * 0.7 && Math.abs(e.clientY - shelfCY) < H * 0.65) {
        openTopicModal(activeFilm !== undefined ? activeFilm : Math.round(s) % N);
        return;
      }
    }

    if (v >= 0) {
      handleTapeClick(v);
    }
  }
});

function computeRelIndex(v, s) {
  let r = v - s;
  r = ((r % TOTAL) + TOTAL) % TOTAL;
  if (r > TOTAL/2) r -= TOTAL;
  return r;
}

// ── KEYBOARD ──
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft')  { if (!isOpen) T = Math.round(T) - 1; }
  if (e.key === 'ArrowRight') { if (!isOpen) T = Math.round(T) + 1; }
  if (e.key === 'Enter')      { if (!isOpen) openTopicModal(Math.round(s) % N); }
  if (e.key === 'Escape')     {
    if (researchModal.classList.contains('active')) closeTopicModal();
    if (historyDrawer.classList.contains('open')) closeHistoryDrawer();
    const catM = document.getElementById('catalog-modal');
    if (catM && catM.classList.contains('active')) catM.classList.remove('active');
  }
});

// ── ARROWS & SHORTCUTS ──
arrowPrev.addEventListener('click', () => { T = Math.round(T) - 1; });
arrowNext.addEventListener('click', () => { T = Math.round(T) + 1; });
playRing.addEventListener('click',  (e) => {
  e.stopPropagation();
  if (!isOpen) openTopicModal(((Math.round(s) % N) + N) % N);
});

if (caption) {
  caption.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!isOpen) openTopicModal(((Math.round(s) % N) + N) % N);
  });
}

// ── PROMINENT ACTIVE MODULE RESEARCH BUTTON ──
const btnOpenActiveModule = document.getElementById('btn-open-active-module');
if (btnOpenActiveModule) {
  btnOpenActiveModule.addEventListener('click', (e) => {
    e.stopPropagation();
    const idx = activeFilm !== undefined ? activeFilm : ((Math.round(s) % N) + N) % N;
    openTopicModal(idx);
  });
}

// ── ALL BOOKS CATALOG BROWSER MODAL & DIRECT SELECTION ──
const catalogModal = document.getElementById('catalog-modal');
const catalogGrid = document.getElementById('catalog-grid');
const btnBrowseCatalog = document.getElementById('btn-browse-catalog');
const catalogModalClose = document.getElementById('catalog-modal-close');

function renderCatalog() {
  if (!catalogGrid) return;
  catalogGrid.innerHTML = '';
  FILMS.forEach((film, idx) => {
    const card = document.createElement('div');
    card.className = 'catalog-card' + (idx === activeFilm ? ' active' : '');
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.style.cssText = 'padding:14px; border-radius:10px; border:1.5px solid var(--border); background:var(--card-bg, #fff); cursor:pointer; display:flex; flex-direction:column; gap:6px; transition:all 0.15s ease;';
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span style="font-size:10px; font-weight:700; letter-spacing:0.06em; text-transform:uppercase; color:var(--cobalt); background:rgba(31,63,176,0.08); padding:2px 7px; border-radius:4px;">
          ${escapeHTML(film.disciplineCode || 'MOD ' + (idx + 1))}
        </span>
        <span style="font-size:11px; opacity:0.6; font-family:monospace;">#${String(idx + 1).padStart(2, '0')}</span>
      </div>
      <div style="font-size:14px; font-weight:700; color:var(--ink); line-height:1.25;">
        ${escapeHTML(film.title)}
      </div>
      <div style="font-size:12px; color:var(--ink-light); line-height:1.35; flex:1;">
        ${escapeHTML(film.sub)}
      </div>
      <div style="font-size:11px; color:var(--cobalt); font-weight:600; display:flex; align-items:center; gap:4px; margin-top:4px;">
        <span>Select &amp; Research</span> <span style="font-size:13px;">→</span>
      </div>
    `;
    const selectModule = () => {
      catalogModal.classList.remove('active');
      jumpToFilm(idx);
      activeFilm = idx;
      selectedFilmIdx = idx;
      if (capTitle) capTitle.textContent = film.title;
      if (capSub) capSub.textContent = film.sub + ' · ' + (film.disciplineCode || 'CS & AI');
      if (capYear) capYear.textContent = film.year + '';
      updateTabs(film);
      openTopicModal(idx);
    };
    card.addEventListener('click', selectModule);
    card.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        selectModule();
      }
    });
    catalogGrid.appendChild(card);
  });
}

if (btnBrowseCatalog && catalogModal) {
  btnBrowseCatalog.addEventListener('click', (e) => {
    e.stopPropagation();
    renderCatalog();
    catalogModal.classList.add('active');
  });
}

if (catalogModalClose && catalogModal) {
  catalogModalClose.addEventListener('click', (e) => {
    e.stopPropagation();
    catalogModal.classList.remove('active');
  });
}

if (catalogModal) {
  catalogModal.addEventListener('click', (e) => {
    if (e.target === catalogModal) {
      catalogModal.classList.remove('active');
    }
  });
}

// ── POINTER TRACKING ──
document.addEventListener('pointermove', e => {
  mx = e.clientX;
  my = e.clientY;
});

// ── CURSOR STATE MANAGEMENT ──
document.addEventListener('mouseover', e => {
  const target = e.target;
  if (target.closest('.sp')) { cursorState = 'spine'; return; }
  if (target.closest('.cv') && !isOpen) { cursorState = 'open'; return; }
  if (target.closest('button') || target.closest('a') || target.closest('.era-btn')) { cursorState = 'btn'; return; }
  cursorState = 'default';
});

document.addEventListener('mouseout', e => {
  if (!e.relatedTarget) cursorState = 'default';
});

function applyCursorState() {
  const ring = cursorRing;
  const dot  = cursorDot;
  const lbl  = cursorLabel;

  ring.style.borderColor = '';
  ring.style.background  = '';
  dot.style.transform    = '';
  dot.style.background   = '';
  lbl.style.transform    = 'scale(0)';
  cursorEl.style.transform = `translate(${cx}px, ${cy}px)`;

  switch(cursorState) {
    case 'default':
      cursorEl.style.transform = `translate(${cx - 29}px, ${cy - 29}px) scale(1)`;
      break;
    case 'spine':
      cursorEl.style.transform = `translate(${cx - 29}px, ${cy - 29}px) scale(.72)`;
      break;
    case 'btn':
      cursorEl.style.transform = `translate(${cx - 29}px, ${cy - 29}px) scale(.55)`;
      break;
    case 'open':
      ring.style.borderColor = 'var(--cobalt)';
      ring.style.background  = 'var(--cobalt)';
      lbl.style.transform    = 'scale(1)';
      dot.style.transform    = 'scale(0)';
      cursorEl.style.transform = `translate(${cx - 29}px, ${cy - 29}px) scale(1.75)`;
      break;
  }
}

// ── MAIN LOOP ──
function loop(now) {
  if (!lastTime) lastTime = now;
  const dt = Math.min((now - lastTime) / 1000, 0.1);
  lastTime = now;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const k = prefersReduced ? 1 : (isDragging ? 18 : 5.2);

  // Spring
  s += (T - s) * (1 - Math.exp(-k * dt));
  if (Math.abs(T - s) < 1e-4) s = T;

  // Normalise
  if (s > 17 + 48) { s -= 36; T -= 36; }
  if (s < 17 - 48) { s += 36; T += 36; }

  // Active film
  const newActive = ((Math.round(s) % N) + N) % N;
  if (newActive !== activeFilm || prevActive === -1) {
    if (prevActive !== -1) {
      capAnimDir = Math.sign(T - s) || 1;
      swapCaption(FILMS[newActive], capAnimDir);
    } else {
      capTitle.textContent = FILMS[newActive].title;
      capSub.textContent = FILMS[newActive].sub + ' · ' + FILMS[newActive].disciplineCode;
      capYear.textContent = FILMS[newActive].year + '';
    }
    updateTabs(FILMS[newActive]);
    activeFilm = newActive;
    prevActive = newActive;
  }

  // Smooth cursor
  const cxEase = 1 - Math.exp(-16 * dt);
  cx += (mx - 29 - cx) * cxEase;
  cy += (my - 29 - cy) * cxEase;

  // Shelf center Y
  const shelfRect = shelf.getBoundingClientRect();
  shelfCY = shelfRect.top + shelfRect.height / 2;
  W = window.innerWidth;
  winH = window.innerHeight;

  // On-cover detection
  const nearCoverX = Math.abs(mx - W/2) < 0.55*d;
  const nearCoverY = Math.abs(my - shelfCY) < 0.55*H;
  const nearActive = Math.abs(T - s) < 0.3;
  onCover = nearCoverX && nearCoverY && !isOpen && nearActive;

  // Tilt
  const tiltEase = 1 - Math.exp(-7 * dt);
  if (onCover) {
    tiltY += ((mx - W/2)/(0.55*d)*9 - tiltY) * tiltEase;
    tiltX += (-(my - shelfCY)/(H/2)*6 - tiltX) * tiltEase;
  } else {
    tiltY += ((mx - W/2)/W*5 - tiltY) * tiltEase;
    tiltX += (0 - tiltX) * tiltEase;
  }

  // Hover lift
  liftTarget = hoverIdx >= 0 && hoverIdx !== Math.round(s) % N ? 1 : 0;
  liftVal += (liftTarget - liftVal) * (1 - Math.exp(-12 * dt));

  // Update tapes
  tapeEls.forEach(t => {
    let r = computeRelIndex(t.v, s);
    const o_raw = smoothstep(Math.max(0, 1 - Math.abs(r)));
    const o = o_raw;
    const x = r*(ws+gap) + (d-ws+1.6*gap)*B(r);
    const tz = o * 0.2 * H;
    const rz = -4.5 * o;
    const rx = tiltX * o;
    const ry = -90*o + tiltY*o;

    // lift for hover
    const isHovered = hoverIdx === t.fi;
    const isActiveFilm = t.fi === activeFilm;
    const lift = isHovered && !isActiveFilm ? liftVal : 0;
    const ty = -o*0.025*H - lift*0.045*H;

    t.el.style.transform = `translate3d(${x}px, ${ty}px, ${tz}px) rotateZ(${rz}deg) rotateX(${rx}deg) rotateY(${ry}deg)`;
    t.el.style.zIndex = Math.round(100 - Math.abs(r)*4);

    const spShade = o * 0.55;
    const cvShade = (1 - o) * 0.5;
    t.sp.style.setProperty('--shade', spShade);
    t.cv.style.setProperty('--shade', cvShade);
  });

  // Play ring scale
  const ringScale = smoothstep(Math.max(0, 1 - Math.abs(T - s) * 3));
  playRing.style.transform = `scale(${isOpen ? 0 : ringScale})`;
  updatePlayRing();

  // Cursor
  applyCursorState();

  requestAnimationFrame(loop);
}

// ── HOVER ──
shelf.addEventListener('mouseover', e => {
  const tape = e.target.closest('.tape');
  if (tape) hoverIdx = parseInt(tape.dataset.v) % N;
  else hoverIdx = -1;
});
shelf.addEventListener('mouseout', e => {
  if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('#shelf')) {
    hoverIdx = -1;
  }
});

// ── RESIZE ──
function onResize() {
  measureH();
  buildTapes();
  updatePlayRing();
  W = window.innerWidth;
  winH = window.innerHeight;
}
window.addEventListener('resize', onResize);

// ── INIT ──
measureH();
buildTapes();

// Initial caption
capTitle.textContent = FILMS[5].title; // noon
capSub.textContent   = FILMS[5].sub + ' · ' + FILMS[5].disciplineCode;
capYear.textContent  = FILMS[5].year + '';
updateTabs(FILMS[5]);
updatePlayRing();

// Initialize user and history
if (window.ariaStorage) {
  const user = window.ariaStorage.getActiveUser();
  if (activeUserNameEl) activeUserNameEl.textContent = user;
  if (modalUserDisplay) modalUserDisplay.textContent = user;
  if (drawerUserNameEl) drawerUserNameEl.textContent = user;
  refreshHistoryBadge();
  window.ariaStorage.checkBackend().then(() => {
    refreshHistoryBadge();
  });
}

requestAnimationFrame(loop);
