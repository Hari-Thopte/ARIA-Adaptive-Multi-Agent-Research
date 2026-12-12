// ── CLAUDE AI SYNTHESIS ENGINE ──
const https = require('https');
const { ANTHROPIC_MODEL } = require('./config');
const { searchArxivPapers, calculateSourceQuality } = require('./arxiv');
const { generateResearchGaps, generateKnowledgeGraph } = require('./gaps');
const { getDomainTemplate } = require('./templates');

function callClaudeAPI(apiKey, prompt, systemInstruction) {
  return new Promise((resolve, reject) => {
    const key = apiKey || process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY;
    if (!key) return reject(new Error('No Anthropic API Key configured'));

    const payload = JSON.stringify({
      model: ANTHROPIC_MODEL,
      max_tokens: 3500,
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
      }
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

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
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
    "sectionTitle": "Title describing system architecture or mechanical flow for ${query}",
    "sectionDesc": "1-2 sentence description explaining the architectural blocks and dynamics",
    "box1Title": "Input / Primary Component",
    "box1Sub": "Component specifications / state",
    "arrow1Lbl": "Forward signal / flow 1",
    "bottleTitle": "Central Mechanism / Transformation Engine",
    "bottleCode": "Key governing invariant or equation",
    "bottleSub": "Substrate / channel description",
    "arrow2Lbl": "Processed signal / flow 2",
    "box2Title": "Output / Secondary Component",
    "box2Sub": "Resulting state / evaluation metric",
    "feedbackLbl": "↺ Feedback loop / Gradient adjustment / Equilibrium cycle",
    "side1Title": "Boundary Condition 1",
    "side1Sub": "Invariant or sub-manifold 1",
    "venn1Title": "Domain A",
    "venn1Sub": "Sub-space A",
    "overlapTitle": "Intersection / Equilibrium",
    "overlapSub": "Consensus / Coupling Invariant",
    "venn2Title": "Domain B",
    "venn2Sub": "Sub-space B",
    "side2Title": "Boundary Condition 2",
    "side2Sub": "Invariant or sub-manifold 2",
    "formulaBadge": "THEORETICAL FOUNDATION",
    "formulaTitle": "Name of primary governing equation for ${query}",
    "formulaMathHtml": "<span class=\\"m-var\\">...</span>",
    "fTerm1Tag": "Term 1 · Objective / Driving Force",
    "fTerm1Expr": "Symbolic expression for Term 1",
    "fTerm1Desc": "Technical interpretation of Term 1",
    "fTerm2Tag": "Term 2 · Constraint / Regularizer",
    "fTerm2Expr": "Symbolic expression for Term 2",
    "fTerm2Desc": "Technical interpretation of Term 2"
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
  synthesizeResearch
};
