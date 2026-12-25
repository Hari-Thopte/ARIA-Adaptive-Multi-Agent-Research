// ── ARIA LIVE GOOGLE & WEB RESEARCH AGENT ──
// Searches Google (Custom Search API if configured + relevance-filtered Google News RSS),
// Wikipedia full extracts, DuckDuckGo Instant Answer, and arXiv,
// fetches top page bodies, jots structured findings, and builds query-specific research notes
// with topic-relevant architecture diagrams.

const https = require('https');
const http = require('http');
const { searchArxivPapers, calculateSourceQuality } = require('./arxiv');
const { generateResearchGaps, generateKnowledgeGraph } = require('./gaps');
const { resolveAIConfig, callAI } = require('./synthesis');
const {
  WEB_MAX_GOOGLE, WEB_MAX_WIKI, WEB_MAX_ARXIV,
  WEB_PAGE_FETCH_TOP_N, WEB_PAGE_MAX_CHARS, WIKI_EXTRACT_CHARS
} = require('./config');

function httpsGetText(urlStr, timeoutMs = 8000) {
  return new Promise((resolve) => {
    let parsed;
    try { parsed = new URL(urlStr); } catch (e) { return resolve(''); }
    const lib = parsed.protocol === 'http:' ? http : https;
    const req = lib.get(urlStr, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ARIA-Research-Agent/2.0)' }
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        const next = res.headers.location.startsWith('http')
          ? res.headers.location
          : `${parsed.protocol}//${parsed.host}${res.headers.location}`;
        return resolve(httpsGetText(next, timeoutMs));
      }
      if (res.statusCode && res.statusCode >= 400) {
        res.resume();
        return resolve('');
      }
      let data = '';
      res.on('data', chunk => {
        if (data.length < 450000) data += chunk;
      });
      res.on('end', () => resolve(data));
    });
    req.setTimeout(timeoutMs, () => {
      req.destroy();
      resolve('');
    });
    req.on('error', () => resolve(''));
  });
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripHtmlToText(rawHtml, maxChars = WEB_PAGE_MAX_CHARS) {
  let s = String(rawHtml || '');
  s = s.replace(/<(script|style|noscript|svg|iframe|template|textarea|head)[^>]*>[\s\S]*?<\/\1>/gi, ' ');
  s = s.replace(/<(script|style|noscript|svg|iframe|template|textarea)[^>]*>[\s\S]*$/gi, ' ');
  s = s.replace(/<!--[\s\S]*?-->/g, ' ');
  s = s.replace(/<\/?(br|p|div|li|h[1-6]|tr|td|th|section|article)[^>]*>/gi, '\n');
  s = s.replace(/<[^>]+>/g, ' ');
  s = s
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
  s = s.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').replace(/\s+/g, ' ').trim();
  return s.slice(0, maxChars);
}

function getQueryTokens(query) {
  const stop = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'what', 'how', 'why', 'when', 'where', 'are', 'was', 'about', 'explain', 'tell', 'give', 'info', 'information']);
  return String(query || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !stop.has(w));
}

function isRelevantToQuery(query, text, requireMajority = false) {
  const tokens = getQueryTokens(query);
  if (tokens.length === 0) return true;
  const hay = String(text || '').toLowerCase();
  const hits = tokens.filter(t => hay.includes(t)).length;
  if (requireMajority && tokens.length >= 2) {
    return hits >= Math.ceil(tokens.length * 0.6);
  }
  return hits >= 1;
}

async function searchGoogleSources(query, maxResults = WEB_MAX_GOOGLE) {
  const results = [];
  const apiKey = process.env.GOOGLE_API_KEY;
  const cseId = process.env.GOOGLE_CSE_ID;

  if (apiKey && cseId) {
    try {
      const cseUrl = `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(apiKey)}&cx=${encodeURIComponent(cseId)}&q=${encodeURIComponent(query)}&num=${Math.min(10, maxResults)}`;
      const raw = await httpsGetText(cseUrl, 6000);
      if (raw) {
        const parsed = JSON.parse(raw);
        for (const item of (parsed.items || []).slice(0, maxResults)) {
          results.push({
            title: decodeXmlEntities(item.title),
            url: item.link || '',
            source: item.displayLink || 'Google Search',
            sourceType: 'Google',
            published: '',
            snippet: decodeXmlEntities(item.snippet || '').slice(0, 500)
          });
        }
      }
    } catch (e) {}
  }

  if (results.length < maxResults) {
    try {
      const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
      const xml = await httpsGetText(rssUrl, 6000);
      if (xml && xml.includes('<item>')) {
        const items = xml.split('<item>').slice(1, maxResults * 3);
        for (const item of items) {
          if (results.length >= maxResults) break;
          const titleM = item.match(/<title>([\s\S]*?)<\/title>/i);
          const linkM = item.match(/<link>([\s\S]*?)<\/link>/i);
          const descM = item.match(/<description>([\s\S]*?)<\/description>/i);
          const pubM = item.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
          const srcM = item.match(/<source[^>]*>([\s\S]*?)<\/source>/i);

          const title = decodeXmlEntities(titleM ? titleM[1] : '');
          const link = (linkM ? linkM[1] : '').trim();
          const snippet = decodeXmlEntities(descM ? descM[1] : '');
          const source = decodeXmlEntities(srcM ? srcM[1] : 'Google Search');
          const published = decodeXmlEntities(pubM ? pubM[1] : '');

          if (title && /^https?:\/\//i.test(link) && isRelevantToQuery(query, `${title} ${snippet}`)) {
            const isEntertainmentNoise = /\b(movie|movies|thriller|netflix|box office|trailer|season \d+|masterpiece|horror)\b/i.test(title) &&
              !/\b(movie|movies|film|cinema|netflix|thriller|tv)\b/i.test(query);
            if (!isEntertainmentNoise) {
              results.push({
                title,
                url: link,
                source,
                sourceType: 'Google',
                published,
                snippet: (snippet && snippet !== title ? snippet : `${title} — ${source}`).slice(0, 500)
              });
            }
          }
        }
      }
    } catch (e) {}
  }

  return results;
}

function extractCoreTopic(query) {
  let q = String(query || '').trim().replace(/[?!.]+$/g, '').trim();
  q = q.replace(/^(what is|what are|what was|what were|how does|how do|how did|how to|why does|why do|why is|why are|explain|define|describe|tell me about|who is|who was|when did)\s+/i, '').trim();
  q = q.replace(/\s+(work|works|function|meaning|definition)$/i, '').trim();
  return q || String(query || '').trim();
}

async function searchDuckDuckGo(query) {
  const results = [];
  const core = extractCoreTopic(query);
  for (const q of [...new Set([core, query])]) {
    try {
      const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`;
      const raw = await httpsGetText(ddgUrl, 5000);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.AbstractText && parsed.AbstractURL) {
          results.push({
            title: parsed.Heading || q,
            url: parsed.AbstractURL,
            source: parsed.AbstractSource || 'DuckDuckGo Instant Answer',
            sourceType: 'Web',
            published: '',
            snippet: parsed.AbstractText.replace(/\s+/g, ' ').trim().slice(0, 1200)
          });
        }
        for (const rel of (parsed.RelatedTopics || []).slice(0, 4)) {
          if (!rel || typeof rel !== 'object') continue;
          const text = rel.Text || '';
          const url = rel.FirstURL || '';
          if (text && url && isRelevantToQuery(query, text)) {
            results.push({
              title: text.includes(' - ') ? text.split(' - ')[0].slice(0, 120) : text.slice(0, 120),
              url,
              source: 'DuckDuckGo Related',
              sourceType: 'Web',
              published: '',
              snippet: text.replace(/\s+/g, ' ').trim().slice(0, 800)
            });
          }
        }
        if (results.length) break;
      }
    } catch (e) {}
  }
  const seen = new Set();
  return results.filter(r => {
    if (!r.url || seen.has(r.url)) return false;
    seen.add(r.url);
    return true;
  });
}

async function searchWikipedia(query, maxResults = WEB_MAX_WIKI) {
  const results = [];
  const core = extractCoreTopic(query);
  try {
    let wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=extracts|info&inprop=url&explaintext=1&exchars=${WIKI_EXTRACT_CHARS}&titles=${encodeURIComponent(core)}&format=json`;
    let raw = await httpsGetText(wikiUrl, 6000);
    let pages = [];
    if (raw) {
      const parsed = JSON.parse(raw);
      pages = parsed.query && parsed.query.pages ? Object.values(parsed.query.pages).filter(p => !p.missing && p.extract) : [];
    }
    if (pages.length === 0) {
      wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts|info&inprop=url&explaintext=1&exchars=${WIKI_EXTRACT_CHARS}&generator=search&gsrsearch=${encodeURIComponent(core)}&gsrlimit=${maxResults}&format=json`;
      raw = await httpsGetText(wikiUrl, 6000);
      if (raw) {
        const parsed = JSON.parse(raw);
        pages = parsed.query && parsed.query.pages ? Object.values(parsed.query.pages) : [];
        pages.sort((a, b) => (a.index || 0) - (b.index || 0));
      }
    }
    for (const p of pages.slice(0, maxResults)) {
      if (p.title && p.extract) {
        results.push({
          title: p.title,
          url: p.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}`,
          source: 'Wikipedia',
          sourceType: 'Wikipedia',
          published: '',
          snippet: p.extract.replace(/\s+/g, ' ').trim()
        });
      }
    }
  } catch (e) {}
  return results;
}

async function enrichSourcesWithPageBodies(sources, query, topN = WEB_PAGE_FETCH_TOP_N) {
  const candidates = [];
  for (const s of sources) {
    const url = s.url || '';
    if (!/^https?:\/\//i.test(url)) continue;
    if (s.sourceType === 'Wikipedia' && (s.snippet || '').length > 1500) continue;
    if (/(google\.com\/search|news\.google\.com\/|youtube\.com|twitter\.com|x\.com|facebook\.com)/i.test(url)) continue;
    candidates.push(s);
    if (candidates.length >= topN) break;
  }
  await Promise.all(candidates.map(async (src) => {
    try {
      const raw = await httpsGetText(src.url, 7000);
      const text = stripHtmlToText(raw, WEB_PAGE_MAX_CHARS);
      if (text.length < 200 || !isRelevantToQuery(query, text.slice(0, 2000))) return;
      if (!(src.snippet || '').length || (src.snippet || '').length < 80) {
        src.snippet = text.slice(0, 500);
      }
      src.pageBody = text;
    } catch (e) {}
  }));
  return sources;
}

function isProseSentence(s) {
  if (!s || s.length < 30 || s.length > 600) return false;
  if (/("use strict"|SPDX-License-Identifier|Copyright\s+\d{4}|Copyright\s+Google|function\s*\(|window\.|document\.|this\.default_|\|\|\{\}|===|!==|=>|\/\*|\*\/|@media|@keyframes)/i.test(s)) {
    return false;
  }
  if (/[{}]/.test(s) || (/;\s*[a-z_$]/i.test(s) && /=/.test(s))) return false;
  const words = s.split(/\s+/);
  if (words.length < 5) return false;
  if (words.some(w => w.length > 45 && !/^https?:\/\//i.test(w))) return false;
  const alphaCount = (s.match(/[a-zA-Z]/g) || []).length;
  return alphaCount / s.length >= 0.55;
}

function splitSentences(text) {
  return String(text || '')
    .replace(/==+[^=]+==+/g, ' ')
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(isProseSentence);
}

function termFromSentence(sentence, fallback) {
  const s = String(sentence || '').trim();
  const cleanS = s.replace(/\s*\([^)]*\)/g, '').trim();
  const stopTail = new Set(['is', 'are', 'was', 'were', 'be', 'been', 'a', 'an', 'the', 'by', 'of', 'in', 'to', 'for', 'with', 'on', 'at', 'from', 'as', 'once', 'that', 'which', 'and', 'or', 'its', 'it']);
  const tidyTerm = (raw) => {
    const words = String(raw || '').replace(/[,:;.!?]+$/g, '').trim().split(/\s+/).filter(Boolean);
    while (words.length > 1 && stopTail.has(words[words.length - 1].toLowerCase())) {
      words.pop();
    }
    const out = words.slice(0, 5).join(' ');
    return out.length >= 3 ? out.charAt(0).toUpperCase() + out.slice(1) : '';
  };

  if (/^(It|This|They)\s+/i.test(cleanS)) {
    const afterVerb = cleanS.match(/^(?:It|This|They)\s+(?:can be seen as|is|are|was|were|refers to|uses|provides)\s+(?:an?\s+|the\s+)?([^,.]{4,48})/i);
    if (afterVerb) {
      const t = tidyTerm(afterVerb[1]);
      if (t) return t;
    }
  }

  const m = cleanS.match(/^([A-Z0-9][A-Za-z0-9*'"\s\-–—/]{1,48}?)(?:\s+(?:is|are|was|were|can be|achieves|terminates|finds|uses|provides|requires|solves|extends|means|refers to)\b|\s*[,—:])/);
  if (m) {
    let subj = m[1].trim()
      .replace(/^(?:One major|In practical|In many|Given a|Given an|The|A|An)\s+/i, '');
    const t = tidyTerm(subj);
    if (t) return t;
  }

  const t = tidyTerm(cleanS.split(/\s+/).slice(0, 5).join(' '));
  return t || fallback;
}

function jotExtractiveNotes(query, googleResults, ddgResults, wikiResults, papers) {
  const notes = [];

  for (const w of wikiResults) {
    const sents = splitSentences(w.snippet);
    if (sents.length > 0) {
      notes.push({
        heading: `Overview: ${w.title}`,
        bullet: sents.slice(0, 3).join(' '),
        sourceTitle: w.title,
        sourceUrl: w.url,
        sourceType: 'Wikipedia'
      });
    }
    if (sents.length > 3) {
      notes.push({
        heading: `Key Details: ${w.title}`,
        bullet: sents.slice(3, 7).join(' '),
        sourceTitle: w.title,
        sourceUrl: w.url,
        sourceType: 'Wikipedia'
      });
    }
    if (sents.length > 7) {
      notes.push({
        heading: `Further Context: ${w.title}`,
        bullet: sents.slice(7, 11).join(' '),
        sourceTitle: w.title,
        sourceUrl: w.url,
        sourceType: 'Wikipedia'
      });
    }
  }

  for (const d of ddgResults) {
    notes.push({
      heading: `Quick Answer: ${d.title}`,
      bullet: d.snippet,
      sourceTitle: d.source,
      sourceUrl: d.url,
      sourceType: 'Web'
    });
  }

  for (const g of googleResults.slice(0, 8)) {
    const body = g.pageBody || '';
    let bullet = g.snippet && g.snippet.length > 20 ? g.snippet : g.title;
    if (body) {
      const extra = splitSentences(body).slice(0, 2).join(' ');
      if (extra && !bullet.includes(extra.slice(0, 40))) {
        bullet = (bullet && bullet.length > 20 ? `${bullet} ${extra}` : extra).trim();
      }
    }
    notes.push({
      heading: g.source || 'Google Result',
      bullet: String(bullet || '').slice(0, 900),
      sourceTitle: g.title,
      sourceUrl: g.url,
      sourceType: 'Google'
    });
  }

  for (const p of (papers || []).slice(0, 5)) {
    const sents = splitSentences(p.abstract);
    const first = sents.length ? sents.slice(0, 2).join(' ') : p.title;
    notes.push({
      heading: `Academic Paper (${p.year || 2024})`,
      bullet: `${p.title} — ${first}`,
      sourceTitle: p.title,
      sourceUrl: p.link,
      sourceType: 'arXiv'
    });
  }

  return notes;
}

function isMetaDiagram(diagram) {
  if (!diagram || typeof diagram !== 'object') return true;
  const blob = [diagram.sectionTitle, diagram.bottleTitle, diagram.sectionDesc, diagram.formulaBadge].join(' ');
  return /Topic Map|ARIA Web Agent|Live knowledge synthesis|LIVE AGENT SUMMARY/i.test(blob);
}

function shortText(text, n = 36) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n) + '…' : t;
}

function buildTopicDiagram() {
  return null; // no real structure known: show nothing
}

function buildQuerySpecificStructure(query, wikiResults, ddgResults, googleResults, papers) {
  let allSents = [
    ...wikiResults.flatMap(w => splitSentences(w.snippet)),
    ...ddgResults.flatMap(d => splitSentences(d.snippet)),
    ...googleResults.flatMap(g => splitSentences(g.pageBody || g.snippet || '').slice(0, 3))
  ];
  const seen = new Set();
  allSents = allSents.filter(s => {
    const key = s.slice(0, 60).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const overviewP1 = allSents.length > 0
    ? `<strong>${query}:</strong> ${allSents.slice(0, 3).join(' ')}`
    : (googleResults.length > 0
      ? `<strong>Live Google Search Results for "${query}":</strong> ${googleResults.slice(0, 3).map(g => `${g.title} (${g.source})`).join('; ')}.`
      : `No live web or academic sources could be retrieved for "${query}".`);

  const overviewP2 = allSents.length > 3
    ? allSents.slice(3, 7).join(' ')
    : (googleResults.length > 0
      ? `Additional Google-indexed findings: ${googleResults.slice(0, 3).map(g => `<em>${g.title}</em>`).join(' · ')}.${papers.length > 0 ? ` Supported by ${papers.length} relevant arXiv paper(s).` : ''}`
      : (papers.length > 0 ? `Supported by ${papers.length} relevant arXiv paper(s): ${papers[0].title}.` : `Try refining your query or checking network connectivity.`));

  const keyConcept = allSents[0]
    ? `<strong>${query}:</strong> ${allSents[0]}`
    : (googleResults[0] ? `<strong>${query}:</strong> ${googleResults[0].title} (${googleResults[0].source})` : `<strong>${query}</strong>`);

  const concepts = [];
  allSents.slice(0, 10).forEach((s, i) => {
    concepts.push({ term: termFromSentence(s, `Key Point ${i + 1}`), def: s });
  });
  if (concepts.length === 0) {
    googleResults.slice(0, 6).forEach(g => {
      concepts.push({ term: g.source || 'Google Source', def: g.title });
    });
  }
  if (concepts.length === 0) {
    concepts.push({ term: query, def: `Inquiry topic: ${query}` });
  }

  const pathway = [
    { step: 1, title: `Define core fundamentals of "${query}"`, tag: 'Overview', week: 'Step 1' },
    { step: 2, title: wikiResults[0] ? `Review reference summary: "${wikiResults[0].title}"` : `Survey primary web sources on "${query}"`, tag: 'Background', week: 'Step 2' },
    { step: 3, title: googleResults[0] ? `Examine recent coverage: "${googleResults[0].title.slice(0, 70)}"` : `Analyze key mechanisms of "${query}"`, tag: 'Current', week: 'Step 3' },
    { step: 4, title: `Compare mechanisms & constraints of "${query}"`, tag: 'Analysis', week: 'Step 4' },
    { step: 5, title: papers[0] ? `Read academic paper: "${papers[0].title.slice(0, 70)}"` : `Cross-check claims across retrieved sources`, tag: 'Deep Dive', week: 'Step 5' }
  ];

  const assessment = [
    `What is the core definition and purpose of ${query}?`,
    `What are the main mechanisms or components of ${query} described in the retrieved sources?`,
    `How do the key concepts of ${query} relate to each other?`,
    `How do recent findings or developments relate to ${query}?`,
    `What open questions or limitations remain around ${query}?`
  ];

  const flashcards = concepts.slice(0, 8).map(c => ({ term: c.term, def: c.def }));
  const diagram = buildTopicDiagram(query, concepts, allSents, wikiResults, googleResults);
  const tags = [...new Set([...getQueryTokens(query).slice(0, 6), 'deep-research', 'multi-source'])];

  const pickByPattern = (re, fallbackList = []) => {
    const hits = allSents.filter(s => re.test(s));
    return (hits.length ? hits : fallbackList).slice(0, 3).join(' ');
  };
  const litPapers = (papers || []).slice(0, 5).map(p => {
    const absFirst = splitSentences(p.abstract || '')[0] || '';
    return `${p.authors || 'Authors'} (${p.year || 'n.d.'}) in "${p.title}"${absFirst ? `: ${absFirst}` : '.'}`;
  });
  const litWeb = [...wikiResults, ...googleResults].slice(0, 3).map(s => `${s.title} (${s.source || s.sourceType || 'Web'})`);
  const paper = {
    abstract: `${allSents.slice(0, 2).join(' ') || `This brief examines ${query}.`} Drawing on ${wikiResults.length + ddgResults.length + googleResults.length} web/reference sources and ${(papers || []).length} arXiv paper(s), it synthesizes core principles, literature findings, practical applications, and open limitations.`,
    introduction: allSents.slice(0, 3).join(' ') || overviewP1.replace(/<[^>]+>/g, ''),
    background: allSents.slice(3, 6).join(' ') || overviewP2.replace(/<[^>]+>/g, ''),
    literatureReview: litPapers.length
      ? `Prior academic literature retrieved from arXiv highlights several key works:\n${litPapers.join('\n')}${litWeb.length ? `\nSupplementary reference coverage includes: ${litWeb.join('; ')}.` : ''}`
      : (litWeb.length ? `No matching arXiv preprints were retrieved; primary reference and web literature includes: ${litWeb.join('; ')}.` : `No external literature records were retrieved for ${query}.`),
    methodology: pickByPattern(/\b(algorithm|method|approach|heuristic|step|process|function|mechanism|calculat|search|extend)/i, allSents.slice(4, 7)),
    analysis: pickByPattern(/\b(complexity|performance|optimal|efficient|complete|trade-?off|outperform|better|space|time|O\()/i, allSents.slice(6, 9)),
    applications: pickByPattern(/\b(applic|routing|navigation|system|game|robot|industry|used in|practical|real-world|domain)/i, googleResults.slice(0, 3).map(g => `${g.title}${g.snippet ? `: ${g.snippet}` : ''}`)),
    limitations: pickByPattern(/\b(drawback|limit|challeng|memory|cost|bottleneck|risk|constraint|however|issue)/i, [`Key open questions around ${query} include scalability, trade-offs under real-world constraints, and empirical validation across diverse benchmarks.`]),
    conclusion: `In summary, ${query} provides a structured foundation for addressing problems in its domain. ${allSents[0] || ''} Future work and deeper study should focus on ${assessment.slice(1, 3).map(q => q.replace(/^What |^How |\?$/gi, '').toLowerCase()).join(' and ')}.`
  };

  return { overviewP1, overviewP2, keyConcept, tags, concepts, pathway, assessment, flashcards, diagram, paper };
}

async function searchTopicImage(query) {
  const core = extractCoreTopic(query);
  const apiKey = process.env.GOOGLE_API_KEY;
  const cseId = process.env.GOOGLE_CSE_ID;

  // 1. Google Custom Search Image API (when configured)
  if (apiKey && cseId) {
    try {
      const url = `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(apiKey)}&cx=${encodeURIComponent(cseId)}&q=${encodeURIComponent(core + ' diagram')}&searchType=image&num=4&safe=active`;
      const raw = await httpsGetText(url, 5000);
      if (raw) {
        const parsed = JSON.parse(raw);
        for (const item of (parsed.items || [])) {
          if (item.link && /^https?:\/\//i.test(item.link) && !/\.svg(\?|$)/i.test(item.link)) {
            return {
              url: item.link,
              title: item.title || `${core} diagram`,
              source: item.displayLink || 'Google Images',
              sourceUrl: (item.image && item.image.contextLink) || item.link
            };
          }
        }
      }
    } catch (e) {}
  }

  // 2. Wikipedia canonical article main image
  try {
    const wikiImgUrl = `https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=pageimages|info&inprop=url&piprop=original|thumbnail&pithumbsize=1200&titles=${encodeURIComponent(core)}&format=json`;
    const raw = await httpsGetText(wikiImgUrl, 5000);
    if (raw) {
      const parsed = JSON.parse(raw);
      const pages = parsed.query && parsed.query.pages ? Object.values(parsed.query.pages).filter(p => !p.missing) : [];
      for (const p of pages) {
        const imgSrc = (p.thumbnail && p.thumbnail.source) || (p.original && p.original.source);
        if (imgSrc && /^https?:\/\//i.test(imgSrc)) {
          return {
            url: imgSrc,
            title: p.title || core,
            source: 'Wikipedia / Wikimedia Commons',
            sourceUrl: p.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent((p.title || core).replace(/ /g, '_'))}`
          };
        }
      }
    }
  } catch (e) {}

  // 3. Wikimedia Commons diagram search (free fallback)
  try {
    const commonsUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(core + ' diagram')}&gsrlimit=4&prop=imageinfo&iiprop=url|mime&iiurlwidth=1200&format=json`;
    const raw = await httpsGetText(commonsUrl, 5000);
    if (raw) {
      const parsed = JSON.parse(raw);
      const pages = parsed.query && parsed.query.pages ? Object.values(parsed.query.pages) : [];
      pages.sort((a, b) => (a.index || 0) - (b.index || 0));
      for (const p of pages) {
        const info = (p.imageinfo && p.imageinfo[0]) || {};
        const imgSrc = info.thumburl || info.url;
        if (imgSrc && /^https?:\/\//i.test(imgSrc) && /^image\//i.test(info.mime || 'image/')) {
          return {
            url: imgSrc,
            title: (p.title || core).replace(/^File:/i, '').replace(/\.[^.]+$/, ''),
            source: 'Wikimedia Commons',
            sourceUrl: info.descriptionurl || imgSrc
          };
        }
      }
    }
  } catch (e) {}

  return null;
}

function researchSystemPrompt(query, hasLiveSources) {
  const groundingRule = hasLiveSources
    ? `Answer ONLY about "${query}" using the provided multi-site sources (Google, Wikipedia, DuckDuckGo, page extracts, arXiv) plus your verified knowledge to clarify, structure, and complete missing key points. Prefer source-backed claims; note uncertainty when sources conflict.`
    : `Answer ONLY about "${query}" with accurate, factual, comprehensive information and structured notes.`;
  return `You are ARIA, an elite multi-site research agent (comparable in depth to top AI research assistants).
${groundingRule}

Requirements:
1) Cover ALL major key points for "${query}": definition, how it works, components, types/variants, applications, benefits, limitations, comparisons, recent developments, and open questions when relevant.
2) Produce 8–12 distinct concepts (no "Point 1/2" labels). Each def must be a substantive 1–3 sentence explanation.
3) Produce 10–16 agentNotes bullets that are topic findings (not process narration), each tied to a real source URL when available.
4) diagram MUST describe TOPIC mechanics/architecture for "${query}" — NEVER a search pipeline, agent workflow, "Topic Map", or "ARIA Web Agent".
5) Use concrete labels for boxes/venns that a student would recognize as parts of "${query}".
6) Return ONLY valid JSON with no markdown fences:

{
  "overviewP1": "Deep contextual paragraph on what ${query} is and why it matters",
  "overviewP2": "Technical/operational paragraph: mechanisms, components, constraints, and real-world use",
  "keyConcept": "Precise one-sentence core takeaway for ${query}",
  "agentNotes": [{"heading": "Key finding title", "bullet": "Detailed finding", "sourceTitle": "Source", "sourceUrl": "https://...", "sourceType": "Google|Wikipedia|Web|arXiv|AI"}],
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "diagram": {
  "sectionTitle": "short title","sectionDesc": "1 sentence","note": "Draw the real structure or process of THIS topic: 3-8 nodes in order, concrete names. Use null for diagram.nodes if a diagram adds nothing. Fill formulaMathHtml only with an established equation of this topic (HTML sub/sup, no LaTeX); otherwise empty string. Never invent one.",
  "nodes": [{"label": "component or step","detail": "few words","edge": "label of arrow to next node"}],
  "formulaTitle": "","formulaMathHtml": ""
  },
  "paper": {"abstract": "200-250 word abstract","introduction": "4 paragraphs: problem, context, scope","background": "4 paragraphs: definitions, theory, related approaches","literatureReview": "3 paragraphs: synthesis of prior academic papers and key studies","methodology": "4 paragraphs: how it works step by step, with a worked example","analysis": "4 paragraphs: trade-offs, complexity, comparison","applications": "3 paragraphs: real uses","limitations": "2 paragraphs, plus open problems","conclusion": "2 paragraphs"},
  "concepts": [{"term": "Named concept", "def": "Detailed definition"}],
  "pathway": [{"step": 1, "title": "Learning milestone", "tag": "Stage", "week": "Step 1"}],
  "assessment": ["Question 1", "Question 2", "Question 3", "Question 4", "Question 5"],
  "flashcards": [{"term": "Term", "def": "Concise revision definition"}]
}`;
}

function mergeAIResult(built, parsed, query) {
  const merged = { ...built, ...Object.fromEntries(Object.entries(parsed).filter(([, v]) => v != null)) };
  if (built.paper || (parsed.paper && typeof parsed.paper === 'object')) {
    merged.paper = { ...(built.paper || {}), ...(parsed.paper && typeof parsed.paper === 'object' ? parsed.paper : {}) };
  }
  const concepts = merged.concepts || built.concepts || [];
  const aiDiag = parsed.diagram && typeof parsed.diagram === 'object' ? parsed.diagram : null;
  if (aiDiag && !isMetaDiagram(aiDiag)) {
    merged.diagram = aiDiag;
  } else {
    merged.diagram = buildTopicDiagram(query, concepts, [], [], []);
  }
  if (Array.isArray(merged.concepts) && merged.concepts.length < 4) {
    merged.concepts = [...merged.concepts, ...(built.concepts || [])].slice(0, 12);
  }
  return merged;
}

async function runWebResearchAgent(film, query, mode, apiKey, onProgress) {
  const discipline = (film && (film.discipline || film.category)) || 'General Research';
  const agentLog = [];

  if (onProgress) onProgress(1, `Agent searching Google, Wikipedia & DuckDuckGo for "${query}"...`);
  agentLog.push(`Step 1: Dispatched live Google, Wikipedia, DuckDuckGo, and arXiv searches for "${query}".`);

  const [googleResults, ddgResults, wikiResults, arxivResult, topicImage] = await Promise.all([
    searchGoogleSources(query, WEB_MAX_GOOGLE),
    searchDuckDuckGo(query),
    searchWikipedia(query, WEB_MAX_WIKI),
    searchArxivPapers(query, WEB_MAX_ARXIV, discipline),
    searchTopicImage(query)
  ]);

  const papers = arxivResult.papers || [];
  let webSources = [...wikiResults, ...ddgResults, ...googleResults];
  agentLog.push(`Step 2: Collected ${googleResults.length} Google, ${wikiResults.length} Wikipedia, ${ddgResults.length} DuckDuckGo, and ${papers.length} arXiv result(s).`);

  if (onProgress) onProgress(2, `Reading full pages from top sources and jotting key findings...`);
  webSources = await enrichSourcesWithPageBodies(webSources, query, WEB_PAGE_FETCH_TOP_N);
  const urlMap = Object.fromEntries(webSources.filter(w => w.url).map(w => [w.url, w]));
  for (const g of googleResults) {
    if (urlMap[g.url] && urlMap[g.url].pageBody) {
      g.pageBody = urlMap[g.url].pageBody;
      if (urlMap[g.url].snippet) g.snippet = urlMap[g.url].snippet;
    }
  }
  const fetched = webSources.filter(w => w.pageBody).length;
  agentLog.push(`Step 2b: Fetched full page text from ${fetched} source(s) for deeper coverage.`);

  let agentNotes = jotExtractiveNotes(query, googleResults, ddgResults, wikiResults, papers);
  agentLog.push(`Step 3: Jotted down ${agentNotes.length} structured notes directly from retrieved sources.`);

  const noSourcesFound = papers.length === 0 && webSources.length === 0;
  const sourceQuality = papers.length > 0
    ? calculateSourceQuality(papers, false)
    : (webSources.length > 0
      ? {
          score: Math.min(92, 62 + webSources.length * 3 + fetched),
          tier: 'Multi-Site Deep Research',
          verifiedCitations: false,
          breakdown: {
            peerReview: `Google, Wikipedia, Web & Page Extracts (${webSources.length} sources)`,
            recency: 'Real-Time Web Index + Page Bodies',
            confidence: `${Math.min(92, 62 + webSources.length * 3 + fetched)}%`
          },
          metrics: { totalRetrieved: webSources.length, verifiedCount: 0, duplicateCount: 0, averageRelevance: 84 }
        }
      : calculateSourceQuality([], true));

  const researchGaps = generateResearchGaps(query, discipline, papers);
  const built = buildQuerySpecificStructure(query, wikiResults, ddgResults, googleResults, papers);
  const aiConfig = resolveAIConfig(apiKey);

  if (aiConfig) {
    try {
      const hasLiveSources = (webSources.length + papers.length) > 0;
      if (onProgress) {
        onProgress(3, hasLiveSources
          ? `Synthesizing multi-site findings with ${aiConfig.provider} (${aiConfig.model})...`
          : `Generating deep research brief with ${aiConfig.provider} (${aiConfig.model})...`);
      }
      const contextLines = hasLiveSources
        ? [
            ...webSources.map((w, i) => {
              const body = String(w.pageBody || w.snippet || '').slice(0, WEB_PAGE_MAX_CHARS);
              return `[Web ${i + 1} - ${w.sourceType}] ${w.title}\nURL: ${w.url}\nContent: ${body}`;
            }),
            ...papers.map((p, i) => `[arXiv ${i + 1}] ${p.title} (${p.year})\nAbstract: ${p.abstract || ''}`)
          ].join('\n\n')
        : 'No live web snippets were returned; generate accurate, comprehensive foundational information and notes about the topic.';

      const systemPrompt = researchSystemPrompt(query, hasLiveSources);
      const userPrompt = `Topic: "${query}"\nDiscipline: "${discipline}"\n\nSources:\n${contextLines}\n\nProduce a complete deep research JSON brief now. Include ALL key points and a topic-relevant diagram for "${query}".`;
      const aiRes = await callAI(aiConfig.key, userPrompt, systemPrompt);
      const aiText = aiRes.text || '';
      const jsStart = aiText.indexOf('{');
      const jsEnd = aiText.lastIndexOf('}');
      if (jsStart >= 0 && jsEnd > jsStart) {
        const parsed = JSON.parse(aiText.slice(jsStart, jsEnd + 1));
        if (Array.isArray(parsed.agentNotes) && parsed.agentNotes.length > 0) {
          agentNotes = parsed.agentNotes;
        }
        agentLog.push(`Step 4: Generated deep structured notes using ${aiRes.provider} (${aiRes.model}).`);
        if (onProgress) onProgress(4, `Completed ${aiRes.provider} deep multi-site research synthesis!`);
        let merged = mergeAIResult(built, parsed, query);
        if (isMetaDiagram(merged.diagram)) {
          merged.diagram = buildTopicDiagram(query, merged.concepts || built.concepts, [], wikiResults, googleResults);
        }
        const cleanWeb = webSources.map(({ pageBody, ...rest }) => rest);
        return {
          ...merged,
          topicImage: topicImage || null,
          papers,
          webSources: cleanWeb,
          agentNotes,
          agentLog,
          aiPowered: true,
          model: hasLiveSources ? `${aiRes.model} (${aiRes.provider}) + Multi-Site Research` : `${aiRes.model} (${aiRes.provider})`,
          fallbackUsed: false,
          noSourcesFound: false,
          sourceQuality: hasLiveSources ? sourceQuality : {
            score: 78,
            tier: `AI-Synthesized (${aiRes.provider})`,
            verifiedCitations: false,
            breakdown: {
              peerReview: `${aiRes.provider} (${aiRes.model})`,
              recency: 'AI Knowledge Synthesis',
              confidence: '78%'
            },
            metrics: { totalRetrieved: 0, verifiedCount: 0, duplicateCount: 0, averageRelevance: 78 }
          },
          researchGaps,
          knowledgeGraph: generateKnowledgeGraph(query, merged.concepts || built.concepts, papers),
          duplicateCount: arxivResult.duplicateCount || 0,
          verifiedCitations: papers.some(p => p.arxivConfirmed && p.verified)
        };
      }
    } catch (e) {
      agentLog.push(`Step 4: ${aiConfig.provider} API unavailable (${e.message}); used extractive multi-site note-jotting.`);
    }
  }

  if (onProgress) onProgress(4, noSourcesFound ? 'No live sources found.' : `Jotted ${agentNotes.length} notes from multi-site research.`);

  const cleanWeb = webSources.map(({ pageBody, ...rest }) => rest);
  return {
    ...built,
    topicImage: topicImage || null,
    papers,
    webSources: cleanWeb,
    agentNotes,
    agentLog,
    aiPowered: false,
    model: webSources.length > 0 ? 'ARIA Multi-Site Web Agent' : 'No Verified Sources Found',
    fallbackUsed: noSourcesFound,
    noSourcesFound,
    sourceQuality,
    researchGaps,
    knowledgeGraph: generateKnowledgeGraph(query, built.concepts, papers),
    duplicateCount: arxivResult.duplicateCount || 0,
    verifiedCitations: papers.some(p => p.arxivConfirmed && p.verified)
  };
}

module.exports = {
  searchGoogleSources,
  searchDuckDuckGo,
  searchWikipedia,
  jotExtractiveNotes,
  runWebResearchAgent
};
