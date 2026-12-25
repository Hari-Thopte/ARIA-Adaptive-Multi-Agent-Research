// ── CITATION FORMATTERS & HTML/RECORD SANITIZERS ──
function makeBibKey(firstAuthor, year, title) {
  const authorLastName = (firstAuthor || 'author').trim().split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  const words = (title || 'paper').trim().split(/\s+/).filter(w => w.length > 3);
  const cleanTitleWord = (words[0] || 'article').toLowerCase().replace(/[^a-z]/g, '');
  return `${authorLastName || 'aria'}${year || '2024'}${cleanTitleWord}`;
}

function escapeBibTeX(str) {
  return String(str || '')
    .replace(/\\/g, '')
    .replace(/([{}&%$#_])/g, '\\$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatBibTeX(paper) {
  const citeKey = paper.citationKey || makeBibKey(paper.authorsList?.[0] || paper.authors, paper.year, paper.title);
  const authorsBib = (paper.authorsList && paper.authorsList.length) ? paper.authorsList.join(' and ') : paper.authors;
  return `@article{${citeKey},
  author = {${escapeBibTeX(authorsBib || 'ARIA Academic Consortium')}},
  title = {{${escapeBibTeX(paper.title || '')}}},
  journal = {arXiv preprint arXiv:${paper.arxivId || 'abs'}},
  year = {${paper.year || 2024}},
  eprint = {${paper.arxivId || ''}},
  archivePrefix = {arXiv},
  primaryClass = {${paper.primaryCategory || 'cs.AI'}},
  url = {${paper.link || 'https://arxiv.org'}}
}`;
}

function formatAPA(paper) {
  const authorStr = (paper.authorsList && paper.authorsList.length)
    ? paper.authorsList.map((a) => {
      const parts = a.trim().split(/\s+/);
      const last = parts.pop();
      const initials = parts.map(p => p[0].toUpperCase() + '.').join(' ');
      return `${last}, ${initials}`;
    }).join(', ')
    : (paper.authors || 'ARIA Academic Consortium');
  return `${authorStr} (${paper.year || 2024}). ${paper.title}. arXiv preprint arXiv:${paper.arxivId || ''}. ${paper.link || ''}`;
}

// ── STORED XSS HARDENING & SANITIZATION ──
function stripHtmlTags(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/<[^>]*>/g, '').trim();
}

function escapeHtmlServer(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeSafeHtml(str) {
  if (typeof str !== 'string') return '';
  // Escape all HTML first, then allow only strictly safe inline formatting tags
  return escapeHtmlServer(str)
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
}

function sanitizeFormulaHtml(str) {
  if (typeof str !== 'string') return '';
  return escapeHtmlServer(str)
    .replace(/&lt;span class=&quot;(m-[a-z-]+)&quot;&gt;/gi, '<span class="$1">')
    .replace(/&lt;\/span&gt;/gi, '</span>')
    .replace(/&lt;(sub|sup)&gt;/gi, '<$1>')
    .replace(/&lt;\/(sub|sup)&gt;/gi, '</$1>');
}

function sanitizeRecord(data) {
  if (!data || typeof data !== 'object') return data;

  data.id = stripHtmlTags(String(data.id || '')).slice(0, 100);
  data.query = stripHtmlTags(String(data.query || '')).slice(0, 500);
  data.filmTitle = stripHtmlTags(String(data.filmTitle || 'Academic Module')).slice(0, 200);
  data.discipline = stripHtmlTags(String(data.discipline || data.category || 'Academic Research')).slice(0, 100);
  data.disciplineCode = stripHtmlTags(String(data.disciplineCode || '')).slice(0, 50);
  data.category = data.discipline;
  data.sub = stripHtmlTags(String(data.sub || '')).slice(0, 200);
  data.user = stripHtmlTags(String(data.user || 'DemoResearcher')).slice(0, 40);
  data.project = stripHtmlTags(String(data.project || 'General Research')).slice(0, 100);

  if (data.overviewP1) data.overviewP1 = sanitizeSafeHtml(String(data.overviewP1)).slice(0, 3000);
  if (data.overviewP2) data.overviewP2 = sanitizeSafeHtml(String(data.overviewP2)).slice(0, 3000);
  if (data.keyConcept) data.keyConcept = sanitizeSafeHtml(String(data.keyConcept)).slice(0, 1000);

  if (Array.isArray(data.tags)) {
    data.tags = data.tags.map(t => stripHtmlTags(String(t)).slice(0, 60)).slice(0, 12);
  }
  if (Array.isArray(data.concepts)) {
    data.concepts = data.concepts.map(c => ({
      term: stripHtmlTags(String(c.term || '')).slice(0, 150),
      def: stripHtmlTags(String(c.def || '')).slice(0, 900)
    })).slice(0, 12);
  }
  if (Array.isArray(data.pathway)) {
    data.pathway = data.pathway.map((p, idx) => ({
      step: p.step || (idx + 1),
      title: stripHtmlTags(String(p.title || '')).slice(0, 250),
      tag: stripHtmlTags(String(p.tag || '')).slice(0, 60),
      week: stripHtmlTags(String(p.week || '')).slice(0, 60)
    })).slice(0, 10);
  }
  if (Array.isArray(data.assessment)) {
    data.assessment = data.assessment.map(a => stripHtmlTags(String(a)).slice(0, 350)).slice(0, 10);
  }
  if (Array.isArray(data.flashcards)) {
    data.flashcards = data.flashcards.map(f => ({
      term: stripHtmlTags(String(f.term || '')).slice(0, 150),
      def: stripHtmlTags(String(f.def || '')).slice(0, 600)
    })).slice(0, 15);
  }
  if (Array.isArray(data.papers)) {
    data.papers = data.papers.map(p => {
      let safeLink = String(p.link || '#').trim();
      if (!/^https?:\/\//i.test(safeLink)) safeLink = '#';
      let safePdf = p.pdfUrl ? String(p.pdfUrl).trim() : null;
      if (safePdf && !/^https?:\/\//i.test(safePdf)) safePdf = null;
      return {
        title: stripHtmlTags(String(p.title || '')).slice(0, 300),
        authors: stripHtmlTags(String(p.authors || '')).slice(0, 200),
        year: parseInt(p.year) || 2024,
        abstract: stripHtmlTags(String(p.abstract || '')).slice(0, 1000),
        tag: stripHtmlTags(String(p.tag || 'Literature')).slice(0, 60),
        link: safeLink,
        arxivId: p.arxivId ? stripHtmlTags(String(p.arxivId)).slice(0, 50) : null,
        pdfUrl: safePdf,
        relevanceScore: typeof p.relevanceScore === 'number' ? Math.round(p.relevanceScore) : null,
        verified: Boolean(p.verified),
        credibilityTier: p.credibilityTier ? stripHtmlTags(String(p.credibilityTier)).slice(0, 50) : null,
        citationKey: p.citationKey ? stripHtmlTags(String(p.citationKey)).slice(0, 50) : null,
        bibtex: p.bibtex ? stripHtmlTags(String(p.bibtex)).slice(0, 1000) : null,
        apa: p.apa ? stripHtmlTags(String(p.apa)).slice(0, 500) : null
      };
    }).slice(0, 10);
  }

  if (Array.isArray(data.researchGaps)) {
    data.researchGaps = data.researchGaps.map(g => ({
      id: stripHtmlTags(String(g.id || '')).slice(0, 50),
      title: stripHtmlTags(String(g.title || '')).slice(0, 200),
      category: stripHtmlTags(String(g.category || '')).slice(0, 100),
      challenge: stripHtmlTags(String(g.challenge || '')).slice(0, 500),
      opportunity: stripHtmlTags(String(g.opportunity || '')).slice(0, 500),
      impact: stripHtmlTags(String(g.impact || '')).slice(0, 50),
      confidence: typeof g.confidence === 'number' ? Math.max(0, Math.min(100, Math.round(g.confidence))) : 30,
      provenance: stripHtmlTags(String(g.provenance || 'Heuristic domain template')).slice(0, 200)
    })).slice(0, 10);
  }

  if (data.knowledgeGraph && typeof data.knowledgeGraph === 'object') {
    data.knowledgeGraph = {
      nodes: Array.isArray(data.knowledgeGraph.nodes) ? data.knowledgeGraph.nodes.slice(0, 30) : [],
      edges: Array.isArray(data.knowledgeGraph.edges) ? data.knowledgeGraph.edges.slice(0, 50) : []
    };
  }

  if (data.diagram && typeof data.diagram === 'object') {
    const d = data.diagram;
    for (const k of Object.keys(d)) {
      if (k === 'formulaMathHtml') {
        d[k] = sanitizeFormulaHtml(String(d[k] || '')).slice(0, 1500);
      } else if (typeof d[k] === 'string') {
        d[k] = stripHtmlTags(d[k]).slice(0, 400);
      }
    }
  }

  if (Array.isArray(data.agentNotes)) {
    data.agentNotes = data.agentNotes.filter(n => n && typeof n === 'object').map(n => ({
      heading: stripHtmlTags(String(n.heading || '')).slice(0, 150),
      bullet: stripHtmlTags(String(n.bullet || '')).slice(0, 1200),
      sourceTitle: stripHtmlTags(String(n.sourceTitle || '')).slice(0, 200),
      sourceUrl: /^https?:\/\//i.test(String(n.sourceUrl || '')) ? String(n.sourceUrl).slice(0, 500) : '',
      sourceType: stripHtmlTags(String(n.sourceType || 'Web')).slice(0, 30)
    })).slice(0, 30);
  }

  if (Array.isArray(data.webSources)) {
    data.webSources = data.webSources.filter(w => w && typeof w === 'object').map(w => ({
      title: stripHtmlTags(String(w.title || '')).slice(0, 200),
      url: /^https?:\/\//i.test(String(w.url || '')) ? String(w.url).slice(0, 500) : '',
      source: stripHtmlTags(String(w.source || 'Google')).slice(0, 100),
      sourceType: stripHtmlTags(String(w.sourceType || 'Google')).slice(0, 30),
      published: stripHtmlTags(String(w.published || '')).slice(0, 80),
      snippet: stripHtmlTags(String(w.snippet || '')).slice(0, 800)
    })).slice(0, 25);
  }

  if (Array.isArray(data.agentLog)) {
    data.agentLog = data.agentLog.map(l => stripHtmlTags(String(l || '')).slice(0, 250)).slice(0, 12);
  }

  if (data.topicImage && typeof data.topicImage === 'object') {
    const imgUrl = /^https?:\/\//i.test(String(data.topicImage.url || '')) ? String(data.topicImage.url).slice(0, 800) : '';
    data.topicImage = imgUrl ? {
      url: imgUrl,
      title: stripHtmlTags(String(data.topicImage.title || '')).slice(0, 200),
      source: stripHtmlTags(String(data.topicImage.source || 'Web Image')).slice(0, 100),
      sourceUrl: /^https?:\/\//i.test(String(data.topicImage.sourceUrl || '')) ? String(data.topicImage.sourceUrl).slice(0, 800) : imgUrl
    } : null;
  }

  return data;
}

module.exports = {
  makeBibKey, escapeBibTeX, formatBibTeX, formatAPA,
  stripHtmlTags, escapeHtmlServer, sanitizeSafeHtml, sanitizeFormulaHtml, sanitizeRecord
};
