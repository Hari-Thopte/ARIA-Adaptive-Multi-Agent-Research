# ── CITATION FORMATTERS & HTML/RECORD SANITIZERS ──
import re
import html

def make_bib_key(first_author, year, title):
    parts = (first_author or 'author').strip().split()
    last = re.sub(r'[^a-z]', '', parts[-1].lower()) if parts else 'author'
    words = [w for w in (title or 'paper').strip().split() if len(w) > 3]
    tw = re.sub(r'[^a-z]', '', (words[0] if words else 'article').lower())
    return f"{last or 'aria'}{year or '2024'}{tw}"

def escape_bibtex(text):
    s = str(text or '').replace('\\', '\\textbackslash{}')
    return re.sub(r'([{}&%$#_])', r'\\\1', s).strip()

def format_bibtex(paper):
    authors_list = paper.get('authorsList') or []
    cite_key = paper.get('citationKey') or make_bib_key(authors_list[0] if authors_list else paper.get('authors'), paper.get('year'), paper.get('title'))
    authors_bib = ' and '.join(authors_list) if authors_list else (paper.get('authors') or 'ARIA Academic Consortium')
    clean_title = escape_bibtex(paper.get('title') or '')
    clean_authors = escape_bibtex(authors_bib)
    clean_arxiv = escape_bibtex(paper.get('arxivId') or 'abs')
    return (
        f"@article{{{cite_key},\n"
        f"  author = {{{clean_authors}}},\n"
        f"  title = {{{{{clean_title}}}}},\n"
        f"  journal = {{arXiv preprint arXiv:{clean_arxiv}}},\n"
        f"  year = {{{paper.get('year') or 2024}}},\n"
        f"  eprint = {{{paper.get('arxivId') or ''}}},\n"
        f"  archivePrefix = {{arXiv}},\n"
        f"  primaryClass = {{{paper.get('primaryCategory') or 'cs.AI'}}},\n"
        f"  url = {{{paper.get('link') or 'https://arxiv.org'}}}\n"
        f"}}"
    )

def format_apa(paper):
    authors_list = paper.get('authorsList') or []
    if authors_list:
        formatted = []
        for a in authors_list:
            parts = a.strip().split()
            if parts:
                last = parts[-1]
                initials = ' '.join(p[0].upper() + '.' for p in parts[:-1])
                formatted.append(f"{last}, {initials}" if initials else last)
        author_str = ', '.join(formatted)
    else:
        author_str = paper.get('authors') or 'ARIA Academic Consortium'
    return f"{author_str} ({paper.get('year') or 2024}). {paper.get('title') or ''}. arXiv preprint arXiv:{paper.get('arxivId') or ''}. {paper.get('link') or ''}"


# ── STORED XSS HARDENING & SANITIZATION ──
def strip_html_tags(text):
    if not isinstance(text, str):
        return ""
    return re.sub(r'<[^>]*>', '', text).strip()

def sanitize_safe_html(text):
    if not isinstance(text, str):
        return ""
    escaped = html.escape(text, quote=True)
    for tag in ('strong', 'b', 'em', 'i', 'code'):
        escaped = re.sub(rf'&lt;{tag}&gt;', f'<{tag}>', escaped, flags=re.IGNORECASE)
        escaped = re.sub(rf'&lt;/{tag}&gt;', f'</{tag}>', escaped, flags=re.IGNORECASE)
    escaped = re.sub(r'&lt;br\s*/?&gt;', '<br>', escaped, flags=re.IGNORECASE)
    return escaped

def sanitize_formula_html(text):
    if not isinstance(text, str):
        return ""
    escaped = html.escape(text, quote=True)
    escaped = re.sub(r'&lt;span class=&quot;(m-[a-z-]+)&quot;&gt;', r'<span class="\1">', escaped, flags=re.IGNORECASE)
    escaped = re.sub(r'&lt;/span&gt;', '</span>', escaped, flags=re.IGNORECASE)
    escaped = re.sub(r'&lt;(sub|sup)&gt;', r'<\1>', escaped, flags=re.IGNORECASE)
    escaped = re.sub(r'&lt;/(sub|sup)&gt;', r'</\1>', escaped, flags=re.IGNORECASE)
    return escaped

def sanitize_record(data):
    if not isinstance(data, dict):
        return data

    data['id'] = strip_html_tags(str(data.get('id', '')))[:100]
    data['query'] = strip_html_tags(str(data.get('query', '')))[:500]
    data['filmTitle'] = strip_html_tags(str(data.get('filmTitle', 'Academic Module')))[:200]
    discipline = strip_html_tags(str(data.get('discipline') or data.get('category') or 'Academic Research'))[:100]
    data['discipline'] = discipline
    data['category'] = discipline
    data['disciplineCode'] = strip_html_tags(str(data.get('disciplineCode', '')))[:50]
    data['sub'] = strip_html_tags(str(data.get('sub', '')))[:200]
    data['user'] = strip_html_tags(str(data.get('user', 'DemoResearcher')))[:40]
    data['project'] = strip_html_tags(str(data.get('project', 'General Research')))[:100]

    if data.get('overviewP1'):
        data['overviewP1'] = sanitize_safe_html(str(data['overviewP1']))[:3000]
    if data.get('overviewP2'):
        data['overviewP2'] = sanitize_safe_html(str(data['overviewP2']))[:3000]
    if data.get('keyConcept'):
        data['keyConcept'] = sanitize_safe_html(str(data['keyConcept']))[:1000]

    if isinstance(data.get('tags'), list):
        data['tags'] = [strip_html_tags(str(t))[:60] for t in data['tags'][:12]]
    if isinstance(data.get('concepts'), list):
        data['concepts'] = [
            {"term": strip_html_tags(str(c.get('term', '')))[:150], "def": strip_html_tags(str(c.get('def', '')))[:900]}
            for c in data['concepts'][:12] if isinstance(c, dict)
        ]
    if isinstance(data.get('pathway'), list):
        data['pathway'] = [
            {
                "step": p.get('step', i+1),
                "title": strip_html_tags(str(p.get('title', '')))[:250],
                "tag": strip_html_tags(str(p.get('tag', '')))[:60],
                "week": strip_html_tags(str(p.get('week', '')))[:60]
            }
            for i, p in enumerate(data['pathway'][:10]) if isinstance(p, dict)
        ]
    if isinstance(data.get('assessment'), list):
        data['assessment'] = [strip_html_tags(str(a))[:350] for a in data['assessment'][:10]]
    if isinstance(data.get('flashcards'), list):
        data['flashcards'] = [
            {"term": strip_html_tags(str(f.get('term', '')))[:150], "def": strip_html_tags(str(f.get('def', '')))[:600]}
            for f in data['flashcards'][:15] if isinstance(f, dict)
        ]
    if isinstance(data.get('papers'), list):
        clean_papers = []
        for p in data['papers'][:10]:
            if isinstance(p, dict):
                link = str(p.get('link', '#')).strip()
                if not re.match(r'^https?://', link, re.IGNORECASE):
                    link = '#'
                pdf_url = str(p.get('pdfUrl', '')).strip() if p.get('pdfUrl') else None
                if pdf_url and not re.match(r'^https?://', pdf_url, re.IGNORECASE):
                    pdf_url = None
                clean_papers.append({
                    "title": strip_html_tags(str(p.get('title', '')))[:300],
                    "authors": strip_html_tags(str(p.get('authors', '')))[:200],
                    "year": int(p.get('year', 2024)) if str(p.get('year', '')).isdigit() else 2024,
                    "abstract": strip_html_tags(str(p.get('abstract', '')))[:1000],
                    "tag": strip_html_tags(str(p.get('tag', 'Literature')))[:60],
                    "link": link,
                    "arxivId": strip_html_tags(str(p.get('arxivId', '')))[:50] if p.get('arxivId') else None,
                    "pdfUrl": pdf_url,
                    "relevanceScore": int(p.get('relevanceScore')) if isinstance(p.get('relevanceScore'), (int, float)) else None,
                    "verified": bool(p.get('verified')),
                    "credibilityTier": strip_html_tags(str(p.get('credibilityTier', '')))[:50] if p.get('credibilityTier') else None,
                    "citationKey": strip_html_tags(str(p.get('citationKey', '')))[:50] if p.get('citationKey') else None,
                    "bibtex": strip_html_tags(str(p.get('bibtex', '')))[:1000] if p.get('bibtex') else None,
                    "apa": strip_html_tags(str(p.get('apa', '')))[:500] if p.get('apa') else None
                })
        data['papers'] = clean_papers

    if isinstance(data.get('researchGaps'), list):
        data['researchGaps'] = [
            {
                "id": strip_html_tags(str(g.get('id', '')))[:50],
                "title": strip_html_tags(str(g.get('title', '')))[:200],
                "category": strip_html_tags(str(g.get('category', '')))[:100],
                "challenge": strip_html_tags(str(g.get('challenge', '')))[:500],
                "opportunity": strip_html_tags(str(g.get('opportunity', '')))[:500],
                "impact": strip_html_tags(str(g.get('impact', '')))[:50],
                "confidence": max(0, min(100, round(g['confidence']))) if isinstance(g.get('confidence'), (int, float)) else 30,
                "provenance": strip_html_tags(str(g.get('provenance') or 'Heuristic domain template'))[:200]
            }
            for g in data['researchGaps'][:10] if isinstance(g, dict)
        ]

    if isinstance(data.get('knowledgeGraph'), dict):
        kg = data['knowledgeGraph']
        data['knowledgeGraph'] = {
            "nodes": kg.get('nodes', [])[:30] if isinstance(kg.get('nodes'), list) else [],
            "edges": kg.get('edges', [])[:50] if isinstance(kg.get('edges'), list) else []
        }

    if isinstance(data.get('diagram'), dict):
        d = data['diagram']
        for k in list(d.keys()):
            if k == 'formulaMathHtml':
                d[k] = sanitize_formula_html(str(d[k]))[:1500]
            elif isinstance(d[k], str):
                d[k] = strip_html_tags(d[k])[:400]

    if isinstance(data.get('agentNotes'), list):
        data['agentNotes'] = [
            {
                "heading": strip_html_tags(str(n.get('heading', '')))[:150],
                "bullet": strip_html_tags(str(n.get('bullet', '')))[:1200],
                "sourceTitle": strip_html_tags(str(n.get('sourceTitle', '')))[:200],
                "sourceUrl": str(n.get('sourceUrl', ''))[:500] if re.match(r'^https?://', str(n.get('sourceUrl', '')), re.I) else '',
                "sourceType": strip_html_tags(str(n.get('sourceType', 'Web')))[:30]
            }
            for n in data['agentNotes'][:30] if isinstance(n, dict)
        ]

    if isinstance(data.get('webSources'), list):
        data['webSources'] = [
            {
                "title": strip_html_tags(str(w.get('title', '')))[:200],
                "url": str(w.get('url', ''))[:500] if re.match(r'^https?://', str(w.get('url', '')), re.I) else '',
                "source": strip_html_tags(str(w.get('source', 'Google')))[:100],
                "sourceType": strip_html_tags(str(w.get('sourceType', 'Google')))[:30],
                "published": strip_html_tags(str(w.get('published', '')))[:80],
                "snippet": strip_html_tags(str(w.get('snippet', '')))[:800]
            }
            for w in data['webSources'][:25] if isinstance(w, dict)
        ]

    if isinstance(data.get('agentLog'), list):
        data['agentLog'] = [strip_html_tags(str(l))[:250] for l in data['agentLog'][:12]]

    if isinstance(data.get('topicImage'), dict):
        raw_url = str(data['topicImage'].get('url', ''))
        if re.match(r'^https?://', raw_url, re.I):
            src_url = str(data['topicImage'].get('sourceUrl', ''))
            data['topicImage'] = {
                "url": raw_url[:800],
                "title": strip_html_tags(str(data['topicImage'].get('title', '')))[:200],
                "source": strip_html_tags(str(data['topicImage'].get('source', 'Web Image')))[:100],
                "sourceUrl": src_url[:800] if re.match(r'^https?://', src_url, re.I) else raw_url[:800]
            }
        else:
            data['topicImage'] = None

    return data

