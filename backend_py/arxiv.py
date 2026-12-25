# ── ARXIV RETRIEVAL, THROTTLED LOOKUP, VERIFICATION & QUALITY SCORING ──
import re
import sys
import time
import threading
import urllib.request
import urllib.parse
import xml.etree.ElementTree as ET
from backend_py.config import (
    ARXIV_MIN_INTERVAL_SEC, ARXIV_CACHE_TTL_SEC, ARXIV_UNREACHABLE_TTL_SEC
)
from backend_py.exporters import make_bib_key, format_bibtex, format_apa

def normalize_text(s):
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9\s]', ' ', (s or '').lower())).strip()

ARXIV_STOP_WORDS = {
    'the', 'and', 'for', 'with', 'that', 'this', 'from', 'into', 'over', 'about',
    'what', 'which', 'who', 'whom', 'when', 'where', 'why', 'how', 'are', 'was',
    'were', 'does', 'did', 'can', 'could', 'should', 'would', 'will', 'has', 'have',
    'had', 'not', 'but', 'you', 'your', 'its', 'our', 'their', 'explain', 'define',
    'describe', 'tell', 'give', 'show', 'find', 'search', 'research', 'analysis',
    'paper', 'papers', 'study', 'studies', 'model', 'models', 'overview', 'summary',
    'introduction', 'beginners', 'guide', 'tutorial', 'latest', 'recent', 'new',
    'work', 'works', 'working', 'use', 'used', 'using', 'based', 'between', 'among'
}

def extract_topic_keywords(query, max_keywords=6):
    words = [w for w in normalize_text(query).split() if w]
    keywords = []
    for w in words:
        if len(w) > 2 and w not in ARXIV_STOP_WORDS and w not in keywords:
            keywords.append(w)
    if not keywords:
        return [w for w in words if len(w) > 1][:max_keywords]
    return keywords[:max_keywords]

def extract_arxiv_id(s):
    m = re.search(r'(?:arxiv\.org/(?:abs|pdf)/|^\s*|arXiv:)?(\d{4}\.\d{4,5}(?:v\d+)?|[a-z\-]+(?:\.[a-z]{2})?/\d{7})', s or '', re.IGNORECASE)
    return re.sub(r'v\d+$', '', m.group(1), flags=re.IGNORECASE) if m else ''


def compute_paper_relevance(paper, query, discipline):
    query_tokens = extract_topic_keywords(f"{query} {discipline}", 10)
    if not query_tokens:
        return 60
    norm_title = normalize_text(paper.get('title', ''))
    norm_abstract = normalize_text(paper.get('abstract', ''))
    norm_query = normalize_text(query)
    score = 0
    if len(norm_query) > 4 and norm_query in norm_title:
        score += 35
    title_matches = sum(1 for t in query_tokens if t in norm_title)
    score += min(45, (title_matches / len(query_tokens)) * 60)
    abstract_matches = sum(1 for t in query_tokens if t in norm_abstract)
    score += min(25, (abstract_matches / len(query_tokens)) * 35)

    cat = (paper.get('primaryCategory') or '').lower()
    disc = (discipline or '').lower()
    if 'physic' in disc and ('quant' in cat or 'phys' in cat): score += 10
    if 'bio' in disc and ('q-bio' in cat or 'bio' in cat): score += 10
    if 'comp' in disc and ('cs' in cat or 'stat' in cat): score += 10
    if 'econ' in disc and ('econ' in cat or 'q-fin' in cat): score += 10

    return max(10, min(100, round(score)))

# ── REAL ARXIV API CONFIRMATION, THROTTLING & TTL CACHE ──
import threading
arxiv_lookup_cache = {}
_arxiv_lookup_lock = threading.Lock()
_last_arxiv_lookup_at = 0.0

def set_arxiv_cache(clean_id: str, status: str):
    if not clean_id:
        return
    now = time.time()
    if len(arxiv_lookup_cache) > 200:
        expired = [k for k, v in arxiv_lookup_cache.items() if not v or now > v.get('expires_at', 0)]
        for k in expired:
            arxiv_lookup_cache.pop(k, None)
    ttl = ARXIV_UNREACHABLE_TTL_SEC if status == 'unreachable' else ARXIV_CACHE_TTL_SEC
    arxiv_lookup_cache[clean_id] = {'status': status, 'expires_at': now + ttl}

def get_arxiv_cache(clean_id: str):
    entry = arxiv_lookup_cache.get(clean_id)
    if not entry:
        return None
    if time.time() > entry.get('expires_at', 0):
        arxiv_lookup_cache.pop(clean_id, None)
        return None
    return entry.get('status')

def confirm_arxiv_id_lookup(arxiv_id: str):
    global _last_arxiv_lookup_at
    if not arxiv_id or not isinstance(arxiv_id, str):
        return {'confirmed': False, 'status': 'not_found'}
    clean_id = extract_arxiv_id(arxiv_id) or arxiv_id.strip().replace('arxiv:', '').replace('arXiv:', '')
    if not clean_id:
        return {'confirmed': False, 'status': 'not_found'}

    cached = get_arxiv_cache(clean_id)
    if cached:
        return {'confirmed': cached == 'confirmed', 'status': cached}

    with _arxiv_lookup_lock:
        cached = get_arxiv_cache(clean_id)
        if cached:
            return {'confirmed': cached == 'confirmed', 'status': cached}
        wait_sec = max(0.0, ARXIV_MIN_INTERVAL_SEC - (time.time() - _last_arxiv_lookup_at))
        if wait_sec > 0:
            time.sleep(wait_sec)
        _last_arxiv_lookup_at = time.time()

        url = f"https://export.arxiv.org/api/query?id_list={urllib.parse.quote(clean_id)}&max_results=1"
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'ARIA-Research-Tutor/2.0 (Academic Research Assistant)'})
            with urllib.request.urlopen(req, timeout=5) as resp:
                if getattr(resp, 'status', 200) >= 400:
                    set_arxiv_cache(clean_id, 'unreachable')
                    return {'confirmed': False, 'status': 'unreachable'}
                data = resp.read().decode('utf-8', errors='ignore')
                status = 'confirmed' if ('<entry>' in data and 'ERROR:' not in data) else 'not_found'
                set_arxiv_cache(clean_id, status)
                return {'confirmed': status == 'confirmed', 'status': status}
        except Exception:
            set_arxiv_cache(clean_id, 'unreachable')
            return {'confirmed': False, 'status': 'unreachable'}

def verify_and_score_citations(raw_papers, query, discipline):
    if not isinstance(raw_papers, list) or len(raw_papers) == 0:
        return {
            'papers': [],
            'quality': {
                'score': 0,
                'tier': 'No Confirmed Sources Found',
                'verifiedCitations': False,
                'breakdown': {
                    'peerReview': 'No confirmed sources retrieved',
                    'recency': 'N/A',
                    'confidence': '0%'
                },
                'metrics': {
                    'totalRetrieved': 0,
                    'verifiedCount': 0,
                    'duplicateCount': 0,
                    'averageRelevance': 0
                }
            }
        }

    seen_ids = set()
    seen_titles = set()
    verified_papers = []
    duplicate_count = 0

    for raw in raw_papers:
        arxiv_id = extract_arxiv_id(raw.get('link') or raw.get('id') or '')
        norm_title = normalize_text(raw.get('title', ''))
        if (arxiv_id and arxiv_id in seen_ids) or (norm_title and norm_title in seen_titles):
            duplicate_count += 1
            continue
        if arxiv_id: seen_ids.add(arxiv_id)
        if norm_title: seen_titles.add(norm_title)

        relevance = compute_paper_relevance(raw, query, discipline)
        has_valid_id = bool(arxiv_id and (re.match(r'^\d{4}\.\d{4,5}$', arxiv_id) or re.match(r'^[a-z\-]+(?:\.[a-z]{2})?/\d{7}$', arxiv_id)))
        if has_valid_id:
            if raw.get('confirmedByLookup') or get_arxiv_cache(arxiv_id) == 'confirmed':
                lookup_status = 'confirmed'
            else:
                lookup_status = confirm_arxiv_id_lookup(arxiv_id)['status']
        else:
            lookup_status = 'not_found'
        is_lookup_confirmed = bool(has_valid_id and lookup_status == 'confirmed')
        is_unreachable = bool(has_valid_id and lookup_status == 'unreachable')
        is_verified = is_lookup_confirmed and relevance >= 25

        if is_lookup_confirmed and relevance >= 25:
            paper_tag = 'Confirmed arXiv Citation'
            credibility_tier = 'Tier 1 Confirmed Preprint' if relevance >= 75 else 'Tier 2 Confirmed Preprint'
        elif is_lookup_confirmed:
            paper_tag = 'Low-Relevance arXiv Match'
            credibility_tier = 'Tier 3 Contextual Baseline'
        elif is_unreachable:
            paper_tag = "Couldn't check (arXiv unreachable)"
            credibility_tier = "Couldn't Check (arXiv Unreachable)"
        elif has_valid_id and relevance >= 25:
            paper_tag = 'Unconfirmed Reference (Format Only)'
            credibility_tier = 'Unconfirmed Reference'
        else:
            paper_tag = 'Unconfirmed Reference'
            credibility_tier = 'Unconfirmed Reference'

        authors_list = raw.get('authorsList')
        if not authors_list:
            authors_str = raw.get('authors') or ''
            authors_list = [a.strip() for a in authors_str.split(',') if a.strip()]

        paper_obj = {
            'title': raw.get('title', ''),
            'authors': raw.get('authors', ''),
            'authorsList': authors_list,
            'year': raw.get('year', 2023),
            'abstract': raw.get('abstract', ''),
            'arxivId': arxiv_id or None,
            'primaryCategory': raw.get('primaryCategory', 'cs.AI'),
            'link': f"https://arxiv.org/abs/{arxiv_id}" if arxiv_id else (raw.get('link') or 'https://arxiv.org'),
            'pdfUrl': f"https://arxiv.org/pdf/{arxiv_id}.pdf" if arxiv_id else None,
            'relevanceScore': relevance,
            'verified': is_verified,
            'arxivConfirmed': is_lookup_confirmed,
            'confirmationStatus': lookup_status,
            'duplicate': False,
            'tag': paper_tag,
            'credibilityTier': credibility_tier,
            'citationKey': make_bib_key(authors_list[0] if authors_list else raw.get('authors'), raw.get('year'), raw.get('title'))
        }
        paper_obj['bibtex'] = format_bibtex(paper_obj)
        paper_obj['apa'] = format_apa(paper_obj)
        verified_papers.append(paper_obj)

    verified_count = sum(1 for p in verified_papers if p.get('arxivConfirmed') and p.get('verified'))
    unreachable_count = sum(1 for p in verified_papers if p.get('confirmationStatus') == 'unreachable')
    avg_relevance = round(sum(p.get('relevanceScore', 0) for p in verified_papers) / len(verified_papers)) if verified_papers else 0
    cur_year = time.gmtime().tm_year
    has_recent = any(p.get('year', 0) >= cur_year - 2 for p in verified_papers)

    quality_score = 0
    if verified_papers:
        verified_bonus = (verified_count / len(verified_papers)) * 40
        rel_bonus = (avg_relevance / 100) * 35
        recency_bonus = 15 if has_recent else 8
        count_bonus = min(10, len(verified_papers) * 2)
        quality_score = min(99, max(35, round(verified_bonus + rel_bonus + recency_bonus + count_bonus)))

    if verified_count == 0 and unreachable_count > 0 and unreachable_count == len(verified_papers):
        tier_label = "Couldn't Check (arXiv Unreachable)"
        peer_label = "Couldn't check (arXiv API unreachable)"
    elif verified_count == 0:
        tier_label = 'Unconfirmed Sources'
        peer_label = 'Unconfirmed / No arXiv API match'
    else:
        tier_label = 'Tier 1 Confirmed Preprint' if quality_score >= 90 else ('Tier 2 Confirmed Preprint' if quality_score >= 75 else 'Tier 3 Contextual Baseline')
        peer_label = 'arXiv Open-Access Academic Repository'

    quality = {
        'score': quality_score,
        'tier': tier_label,
        'verifiedCitations': verified_count > 0,
        'breakdown': {
            'peerReview': peer_label,
            'recency': 'Current (Last 2 Years)' if has_recent else 'Historical Academic Baseline',
            'confidence': f'{quality_score}%'
        },
        'metrics': {
            'totalRetrieved': len(raw_papers),
            'verifiedCount': verified_count,
            'duplicateCount': duplicate_count,
            'averageRelevance': avg_relevance
        }
    }

    return {'papers': verified_papers, 'quality': quality}

def search_arxiv_papers(query, max_results=5, discipline=''):
    keywords = extract_topic_keywords(query, 6) or ['computer']
    result = None
    # Require every keyword; if nothing matches, drop the last one (never below 2).
    for n in range(len(keywords), min(2, len(keywords)) - 1, -1):
        if result:
            time.sleep(3)  # arXiv rate limit
        result = _query_arxiv(keywords[:n], query, max_results, discipline)
        if result['papers']:
            break
    return result

def _query_arxiv(keywords, query, max_results, discipline):
    search_q = '+AND+'.join('all:' + urllib.parse.quote(k) for k in keywords)
    fetch_count = max(6, max_results)

    arxiv_url = f"https://export.arxiv.org/api/query?search_query={search_q}&start=0&max_results={fetch_count}&sortBy=relevance&sortOrder=descending"

    req = urllib.request.Request(
        arxiv_url,
        headers={'User-Agent': 'ARIA-Research-Tutor/2.0 (Academic Research Assistant)'}
    )

    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = resp.read()
            root = ET.fromstring(data)
            ns = {'atom': 'http://www.w3.org/2005/Atom'}
            raw_papers = []

            for entry in root.findall('atom:entry', ns):
                title_el = entry.find('atom:title', ns)
                summary_el = entry.find('atom:summary', ns)
                id_el = entry.find('atom:id', ns)
                published_el = entry.find('atom:published', ns)
                category_el = entry.find('atom:category', ns)

                raw_title = re.sub(r'\s+', ' ', title_el.text).strip() if title_el is not None and title_el.text else 'Academic Preprint'
                abstract = re.sub(r'\s+', ' ', summary_el.text).strip() if summary_el is not None and summary_el.text else ''
                paper_id = id_el.text.strip() if id_el is not None and id_el.text else 'https://arxiv.org'
                primary_cat = category_el.get('term', 'cs.AI') if category_el is not None else 'cs.AI'

                pub_year = 2023
                if published_el is not None and published_el.text:
                    m = re.match(r'(\d{4})', published_el.text)
                    if m:
                        pub_year = int(m.group(1))

                authors = []
                for author in entry.findall('atom:author', ns):
                    name_el = author.find('atom:name', ns)
                    if name_el is not None and name_el.text:
                        authors.append(name_el.text.strip())

                if authors:
                    authors_str = ', '.join(authors[:3]) + (' et al.' if len(authors) > 3 else '')
                else:
                    authors_str = 'arXiv Academic Consortium'

                clean_arxiv_id = extract_arxiv_id(paper_id)
                if clean_arxiv_id:
                    set_arxiv_cache(clean_arxiv_id, 'confirmed')

                raw_papers.append({
                    "title": raw_title,
                    "authors": authors_str,
                    "authorsList": authors,
                    "year": pub_year,
                    "abstract": abstract[:1200] + ('...' if len(abstract) > 1200 else ''),
                    "tag": "Confirmed arXiv Citation",
                    "link": paper_id,
                    "primaryCategory": primary_cat,
                    "confirmedByLookup": True
                })

            if raw_papers:
                verified_res = verify_and_score_citations(raw_papers, query, discipline)
                return {
                    "papers": verified_res['papers'][:max_results],
                    "sourceQuality": verified_res['quality'],
                    "duplicateCount": verified_res['quality']['metrics']['duplicateCount'],
                    "fallbackUsed": False,
                    "noSourcesFound": len(verified_res['papers']) == 0
                }
    except Exception as e:
        print("arXiv query failed, no verified sources found:", e, file=sys.stderr)

    empty_res = verify_and_score_citations([], query, discipline)
    return {
        "papers": [],
        "sourceQuality": empty_res['quality'],
        "duplicateCount": 0,
        "fallbackUsed": True,
        "noSourcesFound": True
    }


def calculate_source_quality(papers, fallback_used):
    is_fallback = bool(fallback_used) or not isinstance(papers, list) or len(papers) == 0
    if is_fallback:
        return {
            "score": 0,
            "tier": "No Verified Sources Found",
            "verifiedCitations": False,
            "breakdown": {
                "peerReview": "No verified sources retrieved",
                "recency": "N/A",
                "confidence": "0%"
            },
            "metrics": {
                "totalRetrieved": 0,
                "verifiedCount": 0,
                "duplicateCount": 0,
                "averageRelevance": 0
            }
        }
    verified_count = sum(1 for p in papers if p.get('arxivConfirmed') and p.get('verified'))
    cur_year = time.gmtime().tm_year
    has_recent = any(p.get('year', 0) >= cur_year - 2 for p in papers)
    avg_relevance = round(sum(p.get('relevanceScore', 70) for p in papers) / len(papers)) if papers else 70

    verified_bonus = (verified_count / len(papers)) * 40 if papers else 0
    rel_bonus = (avg_relevance / 100) * 35
    recency_bonus = 15 if has_recent else 8
    count_bonus = min(10, len(papers) * 2)

    final_score = min(99, max(35, round(verified_bonus + rel_bonus + recency_bonus + count_bonus)))
    return {
        "score": final_score,
        "tier": "Unconfirmed Sources" if verified_count == 0 else ("Tier 1 Confirmed Preprint" if final_score >= 90 else ("Tier 2 Confirmed Preprint" if final_score >= 75 else "Tier 3 Contextual Baseline")),
        "verifiedCitations": verified_count > 0,
        "breakdown": {
            "peerReview": "arXiv Open-Access Academic Repository" if verified_count > 0 else "Unconfirmed / No arXiv API match",
            "recency": "Current (Last 2 Years)" if has_recent else "Historical Academic Baseline",
            "confidence": f"{final_score}%"
        },
        "metrics": {
            "totalRetrieved": len(papers),
            "verifiedCount": verified_count,
            "duplicateCount": 0,
            "averageRelevance": avg_relevance
        }
    }


