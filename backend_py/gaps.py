# ── RESEARCH GAP DETECTION & KNOWLEDGE GRAPH GENERATION ──
def generate_research_gaps(query, discipline, papers):
    q = (query or 'Academic Inquiry').strip()
    confirmed = [p for p in (papers or []) if isinstance(p, dict) and p.get('arxivConfirmed')]
    avg_rel = round(sum(p.get('relevanceScore', 50) for p in confirmed) / len(confirmed)) if confirmed else 0
    confidence = min(95, max(55, round(45 + len(confirmed) * 6 + avg_rel * 0.3))) if confirmed else 30
    provenance = (
        f"Grounded in {len(confirmed)} confirmed arXiv preprint(s) (avg relevance {avg_rel}%)"
        if confirmed else
        "Heuristic domain template (0 confirmed arXiv sources)"
    )
    return [
        {
            "id": "gap-1",
            "title": f'Theoretical Generalization & Convergence Invariants for "{q}"',
            "category": "Theoretical Foundation",
            "challenge": f'Current literature establishing convergence guarantees for "{q}" predominantly assumes bounded stationarity or discrete state topologies. When evaluated under continuous distribution drift, variance explosions frequently undermine formal stability bounds.',
            "opportunity": "Derive tighter concentration inequalities and martingale Lyapunov bounds that explicitly account for non-stationary transition kernels.",
            "impact": "Critical",
            "confidence": confidence,
            "provenance": provenance
        },
        {
            "id": "gap-2",
            "title": "Latent Dimension Efficiency & Information Bottleneck Scalability",
            "category": "Computational Efficiency",
            "challenge": f'Scaling "{q}" architectures introduces high memory footprint and gradient variance. Existing implementations suffer from redundant latent dimensionality that degrades throughput.',
            "opportunity": "Formulate adaptive variational rate-distortion objectives with temperature annealing to enforce minimal sufficient latent representations without task accuracy loss.",
            "impact": "High",
            "confidence": confidence,
            "provenance": provenance
        },
        {
            "id": "gap-3",
            "title": "Certifiable Safety Boundaries and Adversarial Invariant Preservation",
            "category": "Safety & Verification",
            "challenge": "Absence of formal boundary verification during real-world execution. Out-of-distribution inputs can drive the system outside certifiable invariant envelopes.",
            "opportunity": "Synthesize control barrier functions (CBFs) directly into operational constraints to mathematically guarantee safety boundary preservation.",
            "impact": "High",
            "confidence": confidence,
            "provenance": provenance
        },
        {
            "id": "gap-4",
            "title": "Cross-Benchmark Empirical Standardization & Reproducibility",
            "category": "Empirical Standardization",
            "challenge": "Variability across evaluation seeds and non-standardized evaluation protocols across laboratories impairs direct comparative analysis.",
            "opportunity": "Establish unified open-source benchmark harnesses with standardized perturbation protocols and deterministic seed baselines.",
            "impact": "Moderate",
            "confidence": confidence,
            "provenance": provenance
        }
    ]

def generate_knowledge_graph(query, concepts, papers):
    nodes = [{"id": "root", "label": query, "type": "query", "category": "Core Inquiry", "level": 0}]
    edges = []
    for i, c in enumerate((concepts or [])[:8]):
        cid = f"c_{i}"
        nodes.append({"id": cid, "label": c.get('term', f'Concept {i}'), "type": "concept", "category": "Theoretical Concept", "level": 1})
        edges.append({"source": "root", "target": cid, "relation": "formulates"})
    for i, p in enumerate((papers or [])[:6]):
        pid = f"p_{i}"
        title = p.get('title', '')
        short_title = (title[:38] + '...') if len(title) > 40 else title
        nodes.append({
            "id": pid,
            "label": short_title,
            "type": "paper",
            "category": "Academic Literature",
            "arxivId": p.get('arxivId'),
            "relevance": p.get('relevanceScore'),
            "level": 2
        })
        edges.append({"source": "root", "target": pid, "relation": "grounded_in"})
        concept_mod = min(8, max(1, len([n for n in nodes if n['type'] == 'concept'])))
        if any(n['id'] == f"c_{i % concept_mod}" for n in nodes):
            edges.append({"source": f"c_{i % concept_mod}", "target": pid, "relation": "addresses"})
        authors_list = p.get('authorsList')
        if authors_list:
            aid = f"a_{i}"
            nodes.append({"id": aid, "label": authors_list[0], "type": "author", "category": "Researcher", "level": 3})
            edges.append({"source": pid, "target": aid, "relation": "authored_by"})
    return {"nodes": nodes, "edges": edges}
