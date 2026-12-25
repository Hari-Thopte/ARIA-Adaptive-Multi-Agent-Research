// ── ARXIV RETRIEVAL, THROTTLED LOOKUP, VERIFICATION & QUALITY SCORING ──
const https = require('https');
const {
  ARXIV_MIN_INTERVAL_MS, ARXIV_CACHE_TTL_MS, ARXIV_UNREACHABLE_TTL_MS
} = require('./config');
const { makeBibKey, formatBibTeX, formatAPA } = require('./exporters');

function normalizeText(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

const ARXIV_STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'over', 'about',
  'what', 'which', 'who', 'whom', 'when', 'where', 'why', 'how', 'are', 'was',
  'were', 'does', 'did', 'can', 'could', 'should', 'would', 'will', 'has', 'have',
  'had', 'not', 'but', 'you', 'your', 'its', 'our', 'their', 'explain', 'define',
  'describe', 'tell', 'give', 'show', 'find', 'search', 'research', 'analysis',
  'paper', 'papers', 'study', 'studies', 'model', 'models', 'overview', 'summary',
  'introduction', 'beginners', 'guide', 'tutorial', 'latest', 'recent', 'new',
  'work', 'works', 'working', 'use', 'used', 'using', 'based', 'between', 'among'
]);

function extractTopicKeywords(query, maxKeywords = 6) {
  const words = normalizeText(query).split(' ').filter(Boolean);
  const keywords = [];
  for (const w of words) {
    if (w.length > 2 && !ARXIV_STOP_WORDS.has(w) && !keywords.includes(w)) {
      keywords.push(w);
    }
  }
  if (keywords.length === 0) {
    return words.filter(w => w.length > 1).slice(0, maxKeywords);
  }
  return keywords.slice(0, maxKeywords);
}

function extractArxivId(str) {
  const m = (str || '').match(/(?:arxiv\.org\/(?:abs|pdf)\/|^\s*|arXiv:)?([0-9]{4}\.[0-9]{4,5}(?:v[0-9]+)?|[a-z\-]+(?:\.[a-z]{2})?\/[0-9]{7})/i);
  return m ? m[1].replace(/v\d+$/i, '') : '';
}

function computePaperRelevance(paper, query, discipline) {
  const queryTokens = extractTopicKeywords(`${query} ${discipline}`, 10);
  if (queryTokens.length === 0) return 60;

  const normTitle = normalizeText(paper.title);
  const normAbstract = normalizeText(paper.abstract);
  const normQuery = normalizeText(query);

  let score = 0;
  if (normQuery.length > 4 && normTitle.includes(normQuery)) {
    score += 35;
  }

  let titleMatches = 0;
  queryTokens.forEach(token => {
    if (normTitle.includes(token)) titleMatches++;
  });
  score += Math.min(45, (titleMatches / queryTokens.length) * 60);

  let abstractMatches = 0;
  queryTokens.forEach(token => {
    if (normAbstract.includes(token)) abstractMatches++;
  });
  score += Math.min(25, (abstractMatches / queryTokens.length) * 35);

  const cat = (paper.primaryCategory || '').toLowerCase();
  const disc = (discipline || '').toLowerCase();
  if (disc.includes('physic') && (cat.includes('quant') || cat.includes('phys'))) score += 10;
  if (disc.includes('bio') && (cat.includes('q-bio') || cat.includes('bio'))) score += 10;
  if (disc.includes('comp') && (cat.includes('cs') || cat.includes('stat'))) score += 10;
  if (disc.includes('econ') && (cat.includes('econ') || cat.includes('q-fin'))) score += 10;

  return Math.max(10, Math.min(100, Math.round(score)));
}

// ── REAL ARXIV API CONFIRMATION, THROTTLING & TTL CACHE ──
const arxivLookupCache = new Map(); // cleanId -> { status: 'confirmed'|'not_found'|'unreachable', expiresAt }
let lastArxivLookupAt = 0;
let arxivLookupQueue = Promise.resolve();

function setArxivCache(cleanId, status) {
  const now = Date.now();
  if (arxivLookupCache.size > 200) {
    for (const [k, v] of arxivLookupCache.entries()) {
      if (!v || now > v.expiresAt) arxivLookupCache.delete(k);
    }
  }
  const ttl = status === 'unreachable' ? ARXIV_UNREACHABLE_TTL_MS : ARXIV_CACHE_TTL_MS;
  arxivLookupCache.set(cleanId, { status, expiresAt: now + ttl });
}

function getArxivCache(cleanId) {
  const entry = arxivLookupCache.get(cleanId);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    arxivLookupCache.delete(cleanId);
    return null;
  }
  return entry.status;
}

function confirmArxivIdLookup(arxivId) {
  if (!arxivId || typeof arxivId !== 'string') {
    return Promise.resolve({ confirmed: false, status: 'not_found' });
  }
  const cleanId = extractArxivId(arxivId) || arxivId.trim().replace(/^arxiv:/i, '');
  if (!cleanId) {
    return Promise.resolve({ confirmed: false, status: 'not_found' });
  }
  const cached = getArxivCache(cleanId);
  if (cached) {
    return Promise.resolve({ confirmed: cached === 'confirmed', status: cached });
  }

  const runLookup = () => new Promise((resolve) => {
    const cachedAgain = getArxivCache(cleanId);
    if (cachedAgain) {
      return resolve({ confirmed: cachedAgain === 'confirmed', status: cachedAgain });
    }

    const waitMs = Math.max(0, ARXIV_MIN_INTERVAL_MS - (Date.now() - lastArxivLookupAt));
    setTimeout(() => {
      lastArxivLookupAt = Date.now();
      const url = `https://export.arxiv.org/api/query?id_list=${encodeURIComponent(cleanId)}&max_results=1`;
      const req = https.get(url, { headers: { 'User-Agent': 'ARIA-Research-Tutor/2.0 (Academic Research Assistant)' } }, (res) => {
        if (res.statusCode && res.statusCode >= 400) {
          res.resume();
          setArxivCache(cleanId, 'unreachable');
          return resolve({ confirmed: false, status: 'unreachable' });
        }
        let data = '';
        res.on('data', chunk => { data += chunk; });
        res.on('end', () => {
          if (!data.includes('<feed')) {
            setArxivCache(cleanId, 'unreachable');
            return resolve({ confirmed: false, status: 'unreachable' });
          }
          const hasEntry = data.includes('<entry>') && !data.includes('ERROR:');
          const status = hasEntry ? 'confirmed' : 'not_found';
          setArxivCache(cleanId, status);
          resolve({ confirmed: hasEntry, status });
        });
      });
      req.setTimeout(5000, () => {
        req.destroy();
        setArxivCache(cleanId, 'unreachable');
        resolve({ confirmed: false, status: 'unreachable' });
      });
      req.on('error', () => {
        setArxivCache(cleanId, 'unreachable');
        resolve({ confirmed: false, status: 'unreachable' });
      });
    }, waitMs);
  });

  const queued = arxivLookupQueue.then(runLookup, runLookup);
  arxivLookupQueue = queued.catch(() => {});
  return queued;
}

async function verifyAndScoreCitations(rawPapers, query, discipline) {
  if (!Array.isArray(rawPapers) || rawPapers.length === 0) {
    return {
      papers: [],
      quality: {
        score: 0,
        tier: 'No Confirmed Sources Found',
        verifiedCitations: false,
        breakdown: {
          peerReview: 'No confirmed sources retrieved',
          recency: 'N/A',
          confidence: '0%'
        },
        metrics: { totalRetrieved: 0, verifiedCount: 0, duplicateCount: 0, averageRelevance: 0 }
      }
    };
  }

  const seenIds = new Set();
  const seenTitles = new Set();
  const dedupedRaw = [];
  let duplicateCount = 0;

  for (const raw of rawPapers) {
    const arxivId = extractArxivId(raw.link || raw.id || '');
    const normTitle = normalizeText(raw.title);

    // Duplicate detection by arXiv ID or normalized title
    if ((arxivId && seenIds.has(arxivId)) || (normTitle && seenTitles.has(normTitle))) {
      duplicateCount++;
      continue;
    }
    if (arxivId) seenIds.add(arxivId);
    if (normTitle) seenTitles.add(normTitle);

    const hasValidId = Boolean(arxivId && (/^[0-9]{4}\.[0-9]{4,5}$/i.test(arxivId) || /^[a-z\-]+(?:\.[a-z]{2})?\/[0-9]{7}$/i.test(arxivId)));
    dedupedRaw.push({ raw, arxivId, hasValidId });
  }

  // Confirm each citation sequentially (respecting ~3s arXiv rate limit for uncached lookups)
  for (const entry of dedupedRaw) {
    if (!entry.hasValidId) {
      entry.lookupStatus = 'not_found';
      continue;
    }
    if (entry.raw.confirmedByLookup || getArxivCache(entry.arxivId) === 'confirmed') {
      entry.lookupStatus = 'confirmed';
      continue;
    }
    const res = await confirmArxivIdLookup(entry.arxivId);
    entry.lookupStatus = res.status;
  }

  const verifiedPapers = [];
  for (const { raw, arxivId, hasValidId, lookupStatus } of dedupedRaw) {
    const relevance = computePaperRelevance(raw, query, discipline);
    const isLookupConfirmed = Boolean(hasValidId && lookupStatus === 'confirmed');
    const isUnreachable = Boolean(hasValidId && lookupStatus === 'unreachable');
    const isVerified = isLookupConfirmed && relevance >= 25;

    let paperTag = 'Unconfirmed Reference';
    let credibilityTier = 'Unconfirmed Reference';

    if (isLookupConfirmed && relevance >= 25) {
      paperTag = 'Confirmed arXiv Citation';
      credibilityTier = relevance >= 75 ? 'Tier 1 Confirmed Preprint' : 'Tier 2 Confirmed Preprint';
    } else if (isLookupConfirmed) {
      paperTag = 'Low-Relevance arXiv Match';
      credibilityTier = 'Tier 3 Contextual Baseline';
    } else if (isUnreachable) {
      paperTag = "Couldn't check (arXiv unreachable)";
      credibilityTier = "Couldn't Check (arXiv Unreachable)";
    } else if (hasValidId && relevance >= 25) {
      paperTag = 'Unconfirmed Reference (Format Only)';
      credibilityTier = 'Unconfirmed Reference';
    }

    const paperObj = {
      title: raw.title,
      authors: raw.authors,
      authorsList: raw.authorsList || (raw.authors ? raw.authors.split(',').map(s => s.trim()) : []),
      year: raw.year || 2023,
      abstract: raw.abstract,
      arxivId: arxivId || null,
      primaryCategory: raw.primaryCategory || 'cs.AI',
      link: arxivId ? `https://arxiv.org/abs/${arxivId}` : (raw.link || 'https://arxiv.org'),
      pdfUrl: arxivId ? `https://arxiv.org/pdf/${arxivId}.pdf` : null,
      relevanceScore: relevance,
      verified: isVerified,
      arxivConfirmed: isLookupConfirmed,
      confirmationStatus: lookupStatus,
      duplicate: false,
      tag: paperTag,
      credibilityTier,
      citationKey: makeBibKey(raw.authorsList?.[0] || raw.authors, raw.year, raw.title)
    };

    paperObj.bibtex = formatBibTeX(paperObj);
    paperObj.apa = formatAPA(paperObj);

    verifiedPapers.push(paperObj);
  }

  const verifiedCount = verifiedPapers.filter(p => p.arxivConfirmed && p.verified).length;
  const unreachableCount = verifiedPapers.filter(p => p.confirmationStatus === 'unreachable').length;
  const avgRelevance = verifiedPapers.length > 0
    ? Math.round(verifiedPapers.reduce((sum, p) => sum + p.relevanceScore, 0) / verifiedPapers.length)
    : 0;
  const curYear = new Date().getFullYear();
  const hasRecent = verifiedPapers.some(p => p.year >= curYear - 2);

  let qualityScore = 0;
  if (verifiedPapers.length > 0) {
    const verifiedBonus = (verifiedCount / verifiedPapers.length) * 40;
    const relBonus = (avgRelevance / 100) * 35;
    const recencyBonus = hasRecent ? 15 : 8;
    const countBonus = Math.min(10, verifiedPapers.length * 2);
    qualityScore = Math.min(99, Math.max(35, Math.round(verifiedBonus + relBonus + recencyBonus + countBonus)));
  }

  const allUnreachable = verifiedCount === 0 && unreachableCount === verifiedPapers.length && verifiedPapers.length > 0;
  const quality = {
    score: qualityScore,
    tier: allUnreachable
      ? "Couldn't Check (arXiv Unreachable)"
      : (verifiedCount === 0
        ? 'Unconfirmed Sources'
        : (qualityScore >= 90 ? 'Tier 1 Confirmed Preprint' : (qualityScore >= 75 ? 'Tier 2 Confirmed Preprint' : 'Tier 3 Contextual Baseline'))),
    verifiedCitations: verifiedCount > 0,
    breakdown: {
      peerReview: allUnreachable
        ? "Couldn't check (arXiv API unreachable)"
        : (verifiedCount > 0 ? 'arXiv Open-Access Academic Repository' : 'Unconfirmed / No arXiv API match'),
      recency: hasRecent ? 'Current (Last 2 Years)' : 'Historical Academic Baseline',
      confidence: `${qualityScore}%`
    },
    metrics: {
      totalRetrieved: rawPapers.length,
      verifiedCount,
      duplicateCount,
      averageRelevance: avgRelevance
    }
  };

  return { papers: verifiedPapers, quality };
}

async function searchArxivPapers(query, maxResults = 5, discipline = '') {
  const keywords = extractTopicKeywords(query, 6);
  let result;
  // Require every keyword; if nothing matches, drop the last one (never below 2).
  for (let n = keywords.length; n >= Math.min(2, keywords.length) && n > 0; n--) {
    if (result) await new Promise(r => setTimeout(r, 3000)); // arXiv rate limit
    result = await queryArxiv(keywords.slice(0, n), query, maxResults, discipline);
    if (result.papers.length) return result;
  }
  return result || queryArxiv([normalizeText(query) || 'computer'], query, maxResults, discipline);
}

function queryArxiv(keywords, query, maxResults, discipline) {
  return new Promise((resolve) => {
    const sanitizedQuery = keywords.map(k => 'all:' + encodeURIComponent(k)).join('+AND+');

    const arxivUrl = `https://export.arxiv.org/api/query?search_query=${sanitizedQuery}&start=0&max_results=${Math.max(6, maxResults)}&sortBy=relevance&sortOrder=descending`;

    const req = https.get(arxivUrl, { headers: { 'User-Agent': 'ARIA-Research-Tutor/2.0 (Academic Research Assistant)' } }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', async () => {
        try {
          const rawPapers = [];
          const entries = data.split('<entry>');
          for (let i = 1; i < entries.length; i++) {
            const entry = entries[i];
            const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/);
            const summaryMatch = entry.match(/<summary>([\s\S]*?)<\/summary>/);
            const idMatch = entry.match(/<id>([\s\S]*?)<\/id>/);
            const publishedMatch = entry.match(/<published>([\s\S]*?)<\/published>/);
            const catMatch = entry.match(/<arxiv:primary_category[^>]*term="([^"]+)"/i) || entry.match(/<category[^>]*term="([^"]+)"/i);

            const authorMatches = [...entry.matchAll(/<author>\s*<name>([\s\S]*?)<\/name>/g)];
            const authorsList = authorMatches.map(m => m[1].trim());
            const authorsStr = authorsList.length > 0
              ? (authorsList.slice(0, 3).join(', ') + (authorsList.length > 3 ? ' et al.' : ''))
              : 'arXiv Academic Consortium';

            if (titleMatch) {
              const rawTitle = titleMatch[1].replace(/\s+/g, ' ').trim();
              const abstract = summaryMatch ? summaryMatch[1].replace(/\s+/g, ' ').trim() : '';
              const paperId = idMatch ? idMatch[1].trim() : '';
              const cleanArxivId = extractArxivId(paperId);
              if (cleanArxivId) {
                setArxivCache(cleanArxivId, 'confirmed');
              }
              const pubYear = publishedMatch ? new Date(publishedMatch[1]).getFullYear() : new Date().getFullYear();

              rawPapers.push({
                title: rawTitle,
                authors: authorsStr,
                authorsList: authorsList,
                year: pubYear || 2023,
                abstract: abstract.slice(0, 1200) + (abstract.length > 1200 ? '...' : ''),
                link: paperId || 'https://arxiv.org',
                primaryCategory: catMatch ? catMatch[1] : 'cs.AI',
                confirmedByLookup: true
              });
            }
          }

          if (rawPapers.length > 0) {
            const verified = await verifyAndScoreCitations(rawPapers, query, discipline);
            return resolve({
              papers: verified.papers,
              sourceQuality: verified.quality,
              fallbackUsed: false,
              noSourcesFound: false,
              duplicateCount: verified.quality.metrics.duplicateCount
            });
          }
        } catch (err) {
          console.warn('arXiv XML parsing error:', err.message);
        }
        resolve({
          papers: [],
          sourceQuality: calculateSourceQuality([], true),
          fallbackUsed: true,
          noSourcesFound: true,
          duplicateCount: 0
        });
      });
    });

    req.setTimeout(8000, () => {
      req.destroy();
      resolve({
        papers: [],
        sourceQuality: calculateSourceQuality([], true),
        fallbackUsed: true,
        noSourcesFound: true,
        duplicateCount: 0
      });
    });

    req.on('error', () => {
      resolve({
        papers: [],
        sourceQuality: calculateSourceQuality([], true),
        fallbackUsed: true,
        noSourcesFound: true,
        duplicateCount: 0
      });
    });
  });
}


function calculateSourceQuality(papers, fallbackUsed) {
  const isFallback = Boolean(fallbackUsed) || !Array.isArray(papers) || papers.length === 0;
  if (isFallback) {
    return {
      score: 0,
      tier: 'No Verified Sources Found',
      verifiedCitations: false,
      breakdown: {
        peerReview: 'No verified sources retrieved',
        recency: 'N/A',
        confidence: '0%'
      },
      metrics: { totalRetrieved: 0, verifiedCount: 0, duplicateCount: 0, averageRelevance: 0 }
    };
  }

  const verifiedCount = papers.filter(p => Boolean(p.arxivConfirmed && p.verified)).length;
  const currentYear = new Date().getFullYear();
  const hasRecent = papers.some(p => (p.year || 0) >= currentYear - 2);
  const avgRelevance = papers.length > 0
    ? Math.round(papers.reduce((sum, p) => sum + (p.relevanceScore || 70), 0) / papers.length)
    : 70;

  const verifiedBonus = (verifiedCount / papers.length) * 40;
  const relBonus = (avgRelevance / 100) * 35;
  const recencyBonus = hasRecent ? 15 : 8;
  const countBonus = Math.min(10, papers.length * 2);
  const finalScore = Math.min(99, Math.max(35, Math.round(verifiedBonus + relBonus + recencyBonus + countBonus)));

  return {
    score: finalScore,
    tier: verifiedCount === 0
      ? 'Unconfirmed Sources'
      : (finalScore >= 90 ? 'Tier 1 Confirmed Preprint' : (finalScore >= 75 ? 'Tier 2 Confirmed Preprint' : 'Tier 3 Contextual Baseline')),
    verifiedCitations: verifiedCount > 0,
    breakdown: {
      peerReview: verifiedCount > 0 ? 'arXiv Open-Access Academic Repository' : 'Unconfirmed / No arXiv API match',
      recency: hasRecent ? 'Current (Last 2 Years)' : 'Historical Academic Baseline',
      confidence: `${finalScore}%`
    },
    metrics: {
      totalRetrieved: papers.length,
      verifiedCount,
      duplicateCount: 0,
      averageRelevance: avgRelevance
    }
  };
}


module.exports = {
  normalizeText, extractArxivId, computePaperRelevance, extractTopicKeywords,
  setArxivCache, getArxivCache, confirmArxivIdLookup,
  verifyAndScoreCitations, searchArxivPapers, calculateSourceQuality
};
