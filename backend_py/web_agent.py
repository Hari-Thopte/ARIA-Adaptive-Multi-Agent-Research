# ── ARIA LIVE GOOGLE & WEB RESEARCH AGENT ──
# Searches Google (Custom Search API if configured + relevance-filtered Google News RSS),
# Wikipedia full extracts, DuckDuckGo Instant Answer, and arXiv,
# fetches top page bodies, jots structured findings, and builds query-specific research notes
# with topic-relevant architecture diagrams.

import os
import re
import json
import html as html_lib
import urllib.request
import urllib.parse
from concurrent.futures import ThreadPoolExecutor, as_completed
from backend_py.config import (
    WEB_MAX_GOOGLE, WEB_MAX_WIKI, WEB_MAX_ARXIV,
    WEB_PAGE_FETCH_TOP_N, WEB_PAGE_MAX_CHARS, WIKI_EXTRACT_CHARS
)
from backend_py.arxiv import search_arxiv_papers, calculate_source_quality
from backend_py.gaps import generate_research_gaps, generate_knowledge_graph
from backend_py.synthesis import resolve_ai_config, call_ai


def _http_get_text(url_str: str, timeout_sec: float = 8.0) -> str:
    try:
        req = urllib.request.Request(
            url_str,
            headers={'User-Agent': 'Mozilla/5.0 (compatible; ARIA-Research-Agent/2.0)'}
        )
        with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
            if getattr(resp, 'status', 200) >= 400:
                return ''
            return resp.read(450000).decode('utf-8', errors='ignore')
    except Exception:
        return ''


def _decode_xml_text(text: str) -> str:
    s = re.sub(r'<!\[CDATA\[([\s\S]*?)\]\]>', r'\1', str(text or ''))
    s = html_lib.unescape(s)
    s = re.sub(r'<[^>]*>', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


def _strip_html_to_text(raw_html: str, max_chars: int = None) -> str:
    limit = max_chars if max_chars is not None else WEB_PAGE_MAX_CHARS
    s = str(raw_html or '')
    s = re.sub(r'(?is)<(script|style|noscript|svg|iframe|template|textarea|head)[^>]*>.*?</\1>', ' ', s)
    s = re.sub(r'(?is)<(script|style|noscript|svg|iframe|template|textarea)[^>]*>.*$', ' ', s)
    s = re.sub(r'(?is)<!--.*?-->', ' ', s)
    s = re.sub(r'(?is)</?(br|p|div|li|h[1-6]|tr|td|th|section|article)[^>]*>', '\n', s)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html_lib.unescape(s)
    s = re.sub(r'[ \t]+', ' ', s)
    s = re.sub(r'\n\s*\n+', '\n', s)
    s = re.sub(r'\s+', ' ', s).strip()
    return s[:limit]


def _get_query_tokens(query: str):
    stop = {'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'what', 'how', 'why', 'when', 'where', 'are', 'was', 'about', 'explain', 'tell', 'give', 'info', 'information'}
    words = re.sub(r'[^a-z0-9\s]', ' ', str(query or '').lower()).split()
    return [w for w in words if len(w) > 2 and w not in stop]


def _is_relevant(query: str, text: str, require_majority: bool = False) -> bool:
    tokens = _get_query_tokens(query)
    if not tokens:
        return True
    hay = str(text or '').lower()
    hits = sum(1 for t in tokens if t in hay)
    if require_majority and len(tokens) >= 2:
        return hits >= max(2, (len(tokens) * 3 + 4) // 5)
    return hits >= 1


def search_google_sources(query: str, max_results: int = None):
    max_results = max_results if max_results is not None else WEB_MAX_GOOGLE
    results = []
    api_key = os.environ.get('GOOGLE_API_KEY')
    cse_id = os.environ.get('GOOGLE_CSE_ID')

    if api_key and cse_id:
        try:
            cse_url = (
                f"https://www.googleapis.com/customsearch/v1?key={urllib.parse.quote(api_key)}"
                f"&cx={urllib.parse.quote(cse_id)}&q={urllib.parse.quote(query)}&num={min(10, max_results)}"
            )
            raw = _http_get_text(cse_url)
            if raw:
                parsed = json.loads(raw)
                for item in (parsed.get('items') or [])[:max_results]:
                    results.append({
                        'title': _decode_xml_text(item.get('title', '')),
                        'url': item.get('link', ''),
                        'source': item.get('displayLink') or 'Google Search',
                        'sourceType': 'Google',
                        'published': '',
                        'snippet': _decode_xml_text(item.get('snippet', ''))[:500]
                    })
        except Exception:
            pass

    if len(results) < max_results:
        try:
            rss_url = f"https://news.google.com/rss/search?q={urllib.parse.quote(query)}&hl=en-US&gl=US&ceid=US:en"
            xml = _http_get_text(rss_url)
            if xml and '<item>' in xml:
                for item in xml.split('<item>')[1:max_results * 3 + 1]:
                    if len(results) >= max_results:
                        break
                    t_m = re.search(r'<title>([\s\S]*?)</title>', item, re.I)
                    l_m = re.search(r'<link>([\s\S]*?)</link>', item, re.I)
                    d_m = re.search(r'<description>([\s\S]*?)</description>', item, re.I)
                    p_m = re.search(r'<pubDate>([\s\S]*?)</pubDate>', item, re.I)
                    s_m = re.search(r'<source[^>]*>([\s\S]*?)</source>', item, re.I)

                    title = _decode_xml_text(t_m.group(1) if t_m else '')
                    link = (l_m.group(1) if l_m else '').strip()
                    snippet = _decode_xml_text(d_m.group(1) if d_m else '')
                    source = _decode_xml_text(s_m.group(1) if s_m else 'Google Search')
                    published = _decode_xml_text(p_m.group(1) if p_m else '')

                    if title and re.match(r'^https?://', link, re.I) and _is_relevant(query, f"{title} {snippet}"):
                        is_noise = bool(re.search(r'\b(movie|movies|thriller|netflix|box office|trailer|season \d+|masterpiece|horror)\b', title, re.I)) and \
                                   not bool(re.search(r'\b(movie|movies|film|cinema|netflix|thriller|tv)\b', query, re.I))
                        if not is_noise:
                            results.append({
                                'title': title,
                                'url': link,
                                'source': source,
                                'sourceType': 'Google',
                                'published': published,
                                'snippet': (snippet if snippet and snippet != title else f"{title} — {source}")[:500]
                            })
        except Exception:
            pass

    return results


def _extract_core_topic(query: str) -> str:
    q = re.sub(r'[?!.]+$', '', str(query or '').strip()).strip()
    q = re.sub(r'^(what is|what are|what was|what were|how does|how do|how did|how to|why does|why do|why is|why are|explain|define|describe|tell me about|who is|who was|when did)\s+', '', q, flags=re.I).strip()
    q = re.sub(r'\s+(work|works|function|meaning|definition)$', '', q, flags=re.I).strip()
    return q or str(query or '').strip()


def search_duckduckgo(query: str):
    results = []
    core = _extract_core_topic(query)
    for q in list(dict.fromkeys([core, query])):
        try:
            ddg_url = f"https://api.duckduckgo.com/?q={urllib.parse.quote(q)}&format=json&no_html=1&skip_disambig=1"
            raw = _http_get_text(ddg_url, 5.0)
            if raw:
                parsed = json.loads(raw)
                if parsed.get('AbstractText') and parsed.get('AbstractURL'):
                    results.append({
                        'title': parsed.get('Heading') or q,
                        'url': parsed['AbstractURL'],
                        'source': parsed.get('AbstractSource') or 'DuckDuckGo Instant Answer',
                        'sourceType': 'Web',
                        'published': '',
                        'snippet': re.sub(r'\s+', ' ', parsed['AbstractText']).strip()[:1200]
                    })
                for rel in (parsed.get('RelatedTopics') or [])[:4]:
                    if not isinstance(rel, dict):
                        continue
                    text = rel.get('Text') or ''
                    url = rel.get('FirstURL') or ''
                    if text and url and _is_relevant(query, text):
                        results.append({
                            'title': text.split(' - ')[0][:120] if ' - ' in text else text[:120],
                            'url': url,
                            'source': 'DuckDuckGo Related',
                            'sourceType': 'Web',
                            'published': '',
                            'snippet': re.sub(r'\s+', ' ', text).strip()[:800]
                        })
                if results:
                    break
        except Exception:
            pass
    # Deduplicate by URL
    seen = set()
    uniq = []
    for r in results:
        u = r.get('url') or ''
        if u and u not in seen:
            seen.add(u)
            uniq.append(r)
    return uniq


def search_wikipedia(query: str, max_results: int = None):
    max_results = max_results if max_results is not None else WEB_MAX_WIKI
    results = []
    core = _extract_core_topic(query)
    try:
        wiki_url = (
            "https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=extracts|info&inprop=url"
            f"&explaintext=1&exchars={WIKI_EXTRACT_CHARS}&titles={urllib.parse.quote(core)}&format=json"
        )
        raw = _http_get_text(wiki_url)
        pages = []
        if raw:
            parsed = json.loads(raw)
            pages = [p for p in (parsed.get('query') or {}).get('pages', {}).values() if not p.get('missing') and p.get('extract')]
        if not pages:
            wiki_url = (
                "https://en.wikipedia.org/w/api.php?action=query&prop=extracts|info&inprop=url"
                f"&explaintext=1&exchars={WIKI_EXTRACT_CHARS}&generator=search&gsrsearch={urllib.parse.quote(core)}"
                f"&gsrlimit={max_results}&format=json"
            )
            raw = _http_get_text(wiki_url)
            if raw:
                parsed = json.loads(raw)
                pages = list((parsed.get('query') or {}).get('pages', {}).values())
                pages.sort(key=lambda p: p.get('index', 0))
        for p in pages[:max_results]:
            if p.get('title') and p.get('extract'):
                title = p['title']
                results.append({
                    'title': title,
                    'url': p.get('fullurl') or f"https://en.wikipedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}",
                    'source': 'Wikipedia',
                    'sourceType': 'Wikipedia',
                    'published': '',
                    'snippet': re.sub(r'\s+', ' ', p['extract']).strip()
                })
    except Exception:
        pass
    return results


def enrich_sources_with_page_bodies(sources, query: str, top_n: int = None):
    """Fetch full page text for top URLs so synthesis is not limited to snippets."""
    top_n = top_n if top_n is not None else WEB_PAGE_FETCH_TOP_N
    candidates = []
    for s in sources:
        url = s.get('url') or ''
        if not re.match(r'^https?://', url, re.I):
            continue
        # Skip already-long wiki extracts and non-article noise
        if s.get('sourceType') == 'Wikipedia' and len(s.get('snippet') or '') > 1500:
            continue
        if re.search(r'(google\.com/search|news\.google\.com/|youtube\.com|twitter\.com|x\.com|facebook\.com)', url, re.I):
            continue
        candidates.append(s)
        if len(candidates) >= top_n:
            break

    def _fetch_one(src):
        raw = _http_get_text(src['url'], 7.0)
        text = _strip_html_to_text(raw, WEB_PAGE_MAX_CHARS)
        if len(text) < 200 or not _is_relevant(query, text[:2000]):
            return src, None
        return src, text

    if not candidates:
        return sources

    with ThreadPoolExecutor(max_workers=min(4, len(candidates))) as pool:
        futures = {pool.submit(_fetch_one, s): s for s in candidates}
        for fut in as_completed(futures):
            try:
                src, body = fut.result()
                if body:
                    # Keep a short snippet for UI cards; stash full body for AI context
                    if len(src.get('snippet') or '') < 80:
                        src['snippet'] = body[:500]
                    src['pageBody'] = body
            except Exception:
                pass
    return sources


def _is_prose_sentence(s: str) -> bool:
    if not s or len(s) < 30 or len(s) > 600:
        return False
    if re.search(r'("use strict"|SPDX-License-Identifier|Copyright\s+\d{4}|Copyright\s+Google|function\s*\(|window\.|document\.|this\.default_|\|\|\{\}|===|!==|=>|/\*|\*/|@media|@keyframes)', s, re.I):
        return False
    if re.search(r'[{}]', s) or (re.search(r';\s*[a-z_$]', s, re.I) and '=' in s):
        return False
    words = s.split()
    if len(words) < 5:
        return False
    if any(len(w) > 45 and not re.match(r'^https?://', w, re.I) for w in words):
        return False
    alpha_count = sum(1 for ch in s if ch.isalpha())
    return (alpha_count / len(s)) >= 0.55


def _split_sentences(text: str):
    cleaned = re.sub(r'==+[^=]+==+', ' ', str(text or ''))
    cleaned = re.sub(r'\s+', ' ', cleaned).strip()
    return [s.strip() for s in re.split(r'(?<=[.!?])\s+', cleaned) if _is_prose_sentence(s.strip())]


def _term_from_sentence(sentence: str, fallback: str):
    s = str(sentence or '').strip()
    clean_s = re.sub(r'\s*\([^)]*\)', '', s).strip()
    stop_tail = {'is', 'are', 'was', 'were', 'be', 'been', 'a', 'an', 'the', 'by', 'of', 'in', 'to', 'for', 'with', 'on', 'at', 'from', 'as', 'once', 'that', 'which', 'and', 'or', 'its', 'it'}

    def _tidy(raw: str) -> str:
        words = re.sub(r'[,:;.!?]+$', '', str(raw or '')).strip().split()
        while len(words) > 1 and words[-1].lower() in stop_tail:
            words.pop()
        out = ' '.join(words[:5])
        return out[0].upper() + out[1:] if len(out) >= 3 else ''

    if re.match(r'^(It|This|They)\s+', clean_s, re.I):
        m_after = re.match(r'^(?:It|This|They)\s+(?:can be seen as|is|are|was|were|refers to|uses|provides)\s+(?:an?\s+|the\s+)?([^,.]{4,48})', clean_s, re.I)
        if m_after:
            t = _tidy(m_after.group(1))
            if t:
                return t

    m = re.match(r'^([A-Z0-9][A-Za-z0-9*\'"\s\-–—/]{1,48}?)(?:\s+(?:is|are|was|were|can be|achieves|terminates|finds|uses|provides|requires|solves|extends|means|refers to)\b|\s*[,—:])', clean_s)
    if m:
        subj = re.sub(r'^(?:One major|In practical|In many|Given a|Given an|The|A|An)\s+', '', m.group(1).strip(), flags=re.I)
        t = _tidy(subj)
        if t:
            return t

    t = _tidy(' '.join(clean_s.split()[:5]))
    return t or fallback


def jot_extractive_notes(query, google_results, ddg_results, wiki_results, papers):
    notes = []
    for w in wiki_results:
        sents = _split_sentences(w.get('snippet', ''))
        if sents:
            notes.append({
                'heading': f"Overview: {w['title']}",
                'bullet': ' '.join(sents[:3]),
                'sourceTitle': w['title'],
                'sourceUrl': w['url'],
                'sourceType': 'Wikipedia'
            })
        if len(sents) > 3:
            notes.append({
                'heading': f"Key Details: {w['title']}",
                'bullet': ' '.join(sents[3:7]),
                'sourceTitle': w['title'],
                'sourceUrl': w['url'],
                'sourceType': 'Wikipedia'
            })
        if len(sents) > 7:
            notes.append({
                'heading': f"Further Context: {w['title']}",
                'bullet': ' '.join(sents[7:11]),
                'sourceTitle': w['title'],
                'sourceUrl': w['url'],
                'sourceType': 'Wikipedia'
            })

    for d in ddg_results:
        notes.append({
            'heading': f"Quick Answer: {d['title']}",
            'bullet': d['snippet'],
            'sourceTitle': d['source'],
            'sourceUrl': d['url'],
            'sourceType': 'Web'
        })

    for g in google_results[:8]:
        body = g.get('pageBody') or ''
        bullet = g.get('snippet') or g.get('title') or ''
        if body:
            extra = ' '.join(_split_sentences(body)[:2])
            if extra and extra not in bullet:
                bullet = f"{bullet} {extra}".strip() if len(bullet) > 20 else extra
        notes.append({
            'heading': g.get('source') or 'Google Result',
            'bullet': bullet[:900],
            'sourceTitle': g['title'],
            'sourceUrl': g['url'],
            'sourceType': 'Google'
        })

    for p in (papers or [])[:5]:
        sents = _split_sentences(p.get('abstract', ''))
        first_sent = ' '.join(sents[:2]) if sents else p.get('title', '')
        notes.append({
            'heading': f"Academic Paper ({p.get('year', 2024)})",
            'bullet': f"{p.get('title', '')} — {first_sent}",
            'sourceTitle': p.get('title', ''),
            'sourceUrl': p.get('link', ''),
            'sourceType': 'arXiv'
        })
    return notes


def _is_meta_diagram(diagram) -> bool:
    if not isinstance(diagram, dict):
        return True
    blob = ' '.join([
        str(diagram.get('sectionTitle') or ''),
        str(diagram.get('bottleTitle') or ''),
        str(diagram.get('sectionDesc') or ''),
        str(diagram.get('formulaBadge') or '')
    ])
    return bool(re.search(r'Topic Map|ARIA Web Agent|Live knowledge synthesis|LIVE AGENT SUMMARY', blob, re.I))


def _build_topic_diagram(query, concepts, all_sents, wiki_results, google_results, papers):
    return None  # no real structure known: show nothing


def _build_query_structure(query, wiki_results, ddg_results, google_results, papers):
    all_sents = []
    for w in wiki_results:
        all_sents.extend(_split_sentences(w.get('snippet', '')))
    for d in ddg_results:
        all_sents.extend(_split_sentences(d.get('snippet', '')))
    for g in google_results:
        body = g.get('pageBody') or g.get('snippet') or ''
        all_sents.extend(_split_sentences(body)[:3])

    # Deduplicate near-identical sentences
    deduped = []
    seen_prefix = set()
    for s in all_sents:
        key = s[:60].lower()
        if key not in seen_prefix:
            seen_prefix.add(key)
            deduped.append(s)
    all_sents = deduped

    if all_sents:
        overview_p1 = f'<strong>{query}:</strong> {" ".join(all_sents[:3])}'
    elif google_results:
        summary = '; '.join(f"{g['title']} ({g['source']})" for g in google_results[:3])
        overview_p1 = f'<strong>Live Google Search Results for "{query}":</strong> {summary}.'
    else:
        overview_p1 = f'No live web or academic sources could be retrieved for "{query}".'

    if len(all_sents) > 3:
        overview_p2 = ' '.join(all_sents[3:7])
    elif google_results:
        titles_html = ' · '.join(f"<em>{g['title']}</em>" for g in google_results[:3])
        extra = f" Supported by {len(papers)} relevant arXiv paper(s)." if papers else ""
        overview_p2 = f"Additional Google-indexed findings: {titles_html}.{extra}"
    elif papers:
        overview_p2 = f"Supported by {len(papers)} relevant arXiv paper(s): {papers[0].get('title', '')}."
    else:
        overview_p2 = "Try refining your query or checking network connectivity."

    if all_sents:
        key_concept = f"<strong>{query}:</strong> {all_sents[0]}"
    elif google_results:
        key_concept = f"<strong>{query}:</strong> {google_results[0]['title']} ({google_results[0]['source']})"
    else:
        key_concept = f"<strong>{query}</strong>"

    concepts = []
    for i, s in enumerate(all_sents[:10]):
        concepts.append({
            'term': _term_from_sentence(s, f'Key Point {i + 1}'),
            'def': s
        })
    if not concepts:
        for g in google_results[:6]:
            concepts.append({'term': g.get('source') or 'Google Source', 'def': g.get('title', '')})
    if not concepts:
        concepts.append({'term': query, 'def': f'Inquiry topic: {query}'})

    pathway = [
        {'step': 1, 'title': f'Define core fundamentals of "{query}"', 'tag': 'Overview', 'week': 'Step 1'},
        {'step': 2, 'title': f'Review reference summary: "{wiki_results[0]["title"]}"' if wiki_results else f'Survey primary web sources on "{query}"', 'tag': 'Background', 'week': 'Step 2'},
        {'step': 3, 'title': f'Examine recent coverage: "{google_results[0]["title"][:70]}"' if google_results else f'Analyze key mechanisms of "{query}"', 'tag': 'Current', 'week': 'Step 3'},
        {'step': 4, 'title': f'Compare mechanisms & constraints of "{query}"', 'tag': 'Analysis', 'week': 'Step 4'},
        {'step': 5, 'title': f'Read academic paper: "{papers[0]["title"][:70]}"' if papers else 'Cross-check claims across retrieved sources', 'tag': 'Deep Dive', 'week': 'Step 5'}
    ]

    assessment = [
        f"What is the core definition and purpose of {query}?",
        f"What are the main mechanisms or components of {query} described in the retrieved sources?",
        f"How do the key concepts of {query} relate to each other?",
        f"How do recent findings or developments relate to {query}?",
        f"What open questions or limitations remain around {query}?"
    ]

    flashcards = [{'term': c['term'], 'def': c['def']} for c in concepts[:8]]
    diagram = _build_topic_diagram(query, concepts, all_sents, wiki_results, google_results, papers)
    tags = list(dict.fromkeys(_get_query_tokens(query)[:6] + ['deep-research', 'multi-source']))

    def _pick(pattern, fallback_list=None):
        hits = [s for s in all_sents if re.search(pattern, s, re.I)]
        chosen = hits if hits else (fallback_list or [])
        return ' '.join(chosen[:3])

    lit_papers = []
    for p in (papers or [])[:5]:
        abs_sents = _split_sentences(p.get('abstract', ''))
        abs_first = abs_sents[0] if abs_sents else ''
        lit_papers.append(
            f"{p.get('authors') or 'Authors'} ({p.get('year') or 'n.d.'}) in \"{p.get('title', '')}\""
            + (f": {abs_first}" if abs_first else '.')
        )
    lit_web = [f"{s.get('title', '')} ({s.get('source') or s.get('sourceType') or 'Web'})" for s in (wiki_results + google_results)[:3]]
    if lit_papers:
        lit_review = "Prior academic literature retrieved from arXiv highlights several key works:\n" + "\n".join(lit_papers)
        if lit_web:
            lit_review += f"\nSupplementary reference coverage includes: {'; '.join(lit_web)}."
    elif lit_web:
        lit_review = f"No matching arXiv preprints were retrieved; primary reference and web literature includes: {'; '.join(lit_web)}."
    else:
        lit_review = f"No external literature records were retrieved for {query}."

    intro_fallback = re.sub(r'<[^>]+>', '', overview_p1)
    bg_fallback = re.sub(r'<[^>]+>', '', overview_p2)
    paper = {
        'abstract': f"{' '.join(all_sents[:2]) if all_sents else f'This brief examines {query}.'} Drawing on {len(wiki_results) + len(ddg_results) + len(google_results)} web/reference sources and {len(papers or [])} arXiv paper(s), it synthesizes core principles, literature findings, practical applications, and open limitations.",
        'introduction': ' '.join(all_sents[:3]) or intro_fallback,
        'background': ' '.join(all_sents[3:6]) or bg_fallback,
        'literatureReview': lit_review,
        'methodology': _pick(r'\b(algorithm|method|approach|heuristic|step|process|function|mechanism|calculat|search|extend)\b', all_sents[4:7]),
        'analysis': _pick(r'\b(complexity|performance|optimal|efficient|complete|trade-?off|outperform|better|space|time|O\()\b', all_sents[6:9]),
        'applications': _pick(r'\b(applic|routing|navigation|system|game|robot|industry|used in|practical|real-world|domain)\b', [f"{g.get('title', '')}: {g.get('snippet', '')}" for g in google_results[:3]]),
        'limitations': _pick(r'\b(drawback|limit|challeng|memory|cost|bottleneck|risk|constraint|however|issue)\b', [f"Key open questions around {query} include scalability, trade-offs under real-world constraints, and empirical validation across diverse benchmarks."]),
        'conclusion': f"In summary, {query} provides a structured foundation for addressing problems in its domain. {all_sents[0] if all_sents else ''} Future work and deeper study should focus on {', '.join(q.lower().rstrip('?') for q in assessment[1:3])}."
    }

    return {
        'overviewP1': overview_p1,
        'overviewP2': overview_p2,
        'keyConcept': key_concept,
        'tags': tags,
        'concepts': concepts,
        'pathway': pathway,
        'assessment': assessment,
        'flashcards': flashcards,
        'diagram': diagram,
        'paper': paper
    }


def search_topic_image(query: str):
    core = _extract_core_topic(query)
    api_key = os.environ.get('GOOGLE_API_KEY', '').strip()
    cse_id = os.environ.get('GOOGLE_CSE_ID', '').strip()

    # 1. Google Custom Search Image API (when configured)
    if api_key and cse_id:
        try:
            url = (
                f"https://www.googleapis.com/customsearch/v1?key={urllib.parse.quote(api_key)}"
                f"&cx={urllib.parse.quote(cse_id)}&q={urllib.parse.quote(core + ' diagram')}"
                "&searchType=image&num=4&safe=active"
            )
            raw = _http_get_text(url, 5.0)
            if raw:
                parsed = json.loads(raw)
                for item in parsed.get('items') or []:
                    link = item.get('link', '')
                    if link.startswith(('http://', 'https://')) and not re.search(r'\.svg(\?|$)', link, re.I):
                        return {
                            'url': link,
                            'title': item.get('title') or f'{core} diagram',
                            'source': item.get('displayLink') or 'Google Images',
                            'sourceUrl': (item.get('image') or {}).get('contextLink') or link
                        }
        except Exception:
            pass

    # 2. Wikipedia canonical article main image
    try:
        wiki_img_url = (
            "https://en.wikipedia.org/w/api.php?action=query&redirects=1"
            "&prop=pageimages|info&inprop=url&piprop=original|thumbnail&pithumbsize=1200"
            f"&titles={urllib.parse.quote(core)}&format=json"
        )
        raw = _http_get_text(wiki_img_url, 5.0)
        if raw:
            parsed = json.loads(raw)
            pages = [p for p in (parsed.get('query') or {}).get('pages', {}).values() if not p.get('missing')]
            for p in pages:
                img_src = (p.get('thumbnail') or {}).get('source') or (p.get('original') or {}).get('source')
                if img_src and img_src.startswith(('http://', 'https://')):
                    title = p.get('title') or core
                    return {
                        'url': img_src,
                        'title': title,
                        'source': 'Wikipedia / Wikimedia Commons',
                        'sourceUrl': p.get('fullurl') or f"https://en.wikipedia.org/wiki/{urllib.parse.quote(title.replace(' ', '_'))}"
                    }
    except Exception:
        pass

    # 3. Wikimedia Commons diagram search (free fallback)
    try:
        commons_url = (
            "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6"
            f"&gsrsearch={urllib.parse.quote(core + ' diagram')}&gsrlimit=4"
            "&prop=imageinfo&iiprop=url|mime&iiurlwidth=1200&format=json"
        )
        raw = _http_get_text(commons_url, 5.0)
        if raw:
            parsed = json.loads(raw)
            pages = list((parsed.get('query') or {}).get('pages', {}).values())
            pages.sort(key=lambda p: p.get('index', 0))
            for p in pages:
                info = (p.get('imageinfo') or [{}])[0]
                img_src = info.get('thumburl') or info.get('url')
                mime = info.get('mime', 'image/')
                if img_src and img_src.startswith(('http://', 'https://')) and mime.startswith('image/'):
                    clean_title = re.sub(r'\.[^.]+$', '', re.sub(r'^File:', '', p.get('title') or core, flags=re.I))
                    return {
                        'url': img_src,
                        'title': clean_title,
                        'source': 'Wikimedia Commons',
                        'sourceUrl': info.get('descriptionurl') or img_src
                    }
    except Exception:
        pass

    return None


def _research_system_prompt(query: str, has_live_sources: bool) -> str:
    grounding_rule = (
        f'Answer ONLY about "{query}" using the provided multi-site sources (Google, Wikipedia, DuckDuckGo, page extracts, arXiv) '
        f'plus your verified knowledge to clarify, structure, and complete missing key points. Prefer source-backed claims; note uncertainty when sources conflict.'
        if has_live_sources
        else f'Answer ONLY about "{query}" with accurate, factual, comprehensive information and structured notes.'
    )
    return f"""You are ARIA, an elite multi-site research agent (comparable in depth to top AI research assistants).
{grounding_rule}

Requirements:
1) Cover ALL major key points for "{query}": definition, how it works, components, types/variants, applications, benefits, limitations, comparisons, recent developments, and open questions when relevant.
2) Produce 8–12 distinct concepts (no "Point 1/2" labels). Each def must be a substantive 1–3 sentence explanation.
3) Produce 10–16 agentNotes bullets that are topic findings (not process narration), each tied to a real source URL when available.
4) diagram MUST describe TOPIC mechanics/architecture for "{query}" — NEVER a search pipeline, agent workflow, "Topic Map", or "ARIA Web Agent".
5) Use concrete labels for boxes/venns that a student would recognize as parts of "{query}".
6) Return ONLY valid JSON with no markdown fences:

{{
  "overviewP1": "Deep contextual paragraph on what {query} is and why it matters",
  "overviewP2": "Technical/operational paragraph: mechanisms, components, constraints, and real-world use",
  "keyConcept": "Precise one-sentence core takeaway for {query}",
  "agentNotes": [{{"heading": "Key finding title", "bullet": "Detailed finding", "sourceTitle": "Source", "sourceUrl": "https://...", "sourceType": "Google|Wikipedia|Web|arXiv|AI"}}],
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "diagram": {{
  "sectionTitle": "short title","sectionDesc": "1 sentence","note": "Draw the real structure or process of THIS topic: 3-8 nodes in order, concrete names. Use null for diagram.nodes if a diagram adds nothing. Fill formulaMathHtml only with an established equation of this topic (HTML sub/sup, no LaTeX); otherwise empty string. Never invent one.",
  "nodes": [{{"label": "component or step","detail": "few words","edge": "label of arrow to next node"}}],
  "formulaTitle": "","formulaMathHtml": ""
  }},
  "paper": {{"abstract": "200-250 word abstract","introduction": "4 paragraphs: problem, context, scope","background": "4 paragraphs: definitions, theory, related approaches","literatureReview": "3 paragraphs: synthesis of prior academic papers and key studies","methodology": "4 paragraphs: how it works step by step, with a worked example","analysis": "4 paragraphs: trade-offs, complexity, comparison","applications": "3 paragraphs: real uses","limitations": "2 paragraphs, plus open problems","conclusion": "2 paragraphs"}},
  "concepts": [{{"term": "Named concept", "def": "Detailed definition"}}],
  "pathway": [{{"step": 1, "title": "Learning milestone", "tag": "Stage", "week": "Step 1"}}],
  "assessment": ["Question 1", "Question 2", "Question 3", "Question 4", "Question 5"],
  "flashcards": [{{"term": "Term", "def": "Concise revision definition"}}]
}}"""


def _merge_ai_result(built, parsed, query: str):
    merged = {**built, **{k: v for k, v in parsed.items() if v is not None}}
    if built.get('paper') or isinstance(parsed.get('paper'), dict):
        merged['paper'] = {**(built.get('paper') or {}), **(parsed.get('paper') if isinstance(parsed.get('paper'), dict) else {})}
    concepts = merged.get('concepts') or built.get('concepts') or []
    ai_diag = parsed.get('diagram') if isinstance(parsed.get('diagram'), dict) else None
    if ai_diag and not _is_meta_diagram(ai_diag):
        merged['diagram'] = ai_diag
    else:
        merged['diagram'] = _build_topic_diagram(query, concepts, [], [], [], [])
    if isinstance(merged.get('concepts'), list) and len(merged['concepts']) < 4:
        merged['concepts'] = (merged['concepts'] + built.get('concepts', []))[:12]
    return merged


def run_web_research_agent(film, query, mode, api_key=None, on_progress=None):
    discipline = (film or {}).get('discipline') or (film or {}).get('category') or 'General Research'
    agent_log = []

    if on_progress:
        on_progress(1, f'Agent searching Google, Wikipedia & DuckDuckGo for "{query}"...')
    agent_log.append(f'Step 1: Dispatched live Google, Wikipedia, DuckDuckGo, and arXiv searches for "{query}".')

    google_results = search_google_sources(query, WEB_MAX_GOOGLE)
    ddg_results = search_duckduckgo(query)
    wiki_results = search_wikipedia(query, WEB_MAX_WIKI)
    arxiv_result = search_arxiv_papers(query, WEB_MAX_ARXIV, discipline)
    topic_image = search_topic_image(query)
    papers = arxiv_result.get('papers', [])
    web_sources = wiki_results + ddg_results + google_results
    agent_log.append(
        f'Step 2: Collected {len(google_results)} Google, {len(wiki_results)} Wikipedia, '
        f'{len(ddg_results)} DuckDuckGo, and {len(papers)} arXiv result(s).'
    )

    if on_progress:
        on_progress(2, f'Reading full pages from top sources and jotting key findings...')
    web_sources = enrich_sources_with_page_bodies(web_sources, query, WEB_PAGE_FETCH_TOP_N)
    # Keep google list in sync with enriched bodies
    url_to_src = {w.get('url'): w for w in web_sources if w.get('url')}
    for g in google_results:
        if g.get('url') in url_to_src and url_to_src[g['url']].get('pageBody'):
            g['pageBody'] = url_to_src[g['url']]['pageBody']
            if url_to_src[g['url']].get('snippet'):
                g['snippet'] = url_to_src[g['url']]['snippet']
    fetched = sum(1 for w in web_sources if w.get('pageBody'))
    agent_log.append(f'Step 2b: Fetched full page text from {fetched} source(s) for deeper coverage.')

    agent_notes = jot_extractive_notes(query, google_results, ddg_results, wiki_results, papers)
    agent_log.append(f'Step 3: Jotted down {len(agent_notes)} structured notes directly from retrieved sources.')

    no_sources_found = len(papers) == 0 and len(web_sources) == 0
    if papers:
        source_quality = calculate_source_quality(papers, False)
    elif web_sources:
        sc = min(92, 62 + len(web_sources) * 3 + fetched)
        source_quality = {
            'score': sc,
            'tier': 'Multi-Site Deep Research',
            'verifiedCitations': False,
            'breakdown': {
                'peerReview': f'Google, Wikipedia, Web & Page Extracts ({len(web_sources)} sources)',
                'recency': 'Real-Time Web Index + Page Bodies',
                'confidence': f'{sc}%'
            },
            'metrics': {'totalRetrieved': len(web_sources), 'verifiedCount': 0, 'duplicateCount': 0, 'averageRelevance': 84}
        }
    else:
        source_quality = calculate_source_quality([], True)

    research_gaps = generate_research_gaps(query, discipline, papers)
    built = _build_query_structure(query, wiki_results, ddg_results, google_results, papers)
    built['_query'] = query
    ai_config = resolve_ai_config(api_key)

    if ai_config:
        try:
            has_live_sources = (len(web_sources) + len(papers)) > 0
            if on_progress:
                on_progress(
                    3,
                    f"Synthesizing multi-site findings with {ai_config['provider']} ({ai_config['model']})..."
                    if has_live_sources
                    else f"Generating deep research brief with {ai_config['provider']} ({ai_config['model']})..."
                )

            def _src_block(i, w):
                body = w.get('pageBody') or w.get('snippet') or ''
                # Cap per-source context to keep prompt bounded
                body = body[:WEB_PAGE_MAX_CHARS]
                return f"[Web {i+1} - {w['sourceType']}] {w['title']}\nURL: {w['url']}\nContent: {body}"

            context_lines = (
                '\n\n'.join(
                    [_src_block(i, w) for i, w in enumerate(web_sources)] +
                    [f"[arXiv {i+1}] {p['title']} ({p['year']})\nAbstract: {p.get('abstract', '')}" for i, p in enumerate(papers)]
                )
                if has_live_sources
                else 'No live web snippets were returned; generate accurate, comprehensive foundational information and notes about the topic.'
            )
            system_prompt = _research_system_prompt(query, has_live_sources)
            user_prompt = (
                f'Topic: "{query}"\nDiscipline: "{discipline}"\n\nSources:\n{context_lines}\n\n'
                f'Produce a complete deep research JSON brief now. Include ALL key points and a topic-relevant diagram for "{query}".'
            )
            ai_res = call_ai(ai_config['key'], user_prompt, system_prompt)
            ai_text = ai_res.get('text', '')
            js_start = ai_text.find('{')
            js_end = ai_text.rfind('}')
            if js_start >= 0 and js_end > js_start:
                parsed = json.loads(ai_text[js_start:js_end + 1])
                if isinstance(parsed.get('agentNotes'), list) and parsed['agentNotes']:
                    agent_notes = parsed['agentNotes']
                agent_log.append(f"Step 4: Generated deep structured notes using {ai_res['provider']} ({ai_res['model']}).")
                if on_progress:
                    on_progress(4, f"Completed {ai_res['provider']} deep multi-site research synthesis!")
                merged = _merge_ai_result(built, parsed, query)
                merged.pop('_query', None)
                if _is_meta_diagram(merged.get('diagram')):
                    merged['diagram'] = _build_topic_diagram(
                        query, merged.get('concepts') or built['concepts'], [], wiki_results, google_results, papers
                    )
                sq = source_quality if has_live_sources else {
                    'score': 78,
                    'tier': f"AI-Synthesized ({ai_res['provider']})",
                    'verifiedCitations': False,
                    'breakdown': {
                        'peerReview': f"{ai_res['provider']} ({ai_res['model']})",
                        'recency': 'AI Knowledge Synthesis',
                        'confidence': '78%'
                    },
                    'metrics': {'totalRetrieved': 0, 'verifiedCount': 0, 'duplicateCount': 0, 'averageRelevance': 78}
                }
                # Strip pageBody from stored sources (keep UI snippets lean)
                clean_web = [{k: v for k, v in w.items() if k != 'pageBody'} for w in web_sources]
                return {
                    **merged,
                    'topicImage': topic_image,
                    'papers': papers,
                    'webSources': clean_web,
                    'agentNotes': agent_notes,
                    'agentLog': agent_log,
                    'aiPowered': True,
                    'model': f"{ai_res['model']} ({ai_res['provider']}) + Multi-Site Research" if has_live_sources else f"{ai_res['model']} ({ai_res['provider']})",
                    'fallbackUsed': False,
                    'noSourcesFound': False,
                    'sourceQuality': sq,
                    'researchGaps': research_gaps,
                    'knowledgeGraph': generate_knowledge_graph(query, merged.get('concepts', []), papers),
                    'duplicateCount': arxiv_result.get('duplicateCount', 0),
                    'verifiedCitations': any(p.get('arxivConfirmed') and p.get('verified') for p in papers)
                }
        except Exception as e:
            agent_log.append(f"Step 4: {ai_config['provider']} API unavailable ({e}); used extractive multi-site note-jotting.")

    if on_progress:
        on_progress(4, 'No live sources found.' if no_sources_found else f'Jotted {len(agent_notes)} notes from multi-site research.')

    built.pop('_query', None)
    clean_web = [{k: v for k, v in w.items() if k != 'pageBody'} for w in web_sources]
    return {
        **built,
        'topicImage': topic_image,
        'papers': papers,
        'webSources': clean_web,
        'agentNotes': agent_notes,
        'agentLog': agent_log,
        'aiPowered': False,
        'model': 'ARIA Multi-Site Web Agent' if web_sources else 'No Verified Sources Found',
        'fallbackUsed': no_sources_found,
        'noSourcesFound': no_sources_found,
        'sourceQuality': source_quality,
        'researchGaps': research_gaps,
        'knowledgeGraph': generate_knowledge_graph(query, built.get('concepts', []), papers),
        'duplicateCount': arxiv_result.get('duplicateCount', 0),
        'verifiedCitations': any(p.get('arxivConfirmed') and p.get('verified') for p in papers)
    }
