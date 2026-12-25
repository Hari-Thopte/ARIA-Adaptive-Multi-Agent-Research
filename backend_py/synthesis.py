# ── AI SYNTHESIS ENGINE (GROQ, DEEPSEEK & CLAUDE) ──
import os
import sys
import json
import urllib.request
from backend_py.config import ANTHROPIC_MODEL, GROQ_MODEL, DEEPSEEK_MODEL, AI_MAX_TOKENS, AI_HTTP_TIMEOUT_SEC
from backend_py.arxiv import search_arxiv_papers, calculate_source_quality
from backend_py.gaps import generate_research_gaps, generate_knowledge_graph
from backend_py.templates import get_domain_template

def call_claude_api(api_key, prompt, system_instruction):
    key = api_key or os.environ.get('ANTHROPIC_API_KEY') or os.environ.get('CLAUDE_API_KEY')
    if not key:
        raise ValueError("No Anthropic API Key configured")

    payload = json.dumps({
        "model": ANTHROPIC_MODEL,
        "max_tokens": AI_MAX_TOKENS,
        "system": system_instruction or "You are ARIA, an elite Adaptive Research Intelligence Agent. Return only valid JSON.",
        "messages": [{"role": "user", "content": prompt}]
    }).encode('utf-8')

    req = urllib.request.Request(
        "https://api.anthropic.com/v1/messages",
        data=payload,
        headers={
            "Content-Type": "application/json",
            "x-api-key": key,
            "anthropic-version": "2023-06-01"
        },
        method="POST"
    )

    with urllib.request.urlopen(req, timeout=AI_HTTP_TIMEOUT_SEC) as resp:
        resp_data = json.loads(resp.read().decode('utf-8'))
        content = resp_data.get('content', [])
        if content and content[0].get('text'):
            return content[0]['text']
        raise ValueError("Empty response from Claude API")


def call_groq_api(api_key, prompt, system_instruction):
    key = api_key or os.environ.get('GROQ_API_KEY')
    if not key:
        raise ValueError("No Groq API Key configured")

    payload = json.dumps({
        "model": GROQ_MODEL,
        "max_tokens": AI_MAX_TOKENS,
        "temperature": 0.3,
        "messages": [
            {"role": "system", "content": system_instruction or "You are ARIA, an elite Adaptive Research Intelligence Agent. Return only valid JSON."},
            {"role": "user", "content": prompt}
        ]
    }).encode('utf-8')

    req = urllib.request.Request(
        "https://api.groq.com/openai/v1/chat/completions",
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {key}",
            "User-Agent": "ARIA-Research-Agent/2.0"
        },
        method="POST"
    )

    with urllib.request.urlopen(req, timeout=AI_HTTP_TIMEOUT_SEC) as resp:
        resp_data = json.loads(resp.read().decode('utf-8'))
        choices = resp_data.get('choices', [])
        if choices and choices[0].get('message', {}).get('content'):
            return choices[0]['message']['content']
        raise ValueError("Empty response from Groq API")


def call_deepseek_api(api_key, prompt, system_instruction):
    key = api_key or os.environ.get('DEEPSEEK_API_KEY')
    if not key:
        raise ValueError("No DeepSeek API Key configured")

    payload = json.dumps({
        "model": DEEPSEEK_MODEL,
        "max_tokens": AI_MAX_TOKENS,
        "temperature": 0.3,
        "messages": [
            {"role": "system", "content": system_instruction or "You are ARIA, an elite Adaptive Research Intelligence Agent. Return only valid JSON."},
            {"role": "user", "content": prompt}
        ]
    }).encode('utf-8')

    req = urllib.request.Request(
        "https://api.deepseek.com/chat/completions",
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {key}",
            "User-Agent": "ARIA-Research-Agent/2.0"
        },
        method="POST"
    )

    with urllib.request.urlopen(req, timeout=AI_HTTP_TIMEOUT_SEC) as resp:
        resp_data = json.loads(resp.read().decode('utf-8'))
        choices = resp_data.get('choices', [])
        if choices and choices[0].get('message', {}).get('content'):
            return choices[0]['message']['content']
        raise ValueError("Empty response from DeepSeek API")


def resolve_ai_candidates(api_key=None):
    candidates = []
    clean = api_key.strip() if isinstance(api_key, str) else ''
    if clean:
        if clean.startswith('gsk_'):
            candidates.append({'provider': 'Groq', 'model': GROQ_MODEL, 'key': clean})
        elif clean.startswith('sk-ant-'):
            candidates.append({'provider': 'Anthropic', 'model': ANTHROPIC_MODEL, 'key': clean})
        elif clean.startswith('sk-'):
            candidates.append({'provider': 'DeepSeek', 'model': DEEPSEEK_MODEL, 'key': clean})
        else:
            candidates.append({'provider': 'Anthropic', 'model': ANTHROPIC_MODEL, 'key': clean})
    groq_env = os.environ.get('GROQ_API_KEY', '').strip()
    if groq_env:
        candidates.append({'provider': 'Groq', 'model': GROQ_MODEL, 'key': groq_env})
    ds_env = os.environ.get('DEEPSEEK_API_KEY', '').strip()
    if ds_env:
        candidates.append({'provider': 'DeepSeek', 'model': DEEPSEEK_MODEL, 'key': ds_env})
    anth_env = (os.environ.get('ANTHROPIC_API_KEY') or os.environ.get('CLAUDE_API_KEY') or '').strip()
    if anth_env:
        candidates.append({'provider': 'Anthropic', 'model': ANTHROPIC_MODEL, 'key': anth_env})
    return candidates


def resolve_ai_config(api_key=None):
    candidates = resolve_ai_candidates(api_key)
    return candidates[0] if candidates else None


def call_ai(api_key, prompt, system_instruction):
    candidates = resolve_ai_candidates(api_key)
    if not candidates:
        raise ValueError("No AI API Key configured (set GROQ_API_KEY, DEEPSEEK_API_KEY, or ANTHROPIC_API_KEY in .env)")
    last_err = None
    for cfg in candidates:
        try:
            if cfg['provider'] == 'Groq':
                text = call_groq_api(cfg['key'], prompt, system_instruction)
            elif cfg['provider'] == 'DeepSeek':
                text = call_deepseek_api(cfg['key'], prompt, system_instruction)
            else:
                text = call_claude_api(cfg['key'], prompt, system_instruction)
            return {'text': text, 'provider': cfg['provider'], 'model': cfg['model']}
        except Exception as e:
            last_err = e
    raise last_err or ValueError("All configured AI providers failed")


def synthesize_research(film, query, mode, api_key=None, on_progress=None):
    discipline = film.get('discipline') or film.get('category') or 'Computer Science / AI / Data'
    title = film.get('title') or 'Adaptive Module'
    domain_tpl = get_domain_template(film.get('disciplineCode'), discipline, query, title)

    if on_progress:
        on_progress(1, f'Searching arXiv academic repositories for "{query}"...')

    search_result = search_arxiv_papers(query, 6, discipline)
    papers = search_result.get("papers", [])
    no_sources_found = bool(search_result.get("noSourcesFound", False) or search_result.get("fallbackUsed", False) or len(papers) == 0)
    source_quality = search_result.get("sourceQuality") or calculate_source_quality(papers, no_sources_found)
    research_gaps = generate_research_gaps(query, discipline, papers)

    if no_sources_found:
        if on_progress:
            on_progress(2, 'No verified sources found (arXiv unavailable or returned 0 results).')
    else:
        if on_progress:
            on_progress(2, f'Retrieved {len(papers)} verified arXiv papers ({search_result.get("duplicateCount", 0)} duplicates pruned). Formulating analytical foundations...')

    active_key = api_key or os.environ.get('ANTHROPIC_API_KEY') or os.environ.get('CLAUDE_API_KEY')

    if active_key:
        try:
            if on_progress:
                on_progress(3, f'Connecting to {ANTHROPIC_MODEL} neural model for deep synthesis...')

            papers_ctx = "\n\n".join([
                f"[{i+1}] \"{p['title']}\" by {p['authors']} ({p['year']})\nAbstract: {p['abstract']}"
                for i, p in enumerate(papers)
            ]) if papers else "No external arXiv papers were retrieved for this query. Do NOT invent or fabricate citations."

            system_prompt = (
                'You are ARIA (Adaptive Research Intelligence Agent), an expert research tutor.\n'
                f'Synthesize deep, rigorous, and authentic research notes for the topic "{query}" within "{title}" ({discipline}).\n'
                'Ground your synthesis in the provided real academic literature if available; if none is provided, do not invent citations. Do not use generic boilerplate.\n'
                'Output strictly valid JSON matching this exact schema:\n'
                '{\n'
                f'  "overviewP1": "Deep contextual paragraph on theoretical significance for {query}",\n'
                f'  "overviewP2": "Technical analysis of mechanics, constraints, and operational bounds for {query}",\n'
                f'  "keyConcept": "Precise mathematical/conceptual formulation of {query}",\n'
                '  "tags": ["tag1", "tag2", "tag3", "tag4"],\n'
                '  "diagram": {\n'
                '  "sectionTitle": "short title","sectionDesc": "1 sentence","note": "Draw the real structure or process of THIS topic: 3-8 nodes in order, concrete names. Use null for diagram.nodes if a diagram adds nothing. Fill formulaMathHtml only with an established equation of this topic (HTML sub/sup, no LaTeX); otherwise empty string. Never invent one.",\n'
                '  "nodes": [{"label": "component or step","detail": "few words","edge": "label of arrow to next node"}],\n'
                '  "formulaTitle": "","formulaMathHtml": ""\n'
                '  },\n'
                '  "concepts": [\n'
                '    {"term": "Term 1", "def": "Detailed technical definition"},\n'
                '    {"term": "Term 2", "def": "Detailed technical definition"},\n'
                '    {"term": "Term 3", "def": "Detailed technical definition"},\n'
                '    {"term": "Term 4", "def": "Detailed technical definition"}\n'
                '  ],\n'
                '  "pathway": [\n'
                '    {"step": 1, "title": "Milestone description", "tag": "Prerequisite", "week": "Stage 1"},\n'
                '    {"step": 2, "title": "Milestone description", "tag": "Week 1", "week": "Stage 2"},\n'
                '    {"step": 3, "title": "Milestone description", "tag": "Week 2", "week": "Stage 3"},\n'
                '    {"step": 4, "title": "Milestone description", "tag": "Week 3", "week": "Stage 4"},\n'
                '    {"step": 5, "title": "Milestone description", "tag": "Week 4", "week": "Stage 5"}\n'
                '  ],\n'
                '  "assessment": [\n'
                '    "Rigorous self-assessment question 1",\n'
                '    "Rigorous self-assessment question 2",\n'
                '    "Rigorous self-assessment question 3",\n'
                '    "Rigorous self-assessment question 4",\n'
                '    "Rigorous self-assessment question 5"\n'
                '  ],\n'
                '  "flashcards": [\n'
                '    {"term": "Flashcard Term 1", "def": "Concise key revision definition"},\n'
                '    {"term": "Flashcard Term 2", "def": "Concise key revision definition"},\n'
                '    {"term": "Flashcard Term 3", "def": "Concise key revision definition"},\n'
                '    {"term": "Flashcard Term 4", "def": "Concise key revision definition"},\n'
                '    {"term": "Flashcard Term 5", "def": "Concise key revision definition"},\n'
                '    {"term": "Flashcard Term 6", "def": "Concise key revision definition"}\n'
                '  ]\n'
                '}'
            )

            user_prompt = (
                f'Topic Inquiry: "{query}"\n'
                f'Academic Module: "{title}"\n'
                f'Discipline: "{discipline}"\n\n'
                f'Literature Context:\n{papers_ctx}\n\n'
                'Provide the complete JSON research synthesis now.'
            )

            ai_text = call_claude_api(active_key, user_prompt, system_prompt)
            json_start = ai_text.find('{')
            json_end = ai_text.rfind('}')
            if json_start >= 0 and json_end > json_start:
                parsed = json.loads(ai_text[json_start:json_end+1])
                if on_progress:
                    on_progress(4, 'Completed neural synthesis (no external sources found).' if no_sources_found else 'Completed neural synthesis with real citations.')
                parsed.update({
                    "diagram": parsed.get("diagram") or domain_tpl.get("diagram"),
                    "papers": papers,
                    "aiPowered": True,
                    "fallbackUsed": no_sources_found,
                    "noSourcesFound": no_sources_found,
                    "model": f"{ANTHROPIC_MODEL} (No Sources Found)" if no_sources_found else f"{ANTHROPIC_MODEL} + arXiv Grounding",
                    "sourceQuality": source_quality,
                    "researchGaps": research_gaps,
                    "knowledgeGraph": generate_knowledge_graph(query, parsed.get("concepts") or domain_tpl.get("concepts"), papers),
                    "duplicateCount": search_result.get("duplicateCount", 0),
                    "verifiedCitations": any(p.get("verified") for p in papers)
                })
                return parsed
        except Exception as e:
            print("Claude API call failed, falling back to structured synthesis:", e, file=sys.stderr)

    if on_progress:
        on_progress(3, 'No external sources found. Generating structured conceptual outline...' if no_sources_found else f'Synthesizing grounded literature from {len(papers)} real arXiv papers...')

    tags = [
        discipline.lower().split(' / ')[0],
        '-'.join(query.lower().split()[:3]),
        'no-sources-found' if no_sources_found else 'arxiv-grounded',
        'adaptive-learning'
    ]

    if on_progress:
        on_progress(4, 'Completed synthesis — no verified sources found.' if no_sources_found else 'Completed research synthesis with real arXiv citations.')

    return {
        "overviewP1": domain_tpl["overviewP1"],
        "overviewP2": domain_tpl["overviewP2"],
        "keyConcept": domain_tpl["keyConcept"],
        "tags": tags,
        "concepts": domain_tpl["concepts"],
        "pathway": domain_tpl["pathway"],
        "papers": papers,
        "assessment": domain_tpl["assessment"],
        "flashcards": domain_tpl["flashcards"],
        "diagram": domain_tpl["diagram"],
        "aiPowered": False,
        "fallbackUsed": no_sources_found,
        "noSourcesFound": no_sources_found,
        "model": "No Verified Sources Found" if no_sources_found else "arXiv Academic Grounding",
        "sourceQuality": source_quality,
        "researchGaps": research_gaps,
        "knowledgeGraph": generate_knowledge_graph(query, domain_tpl["concepts"], papers),
        "duplicateCount": search_result.get("duplicateCount", 0),
        "verifiedCitations": any(p.get("verified") for p in papers)
    }

