# ── SERVICES BARREL (RE-EXPORTS ARXIV, GAPS, TEMPLATES, SYNTHESIS) ──
from backend_py.arxiv import (
    normalize_text, extract_arxiv_id, compute_paper_relevance,
    set_arxiv_cache, get_arxiv_cache, confirm_arxiv_id_lookup,
    verify_and_score_citations, search_arxiv_papers, calculate_source_quality
)
from backend_py.gaps import generate_research_gaps, generate_knowledge_graph
from backend_py.templates import get_domain_template
from backend_py.synthesis import call_claude_api, synthesize_research
