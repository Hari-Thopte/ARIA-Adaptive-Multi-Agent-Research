// ── AI SYNTHESIS ENGINE (GROQ, DEEPSEEK & CLAUDE) ──
const https = require('https');
const { ANTHROPIC_MODEL, GROQ_MODEL, DEEPSEEK_MODEL, AI_MAX_TOKENS, AI_HTTP_TIMEOUT_MS } = require('./config');
const { searchArxivPapers, calculateSourceQuality } = require('./arxiv');
const { generateResearchGaps, generateKnowledgeGraph } = require('./gaps');
const { getDomainTemplate } = require('./templates');

function callClaudeAPI(apiKey, prompt, systemInstruction) {
  return new Promise((resolve, reject) => {
    const key = apiKey || process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY;
    if (!key) return reject(new Error('No Anthropic API Key configured'));

    const payload = JSON.stringify({
      model: ANTHROPIC_MODEL,
      max_tokens: AI_MAX_TOKENS,
      system: systemInstruction || "You are ARIA, an elite Adaptive Research Intelligence Agent. Return only valid JSON.",
      messages: [{ role: 'user', content: prompt }]
    });

    const options = {
      hostname: 'api.anthropic.com',
      port: 443,
      path: '/v1/messages',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'Content-Length': Buffer.byteLength(payload)
      },
      timeout: AI_HTTP_TIMEOUT_MS
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const resp = JSON.parse(data);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            const text = resp.content?.[0]?.text || '';
            resolve(text);
          } else {
            reject(new Error(resp.error?.message || `Anthropic API error (${res.statusCode})`));
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('timeout', () => { req.destroy(); reject(new Error('Anthropic API timeout')); });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function callGroqAPI(apiKey, prompt, systemInstruction) {
  return new Promise((resolve, reject) => {
    const key = apiKey || process.env.GROQ_API_KEY;
    if (!key) return reject(new Error('No Groq API Key configured'));

    const payload = JSON.stringify({
      model: GROQ_MODEL,
      max_tokens: AI_MAX_TOKENS,
      temperature: 0.3,
      messages: [
        { role: 'system', content: systemInstruction || 'You are ARIA, an elite Adaptive Research Intelligence Agent. Return only valid JSON.' },
        { role: 'user', content: prompt }
      ]
    });

    const options = {
      hostname: 'api.groq.com',
      port: 443,
      path: '/openai/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
        'User-Agent': 'ARIA-Research-Agent/2.0',
        'Content-Length': Buffer.byteLength(payload)
      },
      timeout: AI_HTTP_TIMEOUT_MS
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const resp = JSON.parse(data);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            const text = resp.choices?.[0]?.message?.content || '';
            resolve(text);
          } else {
            reject(new Error(resp.error?.message || `Groq API error (${res.statusCode})`));
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('timeout', () => { req.destroy(); reject(new Error('Groq API timeout')); });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function callDeepSeekAPI(apiKey, prompt, systemInstruction) {
  return new Promise((resolve, reject) => {
    const key = apiKey || process.env.DEEPSEEK_API_KEY;
    if (!key) return reject(new Error('No DeepSeek API Key configured'));

    const payload = JSON.stringify({
      model: DEEPSEEK_MODEL,
      max_tokens: AI_MAX_TOKENS,
      temperature: 0.3,
      messages: [
        { role: 'system', content: systemInstruction || 'You are ARIA, an elite Adaptive Research Intelligence Agent. Return only valid JSON.' },
        { role: 'user', content: prompt }
      ]
    });

    const options = {
      hostname: 'api.deepseek.com',
      port: 443,
      path: '/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${key}`,
        'User-Agent': 'ARIA-Research-Agent/2.0',
        'Content-Length': Buffer.byteLength(payload)
      },
      timeout: AI_HTTP_TIMEOUT_MS
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const resp = JSON.parse(data);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            const text = resp.choices?.[0]?.message?.content || '';
            resolve(text);
          } else {
            reject(new Error(resp.error?.message || `DeepSeek API error (${res.statusCode})`));
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('timeout', () => { req.destroy(); reject(new Error('DeepSeek API timeout')); });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function resolveAICandidates(apiKey) {
  const candidates = [];
  const clean = typeof apiKey === 'string' ? apiKey.trim() : '';
  if (clean) {
    if (clean.startsWith('gsk_')) {
      candidates.push({ provider: 'Groq', model: GROQ_MODEL, key: clean });
    } else if (clean.startsWith('sk-ant-')) {
      candidates.push({ provider: 'Anthropic', model: ANTHROPIC_MODEL, key: clean });
    } else if (clean.startsWith('sk-')) {
      candidates.push({ provider: 'DeepSeek', model: DEEPSEEK_MODEL, key: clean });
    } else {
      candidates.push({ provider: 'Anthropic', model: ANTHROPIC_MODEL, key: clean });
    }
  }
  if (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim()) {
    candidates.push({ provider: 'Groq', model: GROQ_MODEL, key: process.env.GROQ_API_KEY.trim() });
  }
  if (process.env.DEEPSEEK_API_KEY && process.env.DEEPSEEK_API_KEY.trim()) {
    candidates.push({ provider: 'DeepSeek', model: DEEPSEEK_MODEL, key: process.env.DEEPSEEK_API_KEY.trim() });
  }
  const anthropicEnv = (process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY || '').trim();
  if (anthropicEnv) {
    candidates.push({ provider: 'Anthropic', model: ANTHROPIC_MODEL, key: anthropicEnv });
  }
  return candidates;
}

function resolveAIConfig(apiKey) {
  return resolveAICandidates(apiKey)[0] || null;
}

async function callAI(apiKey, prompt, systemInstruction) {
  const candidates = resolveAICandidates(apiKey);
  if (candidates.length === 0) {
    throw new Error('No AI API Key configured (set GROQ_API_KEY, DEEPSEEK_API_KEY, or ANTHROPIC_API_KEY in .env)');
  }
  let lastErr = null;
  for (const cfg of candidates) {
    try {
      let text = '';
      if (cfg.provider === 'Groq') {
        text = await callGroqAPI(cfg.key, prompt, systemInstruction);
      } else if (cfg.provider === 'DeepSeek') {
        text = await callDeepSeekAPI(cfg.key, prompt, systemInstruction);
      } else {
        text = await callClaudeAPI(cfg.key, prompt, systemInstruction);
      }
      return { text, provider: cfg.provider, model: cfg.model };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('All configured AI providers failed');
}


async function synthesizeResearch(film, query, mode, apiKey, onProgress) {
  const discipline = film.discipline || film.category || 'Computer Science / AI / Data';
  const domainTpl = getDomainTemplate(film.disciplineCode, discipline, query, film.title);

  if (onProgress) onProgress(1, `Searching arXiv academic repositories for "${query}"...`);
  const searchResult = await searchArxivPapers(query, 6, discipline);
  const papers = searchResult.papers || [];
  const noSourcesFound = Boolean(searchResult.noSourcesFound || searchResult.fallbackUsed || papers.length === 0);
  const sourceQuality = searchResult.sourceQuality || calculateSourceQuality(papers, noSourcesFound);
  const researchGaps = generateResearchGaps(query, discipline, papers);

  if (noSourcesFound) {
    if (onProgress) onProgress(2, `No verified sources found (arXiv unavailable or returned 0 results).`);
  } else {
    if (onProgress) onProgress(2, `Retrieved ${papers.length} verified arXiv papers (${searchResult.duplicateCount || 0} duplicates pruned). Formulating analytical foundations...`);
  }

  const activeKey = apiKey || process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY;

  if (activeKey) {
    try {
      if (onProgress) onProgress(3, `Connecting to ${ANTHROPIC_MODEL} neural model for deep synthesis...`);

      const papersContext = papers.length > 0
        ? papers.map((p, idx) => `[${idx + 1}] "${p.title}" by ${p.authors} (${p.year})\nAbstract: ${p.abstract}`).join('\n\n')
        : 'No external arXiv papers were retrieved for this query. Do NOT invent or fabricate citations.';

      const systemPrompt = `You are ARIA (Adaptive Research Intelligence Agent), an expert research tutor.
Synthesize deep, rigorous, and authentic research notes for the topic "${query}" within "${film.title}" (${discipline}).
Ground your synthesis in the provided real academic literature if available; if none is provided, do not invent citations. Do not use generic boilerplate.
Output strictly valid JSON matching this exact schema:
{
  "overviewP1": "Deep contextual paragraph on theoretical significance for ${query}",
  "overviewP2": "Technical analysis of mechanics, constraints, and operational bounds for ${query}",
  "keyConcept": "Precise mathematical/conceptual formulation of ${query}",
  "tags": ["tag1", "tag2", "tag3", "tag4"],
  "diagram": {
  "sectionTitle": "short title","sectionDesc": "1 sentence","note": "Draw the real structure or process of THIS topic: 3-8 nodes in order, concrete names. Use null for diagram.nodes if a diagram adds nothing. Fill formulaMathHtml only with an established equation of this topic (HTML sub/sup, no LaTeX); otherwise empty string. Never invent one.",
  "nodes": [{"label": "component or step","detail": "few words","edge": "label of arrow to next node"}],
  "formulaTitle": "","formulaMathHtml": ""
  },
  "concepts": [
    {"term": "Term 1", "def": "Detailed technical definition"},
    {"term": "Term 2", "def": "Detailed technical definition"},
    {"term": "Term 3", "def": "Detailed technical definition"},
    {"term": "Term 4", "def": "Detailed technical definition"}
  ],
  "pathway": [
    {"step": 1, "title": "Milestone description", "tag": "Prerequisite", "week": "Stage 1"},
    {"step": 2, "title": "Milestone description", "tag": "Week 1", "week": "Stage 2"},
    {"step": 3, "title": "Milestone description", "tag": "Week 2", "week": "Stage 3"},
    {"step": 4, "title": "Milestone description", "tag": "Week 3", "week": "Stage 4"},
    {"step": 5, "title": "Milestone description", "tag": "Week 4", "week": "Stage 5"}
  ],
  "assessment": [
    "Rigorous self-assessment question 1",
    "Rigorous self-assessment question 2",
    "Rigorous self-assessment question 3",
    "Rigorous self-assessment question 4",
    "Rigorous self-assessment question 5"
  ],
  "flashcards": [
    {"term": "Flashcard Term 1", "def": "Concise key revision definition"},
    {"term": "Flashcard Term 2", "def": "Concise key revision definition"},
    {"term": "Flashcard Term 3", "def": "Concise key revision definition"},
    {"term": "Flashcard Term 4", "def": "Concise key revision definition"},
    {"term": "Flashcard Term 5", "def": "Concise key revision definition"},
    {"term": "Flashcard Term 6", "def": "Concise key revision definition"}
  ]
}`;

      const userPrompt = `Topic Inquiry: "${query}"\nAcademic Module: "${film.title}"\nDiscipline: "${discipline}"\n\nLiterature Context:\n${papersContext}\n\nProvide the complete JSON research synthesis now.`;

      const aiResponseText = await callClaudeAPI(activeKey, userPrompt, systemPrompt);
      const jsonStart = aiResponseText.indexOf('{');
      const jsonEnd = aiResponseText.lastIndexOf('}');
      if (jsonStart >= 0 && jsonEnd > jsonStart) {
        const parsed = JSON.parse(aiResponseText.slice(jsonStart, jsonEnd + 1));
        if (onProgress) onProgress(4, noSourcesFound
          ? `Completed neural synthesis (no external sources found).`
          : `Completed neural synthesis with real citations.`);
        return {
          ...parsed,
          diagram: parsed.diagram || domainTpl.diagram,
          papers,
          aiPowered: true,
          fallbackUsed: noSourcesFound,
          noSourcesFound: noSourcesFound,
          model: noSourcesFound ? `${ANTHROPIC_MODEL} (No Sources Found)` : `${ANTHROPIC_MODEL} + arXiv Grounding`,
          sourceQuality,
          researchGaps,
          knowledgeGraph: generateKnowledgeGraph(query, parsed.concepts || domainTpl.concepts, papers),
          duplicateCount: searchResult.duplicateCount || 0,
          verifiedCitations: papers.some(p => p.verified)
        };
      }
    } catch (apiErr) {
      console.warn('Claude API call failed, falling back to structured synthesis:', apiErr.message);
    }
  }

  if (onProgress) {
    onProgress(3, noSourcesFound
      ? `No external sources found. Generating structured conceptual outline...`
      : `Synthesizing grounded literature from ${papers.length} real arXiv papers...`);
  }

  const tags = [
    discipline.toLowerCase().split(' / ')[0],
    query.toLowerCase().split(' ').slice(0, 3).join('-'),
    noSourcesFound ? 'no-sources-found' : 'arxiv-grounded',
    'adaptive-learning'
  ];

  if (onProgress) {
    onProgress(4, noSourcesFound
      ? `Completed synthesis — no verified sources found.`
      : `Completed research synthesis with real arXiv citations.`);
  }

  return {
    overviewP1: domainTpl.overviewP1,
    overviewP2: domainTpl.overviewP2,
    keyConcept: domainTpl.keyConcept,
    tags,
    concepts: domainTpl.concepts,
    pathway: domainTpl.pathway,
    papers,
    assessment: domainTpl.assessment,
    flashcards: domainTpl.flashcards,
    diagram: domainTpl.diagram,
    aiPowered: false,
    fallbackUsed: noSourcesFound,
    noSourcesFound: noSourcesFound,
    model: noSourcesFound ? 'No Verified Sources Found' : 'arXiv Academic Grounding',
    sourceQuality,
    researchGaps,
    knowledgeGraph: generateKnowledgeGraph(query, domainTpl.concepts, papers),
    duplicateCount: searchResult.duplicateCount || 0,
    verifiedCitations: papers.some(p => p.verified)
  };
}

module.exports = {
  callClaudeAPI,
  callGroqAPI,
  callDeepSeekAPI,
  resolveAIConfig,
  callAI,
  synthesizeResearch
};
