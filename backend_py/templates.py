# ── DOMAIN RESEARCH & DIAGRAM TEMPLATES ──
def get_domain_template(discipline_code, discipline_name, query, title):
    q_str = (query or '').upper()
    full_context = f"{query or ''} {title or ''} {discipline_code or ''} {discipline_name or ''}".upper()
    s = f"{discipline_code or ''} {discipline_name or ''}".upper()

    # 1. Quantum Physics, General Relativity & Theoretical Mechanics
    if any(k in q_str for k in ['QUANTUM', 'GRAVITY', 'SPACETIME', 'RELATIV', 'BLACK HOLE', 'WHEELER', 'COSMO', 'STRING THEORY', 'SCHRODINGER', 'PARTICLE']) or 'QUANTUM MATERIALS' in full_context:
        return {
            "key": "ENGINEERING",
            "overviewP1": f"In this research inquiry for <strong>{title}</strong> (Physics & Mathematical Sciences), ARIA synthesized the first-principles foundations of <em>\"{query}\"</em>. In non-perturbative quantum gravity and relativistic field theory, unifying general relativity with quantum mechanics requires reconciling smooth Lorentzian spacetime manifolds with the discrete probabilistic superposition of quantum states. By formulating path integrals over geometric configurations, modern theoretical physics bridges macroscopic curvature with microscopic Planck-scale entanglement.",
            "overviewP2": "The governing dynamics are anchored in the Wheeler-DeWitt Hamiltonian constraint Ĥ|Ψ⟩ = 0 and the semiclassical Einstein field equations. When investigating this topic, gravitational action functionals and holographic boundary dualities establish how microscopic quantum degrees of freedom project onto macroscopic event horizons without loss of unitarity. This inquiry derives verifiable curvature bounds, holographic entropy scaling (Bekenstein-Hawking bound), and singularity resolution pathways.",
            "keyConcept": f"<strong>{query}</strong> characterizes the emergence of spacetime curvature from quantum entanglement and path-integral invariants, satisfying Hamiltonian diffeomorphism constraints across causal horizons.",
            "diagram": {
                "sectionTitle": "Quantum Gravity & Spacetime Manifold Equilibrium",
                "sectionDesc": "In quantum gravity and relativistic physics, smooth spacetime geometry emerges from underlying microscopic quantum state superpositions. As visualized below, quantum geometric operators evaluate path integrals across Wheeler-DeWitt constraints to yield macroscopic general relativistic solutions:",
                "box1Title": "Microscopic Quantum State |Ψ⟩", "box1Sub": "Hilbert Space Holonomies & Spin Networks", "arrow1Lbl": "Metric Tensor g_μν",
                "bottleTitle": "⚡ Wheeler-DeWitt Quantum Constraint", "bottleCode": "Ĥ |Ψ⟩ = 0 (Diffeomorphism Invariance)", "bottleSub": "Hamiltonian Constraint on Spacetime 3-Geometries",
                "arrow2Lbl": "Einstein-Hilbert S_EH", "box2Title": "Macroscopic Curved Spacetime", "box2Sub": "Geodesic Trajectory & Curvature R_μν",
                "feedbackLbl": "↺ Holographic Boundary & Ryu-Takayanagi Entropy ∇_A S_BH",
                "side1Title": "Planck Scale Geometry", "side1Sub": "Area Operator Spectra l_P²",
                "venn1Title": "Quantum", "venn1Sub": "Hilbert Space", "overlapTitle": "Singularity Horizon", "overlapSub": "r_s = 2GM/c²",
                "venn2Title": "Relativistic", "venn2Sub": "Spacetime Metric",
                "side2Title": "Bekenstein-Hawking", "side2Sub": "S = (c³ k / 4 G ħ) · Area",
                "formulaBadge": "QUANTUM GRAVITATIONAL EQUILIBRIUM", "formulaTitle": "Wheeler-DeWitt Invariant & Einstein Field Equation",
                "formulaMathHtml": '<span class="m-var">G<sub>μν</sub></span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-var">Λg<sub>μν</sub></span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-frac"><sup>8πG</sup>/<sub>c<sup>4</sup></sub></span><span class="m-var">⟨T<sub>μν</sub>⟩</span><span class="m-op">,&nbsp;&nbsp;&nbsp;</span><span class="m-op">Ĥ</span><span class="m-bracket">|</span><span class="m-var">Ψ</span><span class="m-bracket">⟩</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-num">0</span>',
                "fTerm1Tag": "Term 1 · Semiclassical Einstein Tensor", "fTerm1Expr": "G_μν + Λg_μν = (8πG/c⁴) ⟨T_μν⟩", "fTerm1Desc": "Spacetime curvature tensor coupled to quantum expectation value of matter-energy stress-energy tensor.",
                "fTerm2Tag": "Term 2 · Wheeler-DeWitt Hamiltonian Constraint", "fTerm2Expr": "Ĥ |Ψ⟩ = 0", "fTerm2Desc": "Diffeomorphism invariance requirement that physical gravitational wavefunctions remain stationary under arbitrary spacetime coordinate transformations."
            },
            "concepts": [
                {"term": "Wheeler-DeWitt Equation", "def": f"Functional differential equation Ĥ|Ψ⟩ = 0 describing the quantum state of the universe without reference to external classical time for \"{query}\"."},
                {"term": "Bekenstein-Hawking Entropy", "def": "Thermodynamic entropy of a black hole proportional to its event horizon surface area: S = (c³ k / 4 G ħ) · Area."},
                {"term": "Holographic Duality (AdS/CFT)", "def": "Equivalence between a gravitational theory in anti-de Sitter bulk spacetime and a conformal field theory on its conformal boundary."},
                {"term": "Diffeomorphism Invariance", "def": "Gauge symmetry of general relativity ensuring physical laws remain invariant under arbitrary smooth coordinate transformations."}
            ],
            "pathway": [
                {"step": 1, "title": f"Formulate 3+1 ADM canonical decomposition of metric spacetime for \"{query}\"", "tag": "Prerequisite", "week": "Stage 1"},
                {"step": 2, "title": "Derive Wheeler-DeWitt Hamiltonian and momentum diffeomorphism constraints", "tag": "Week 1", "week": "Stage 2"},
                {"step": 3, "title": "Analyze loop quantum holonomies and discrete Planck-area spectrum operators", "tag": "Week 2", "week": "Stage 3"},
                {"step": 4, "title": "Calculate holographic entanglement entropy via Ryu-Takayanagi minimal surfaces", "tag": "Week 3", "week": "Stage 4"},
                {"step": 5, "title": "Evaluate black hole thermodynamics and information paradox unitarity bounds", "tag": "Week 4", "week": "Stage 5"}
            ],
            "assessment": [
                f"How does diffeomorphism invariance eliminate the classical time parameter in the Wheeler-DeWitt equation for \"{query}\"?",
                "What mechanism in holographic duality reconciles quantum unitarity with black hole Hawking evaporation?",
                "How do spin networks in loop quantum gravity avoid the continuous curvature singularities of general relativity?",
                "Under what semiclassical conditions does ⟨T_μν⟩ accurately model quantum vacuum fluctuations in curved spacetime?",
                "What observational signatures could detect Planck-scale spacetime discreteness in cosmic microwave background polarization?"
            ],
            "flashcards": [
                {"term": "Wheeler-DeWitt", "def": "Ĥ |Ψ⟩ = 0: canonical quantum gravity equation dictating that the Hamiltonian constraint annihilates the physical state vector."},
                {"term": "Event Horizon", "def": "Causal boundary in spacetime beyond which events cannot affect an outside observer; Area = 4π r_s²."},
                {"term": "Bekenstein-Hawking Bound", "def": "Upper limit on entropy that can be contained within a finite region of space with given energy."},
                {"term": "Spin Network", "def": "One-dimensional graph embedded in spatial manifolds whose edges and vertices carry quantum angular momentum representations."},
                {"term": "Holographic Principle", "def": "Property stating that all information contained in a volume of space is encoded on its lower-dimensional boundary."},
                {"term": "ADM Formalism", "def": "Foliation of four-dimensional spacetime into three-dimensional spatial hypersurfaces parametrized by lapse and shift functions."}
            ]
        }

    # 2. Deep Learning, Foundation Models & Transformer Architectures
    if any(k in q_str for k in ['TRANSFORMER', 'ATTENTION', 'DIFFUSION', 'LLM', 'FOUNDATION MODEL', 'EMBEDDING']) or ('REPRESENTATION' in q_str and 'SWARM' not in full_context):
        return {
            "key": "CS & AI",
            "overviewP1": f"In this research inquiry for <strong>{title}</strong> (Computer Science / AI / Data), ARIA synthesized the architecture and representation learning mechanics of <em>\"{query}\"</em>. In foundation models and neural representation learning, sequence modeling relies on dynamic pairwise affinity computations over high-dimensional latent manifolds. By mapping discrete or continuous inputs into query, key, and value subspaces, attention mechanisms compute content-dependent routing without recurrence bottlenecks.",
            "overviewP2": "The mathematical guarantees are governed by softmax Lipschitz bounds, cross-entropy loss gradients, and residual stream projection geometries. When optimizing this topic, scaled dot-product operations prevent gradient vanishing in large hidden dimensions, while positional encodings inject relational order. This framework unlocks verifiable expressivity bounds, in-context learning capabilities, and compute-optimal scaling laws.",
            "keyConcept": f"<strong>{query}</strong> computes non-local relational representations via scaled dot-product attention, projecting token sequences into shared continuous semantic manifolds.",
            "diagram": {
                "sectionTitle": "Neural Architecture & Transformer Attention Flow",
                "sectionDesc": "In modern deep learning and foundation models, input tokens project into high-dimensional latent subspaces where pairwise attention matrices route information across residual streams. As visualized below, query-key dot products modulate value vectors to achieve dynamic context routing:",
                "box1Title": "Input Sequence Tokens X", "box1Sub": "Embedding R^(n×d) + Position", "arrow1Lbl": "Linear Projections W_q, W_k, W_v",
                "bottleTitle": "⚡ Scaled Dot-Product Attention Engine", "bottleCode": "Softmax(Q K^T / √d_k) · V", "bottleSub": "Multi-Head Cross-Attention Channel",
                "arrow2Lbl": "Context Vectors Z", "box2Title": "Feed-Forward & LayerNorm", "box2Sub": "MLP(Residual) → Logits",
                "feedbackLbl": "↺ Backpropagation & Gradient Descent ∇_W L_CE",
                "side1Title": "Token Embedding Space", "side1Sub": "Semantic Vector Geometry",
                "venn1Title": "Queries Q", "venn1Sub": "Task Demand", "overlapTitle": "Attention Matrix", "overlapSub": "A_ij = exp(q·k)/Z",
                "venn2Title": "Keys K", "venn2Sub": "Context Registry",
                "side2Title": "Residual Stream", "side2Sub": "Identity Path x + f(x)",
                "formulaBadge": "ATTENTION FORMULATION", "formulaTitle": "Scaled Dot-Product Attention Mechanism",
                "formulaMathHtml": '<span class="m-op">Attention</span><span class="m-bracket">(</span><span class="m-var">Q</span><span class="m-op">,</span><span class="m-var">K</span><span class="m-op">,</span><span class="m-var">V</span><span class="m-bracket">)</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-op">softmax</span><span class="m-bracket">(</span><span class="m-frac"><sup>Q K<sup>T</sup></sup>/<sub>√d<sub>k</sub></sub></span><span class="m-bracket">)</span><span class="m-var">V</span>',
                "fTerm1Tag": "Term 1 · Normalized Affinity Weights", "fTerm1Expr": "softmax(Q K^T / √d_k)", "fTerm1Desc": "Pairwise dot-product similarity scaled by square-root of projection dimension d_k to prevent extreme softmax gradients.",
                "fTerm2Tag": "Term 2 · Value Vector Aggregation", "fTerm2Expr": "A · V", "fTerm2Desc": "Convex combination of contextual value representations routed dynamically to the downstream residual layer."
            },
            "concepts": [
                {"term": "Scaled Dot-Product Attention", "def": f"Core transformation mapping query and key-value pairs to output representations based on normalized similarity for \"{query}\"."},
                {"term": "Residual Stream Hypothesis", "def": "Viewing transformer layers as reading from and writing to a central high-dimensional communication highway via identity addition."},
                {"term": "Rotary Position Embedding (RoPE)", "def": "Geometric rotation encoding relative token distances directly into complex inner products without absolute position tables."},
                {"term": "Scaling Laws & Chinchilla Optimal", "def": "Power-law empirical relationship balancing model parameter count and training token volume for compute-optimal loss reduction."}
            ],
            "pathway": [
                {"step": 1, "title": f"Formulate token projection matrices (W_q, W_k, W_v) for \"{query}\"", "tag": "Prerequisite", "week": "Stage 1"},
                {"step": 2, "title": "Implement multi-head attention kernels with causal masking and RoPE embeddings", "tag": "Week 1", "week": "Stage 2"},
                {"step": 3, "title": "Profile memory bandwidth bottlenecks via FlashAttention tiled matrix operations", "tag": "Week 2", "week": "Stage 3"},
                {"step": 4, "title": "Analyze representation drift and attention sink phenomena under long context windows", "tag": "Week 3", "week": "Stage 4"},
                {"step": 5, "title": "Benchmark perplexity scaling and in-context task transfer against standard baselines", "tag": "Week 4", "week": "Stage 5"}
            ],
            "assessment": [
                f"Why is the scaling factor 1/√d_k necessary when computing softmax dot-product attention in \"{query}\"?",
                "How do FlashAttention IO-aware tiling algorithms reduce HBM memory reads from O(N²) to O(N)?",
                "What inductive biases distinguish self-attention layers from standard convolutional or recurrent networks?",
                "How does causal masking preserve autoregressive factorization during generative pre-training?",
                "Can you derive the backward gradient of the scaled attention matrix with respect to query vector Q?"
            ],
            "flashcards": [
                {"term": "Attention(Q,K,V)", "def": "Softmax(Q K^T / √d_k) · V: pairwise dot-product affinity routing value vectors across tokens."},
                {"term": "FlashAttention", "def": "Exact IO-aware attention algorithm computing softmax incrementally using online softmax normalization in SRAM."},
                {"term": "Residual Stream", "def": "Linear summation path x_l = x_(l-1) + SubLayer(x_(l-1)) enabling unimpeded gradient flow during training."},
                {"term": "RoPE", "def": "Rotary Position Embedding: encodes relative position by rotating Query and Key vectors in 2D coordinate slices."},
                {"term": "KV Cache", "def": "Inference memory buffer storing previously computed Key and Value matrices to avoid redundant recalculation."},
                {"term": "Scaling Law", "def": "Empirical power laws relating model performance to compute budget, dataset token size, and parameter scale."}
            ]
        }

    if 'HEALTH' in s or 'LIFE' in s or 'BIO' in s:
        return {
            "key": "HEALTHCARE",
            "overviewP1": f"In this research inquiry for <strong>{title}</strong> (Healthcare & Life Sciences), ARIA synthesized the biophysical foundations of <em>\"{query}\"</em>. In computational molecular therapeutics and precision medicine, predicting macromolecular interactions requires modeling quantum chemical electron distributions and geometric stereochemistry. By projecting 3D atomic coordinates into SE(3)-equivariant latent manifolds, generative models sample de novo ligand conformations that bind target pockets with high affinity and favorable pharmacokinetic properties.",
            "overviewP2": "Thermodynamic stability is governed by Gibbs free energy: binding occurs spontaneously when conformational enthalpy gains overcome the entropic penalty of solvent displacement. When investigating this topic, multi-scale graph neural networks resolve allosteric transitions, pocket plasticity, and hydrogen bonding networks that classical rigid-body docking fails to capture. This framework yields verifiable binding free energy predictions (ΔG_bind), synthetic accessibility scores, and ADMET toxicity guardrails.",
            "keyConcept": f"<strong>{query}</strong> resolves the thermodynamic conformational landscape of biomolecular binding, minimizing Gibbs free energy ΔG_bind while preserving pharmacophore geometry and metabolic stability.",
            "diagram": {
                "sectionTitle": "Biomolecular Docking & Ligand Affinity Manifold",
                "sectionDesc": "In computational drug discovery, candidate ligands and macromolecular receptors interact across complex thermodynamic free-energy surfaces. As visualized below, structural encoders project atomic coordinates into equivariant latent spaces, optimize binding poses through geometric attention, and predict Gibbs binding free energy:",
                "box1Title": "Receptor Target PDB", "box1Sub": "Cryo-EM Pocket E(x_prot)", "arrow1Lbl": "Cavity Code z_pocket",
                "bottleTitle": "⚡ SE(3)-Equivariant Docking Engine", "bottleCode": "ΔG_bind = -RT ln(K_d)", "bottleSub": "Geometric Cross-Attention Bottleneck",
                "arrow2Lbl": "Ligand Graph z_mol", "box2Title": "Candidate Ligand", "box2Sub": "Molecular Graph G(V, E)",
                "feedbackLbl": "↺ Thermodynamic Affinity Optimization -∇_θ ΔG_bind",
                "side1Title": "Pharmacophore Binding Site", "side1Sub": "Hydrogen Bonds & Polar Cavity",
                "venn1Title": "Receptor", "venn1Sub": "Pocket Site", "overlapTitle": "Stable Complex", "overlapSub": "Pose ΔG < 0",
                "venn2Title": "Small Molecule", "venn2Sub": "Active Conformer",
                "side2Title": "ADMET Pharmacokinetics", "side2Sub": "Metabolic Clearance & Safety",
                "formulaBadge": "THERMODYNAMIC BINDING AFFINITY", "formulaTitle": "Gibbs Free Energy & Dissociation Equilibrium",
                "formulaMathHtml": '<span class="m-var">ΔG<sub>bind</sub></span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-op">-</span><span class="m-var">RT</span><span class="m-op">&nbsp;ln</span><span class="m-bracket">(</span><span class="m-var">K<sub>d</sub></span><span class="m-bracket">)</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-var">ΔH<sub>conf</sub></span><span class="m-op">&nbsp;-&nbsp;</span><span class="m-var">T</span><span class="m-var">ΔS<sub>solv</sub></span>',
                "fTerm1Tag": "Term 1 · Standard Dissociation Affinity", "fTerm1Expr": "-RT ln(K_d)", "fTerm1Desc": "Thermal energy scale RT multiplied by logarithmic dissociation constant K_d, quantifying binding spontaneity at standard physiological conditions.",
                "fTerm2Tag": "Term 2 · Enthalpic vs Entropic Balance", "fTerm2Expr": "ΔH_conf - TΔS_solv", "fTerm2Desc": "Specific non-covalent bond formation enthalpy ΔH balanced against conformational freezing and hydrophobic desolvation entropy TΔS."
            },
            "concepts": [
                {"term": "SE(3)-Equivariance", "def": f"Geometric symmetry ensuring molecular coordinate transformations rotate and translate predictably without loss of conformational invariants for \"{query}\"."},
                {"term": "Gibbs Free Energy of Binding (ΔG)", "def": "Thermodynamic potential measuring chemical affinity; spontaneous binding occurs when ΔG < 0, directly relating to the dissociation constant K_d."},
                {"term": "Pharmacophore Topology", "def": "Spatial geometric arrangement of steric and electronic features (hydrogen donors/acceptors, aromatic rings) required for targeted receptor activation."},
                {"term": "ADMET Profile & Bioavailability", "def": "Pharmacokinetic criteria covering Absorption, Distribution, Metabolism, Excretion, and Toxicity governing in-vivo drug viability."}
            ],
            "pathway": [
                {"step": 1, "title": f"Formulate structural pocket coordinates & receptor PDB preparation for \"{query}\"", "tag": "Prerequisite", "week": "Stage 1"},
                {"step": 2, "title": "Construct equivariant SE(3) graph neural network encoders for ligand-receptor complexes", "tag": "Week 1", "week": "Stage 2"},
                {"step": 3, "title": "Generate conformational ensembles via score-based diffusion modeling", "tag": "Week 2", "week": "Stage 3"},
                {"step": 4, "title": "Evaluate thermodynamic binding free energy ΔG and binding pose RMSD", "tag": "Week 3", "week": "Stage 4"},
                {"step": 5, "title": "Filter candidates across Lipinski Rule of 5 and in-silico ADMET toxicity panels", "tag": "Week 4", "week": "Stage 5"}
            ],
            "assessment": [
                f"How does SE(3)-equivariance prevent rotational bias during 3D ligand docking in \"{query}\"?",
                "What thermodynamic factors explain why high enthalpic pocket binding can still fail due to desolvation entropy penalties?",
                "How are torsional angles parameterized when generating candidate conformers over continuous molecular graphs?",
                "How do score-based generative diffusion models avoid steric clashes in dense catalytic binding pockets?",
                "What assays provide wet-lab experimental verification for in-silico surface plasmon resonance (SPR) predictions?"
            ],
            "flashcards": [
                {"term": "SE(3)-Equivariance", "def": "Invariance of physical predictions under arbitrary 3D spatial rotations and translations."},
                {"term": "ΔG_bind", "def": "Gibbs free energy of binding: ΔG = -RT ln(K_d); negative values indicate thermodynamically spontaneous binding."},
                {"term": "K_d (Dissociation)", "def": "Equilibrium dissociation constant; lower values signify higher ligand-receptor binding affinity."},
                {"term": "Lipinski's Rule of 5", "def": "Heuristic guidelines for oral bioavailability: MW < 500 Da, logP < 5, H-donors < 5, H-acceptors < 10."},
                {"term": "Torsional Diffusion", "def": "Generative sampling over flexible dihedral angles to find low-energy bioactive conformations."},
                {"term": "Allosteric Modulation", "def": "Binding at an effector site distinct from the active catalytic cavity that induces structural conformational shifts."}
            ]
        }

    if 'CLIMATE' in s or 'ENERGY' in s or 'ENV' in s:
        return {
            "key": "CLIMATE",
            "overviewP1": f"In this research inquiry for <strong>{title}</strong> (Climate, Energy & Environment), ARIA investigated the earth-system dynamics of <em>\"{query}\"</em>. Accurate modeling of planetary climate digital twins and clean energy grid decarbonization requires solving non-linear partial differential equations across coupled atmosphere, ocean, and terrestrial spheres. By learning continuous operator mappings in Fourier space, neural operators resolve turbulent multi-scale fluid dynamics orders of magnitude faster than numerical solvers.",
            "overviewP2": f"The governing atmospheric physics are anchored in the Navier-Stokes momentum equations and thermodynamic energy conservation. When analyzing \"{query}\", deep neural operators map continuous boundary forcings to global baroclinic states while preserving fundamental conservation invariants (mass continuity ∇·u = 0, vorticity, and geostrophic balance). This synthesis unlocks high-resolution extreme weather forecasting, grid dispatch optimization under intermittent renewables, and climate risk attribution.",
            "keyConcept": f"<strong>{query}</strong> solves continuous spatio-temporal partial differential equations on spherical manifolds, bridging atmospheric continuum mechanics with grid-scale renewable optimization.",
            "diagram": {
                "sectionTitle": "Planetary Spatio-Temporal Dynamics & FNO Flow",
                "sectionDesc": "Global climate modeling and renewable grid integration require solving continuous partial differential equations over spherical manifolds. As visualized below, neural operators map continuous physical forcings into spectral latent modes, predicting Navier-Stokes atmospheric circulation:",
                "box1Title": "Atmospheric State u(x,t)", "box1Sub": "Baroclinic Vorticity & Pressure", "arrow1Lbl": "Modes k_atmos",
                "bottleTitle": "⚡ Fourier Neural Operator (FNO)", "bottleCode": "∂_t u + (u·∇)u = -∇p + ν∇²u", "bottleSub": "Non-Local Spectral Convolution Kernel",
                "arrow2Lbl": "Forcing Fluxes f_ocean", "box2Title": "Ocean & Cryosphere", "box2Sub": "Thermohaline Circulation Model",
                "feedbackLbl": "↺ Conservation Law Regularizer ||∇ · u||² → 0",
                "side1Title": "Spatio-Temporal Sensors", "side1Sub": "ERA5 Reanalysis Grid (0.25°)",
                "venn1Title": "Troposphere", "venn1Sub": "Kinetic Energy", "overlapTitle": "Jet Stream", "overlapSub": "Rossby Waves",
                "venn2Title": "Ocean Basin", "venn2Sub": "Heat Transport",
                "side2Title": "Decarbonized Dispatch", "side2Sub": "Dynamic Renewable Curtailment",
                "formulaBadge": "CONTINUUM MECHANICS & NAVIER-STOKES", "formulaTitle": "Incompressible Navier-Stokes Momentum Conservation",
                "formulaMathHtml": '<span class="m-var">∂<sub>t</sub>u</span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-bracket">(</span><span class="m-var">u</span><span class="m-op">·</span><span class="m-var">∇</span><span class="m-bracket">)</span><span class="m-var">u</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-op">-</span><span class="m-frac"><sup>1</sup>/<sub>ρ</sub></span><span class="m-var">∇p</span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-var">ν∇<sup>2</sup>u</span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-var">f<sub>ext</sub></span>',
                "fTerm1Tag": "Term 1 · Material Convective Acceleration", "fTerm1Expr": "∂_t u + (u · ∇)u", "fTerm1Desc": "Local rate of velocity change combined with non-linear convective advection of momentum across atmospheric fluid parcels.",
                "fTerm2Tag": "Term 2 · Pressure Gradient & Viscous Diffusion", "fTerm2Expr": "-1/ρ ∇p + ν∇²u + f", "fTerm2Desc": "Hydrostatic pressure driving forces damped by kinematic viscosity ν and modulated by external Coriolis and radiative forcings f."
            },
            "concepts": [
                {"term": "Fourier Neural Operator (FNO)", "def": f"Non-local neural operator learning mesh-independent mappings between function spaces for continuous PDEs in \"{query}\"."},
                {"term": "Mass & Energy Conservation Invariants", "def": "Hard physical constraints enforcing divergence-free wind fields (∇·u = 0) and thermodynamic energy preservation."},
                {"term": "Spatio-Temporal Teleconnections", "def": "Long-range oscillatory couplings (such as ENSO and Pacific-North American teleconnections) governing extreme weather."},
                {"term": "Decarbonized Optimal Power Flow (D-OPF)", "def": "Optimization model balancing high-penetration solar and wind inputs against grid inertia and storage battery constraints."}
            ],
            "pathway": [
                {"step": 1, "title": f"Formulate continuous Navier-Stokes PDE boundary conditions for \"{query}\"", "tag": "Prerequisite", "week": "Stage 1"},
                {"step": 2, "title": "Implement Fourier Neural Operator spectral convolution layers over spherical grids", "tag": "Week 1", "week": "Stage 2"},
                {"step": 3, "title": "Train model on multi-decade ERA5 atmospheric reanalysis data with physics loss penalties", "tag": "Week 2", "week": "Stage 3"},
                {"step": 4, "title": "Validate 10-day ensemble forecasting accuracy and baroclinic cyclone track resolution", "tag": "Week 3", "week": "Stage 4"},
                {"step": 5, "title": "Couple atmospheric forecasts to regional renewable microgrid dynamic dispatch controllers", "tag": "Week 4", "week": "Stage 5"}
            ],
            "assessment": [
                f"Why do Fourier Neural Operators generalize across different spatial grid resolutions without retraining in \"{query}\"?",
                "How does soft penalization of divergence ∇·u compare against hard projection methods in spherical manifolds?",
                "What role does geostrophic balance play when predicting atmospheric jet-stream stability?",
                "How are non-linear convective terms discretized to avoid numerical instability during multi-day rollouts?",
                "What techno-economic constraints govern storage battery cycling during dynamic renewable curtailment events?"
            ],
            "flashcards": [
                {"term": "FNO", "def": "Fourier Neural Operator: learns mappings between infinite-dimensional function spaces via spectral domain transforms."},
                {"term": "Navier-Stokes", "def": "Fundamental continuum equations describing the motion of viscous fluid substances."},
                {"term": "ERA5", "def": "ECMWF fifth-generation atmospheric reanalysis dataset providing global hourly climate observations."},
                {"term": "Geostrophic Balance", "def": "Equilibrium between horizontal pressure gradient forces and the Coriolis force in planetary atmospheres."},
                {"term": "Microgrid OPF", "def": "Optimal Power Flow: algorithmic dispatch minimizing carbon emissions while ensuring grid voltage stability."},
                {"term": "Ensemble Forecast", "def": "Running perturbed simulations to quantify epistemic and chaotic atmospheric uncertainty over time."}
            ]
        }

    if 'BUSINESS' in s or 'ECON' in s or 'MANAG' in s:
        return {
            "key": "BUSINESS",
            "overviewP1": f"In this research inquiry for <strong>{title}</strong> (Business, Economics & Management), ARIA investigated the quantitative mechanisms of <em>\"{query}\"</em>. In modern decentralized finance, electronic double auctions, and strategic mechanism design, economic agents optimize bidding strategies under private valuations and asymmetric information. To design markets that are both socially efficient and revenue-optimal, market architectures must ensure dominant-strategy incentive compatibility.",
            "overviewP2": f"The analytical foundations stem from Roger Myerson's seminal virtual valuation theorem and automated market maker (AMM) invariants. When analyzing \"{query}\", strategic bidding functions convert private signals into equilibrium price discovery across automated liquidity pools (x · y = k). This inquiry derives closed-form pricing equilibria, bounds impermanent loss for liquidity providers, and proves collusion-resistance in multi-unit combinatorial auctions.",
            "keyConcept": f"<strong>{query}</strong> characterizes optimal market equilibria and liquidity invariants, enforcing incentive compatibility (truthful revelation) while maximizing economic allocative efficiency.",
            "diagram": {
                "sectionTitle": "Algorithmic Market Mechanism & Liquidity Invariants",
                "sectionDesc": "In automated financial systems and mechanism design, distributed economic agents execute non-cooperative trading strategies under asymmetric private valuations. As visualized below, buyer-seller orders route through constant-product automated market makers to achieve Bayesian-Nash equilibrium:",
                "box1Title": "Liquidity Provider (LP)", "box1Sub": "Inventory Reserves (x, y)", "arrow1Lbl": "Deposit (dx, dy)",
                "bottleTitle": "⚡ Automated Market Maker (AMM)", "bottleCode": "x · y = k (Constant Product)", "bottleSub": "Algorithmic Price Discovery Channel",
                "arrow2Lbl": "Swap (Δx → Δy)", "box2Title": "Strategic Trader", "box2Sub": "Private Valuation v_i ~ F(v)",
                "feedbackLbl": "↺ Arbitrage Elimination & No-Free-Lunch ∇_p |P_amm - P_ext|",
                "side1Title": "Decentralized Order Routing", "side1Sub": "Private Valuations & Slippage",
                "venn1Title": "Token X", "venn1Sub": "Reserve Pool", "overlapTitle": "Equilibrium", "overlapSub": "P* = y / x",
                "venn2Title": "Token Y", "venn2Sub": "Reserve Pool",
                "side2Title": "Incentive Compatibility", "side2Sub": "Myerson Truthful Revelation",
                "formulaBadge": "OPTIMAL MECHANISM DESIGN", "formulaTitle": "Myerson Virtual Valuation & Revenue Maximization",
                "formulaMathHtml": '<span class="m-var">ψ<sub>i</sub></span><span class="m-bracket">(</span><span class="m-var">v<sub>i</sub></span><span class="m-bracket">)</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-var">v<sub>i</sub></span><span class="m-op">&nbsp;-&nbsp;</span><span class="m-frac"><sup>1 - F<sub>i</sub>(v<sub>i</sub>)</sup>/<sub>f<sub>i</sub>(v<sub>i</sub>)</sub></span><span class="m-op">,</span><span class="m-sp">&nbsp;&nbsp;&nbsp;</span><span class="m-var">x</span><span class="m-op">·</span><span class="m-var">y</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-var">k</span>',
                "fTerm1Tag": "Term 1 · Myerson Virtual Valuation", "fTerm1Expr": "v_i - (1 - F_i(v_i)) / f_i(v_i)", "fTerm1Desc": "True private valuation discounted by the hazard rate of information rents to guarantee truthful incentive compatibility in optimal auctions.",
                "fTerm2Tag": "Term 2 · Constant-Product Invariant", "fTerm2Expr": "x · y = k", "fTerm2Desc": "Deterministic bonding curve maintaining constant pool liquidity, fixing marginal exchange price P = y / x across token trades."
            },
            "concepts": [
                {"term": "Constant Product Market Maker (CPMM)", "def": f"Algorithmic pricing invariant (x · y = k) guaranteeing continuous on-chain liquidity without centralized order books for \"{query}\"."},
                {"term": "Myerson Virtual Valuation", "def": "Transformation mapping private agent values to virtual values, where allocating to the highest virtual valuation maximizes expected seller revenue."},
                {"term": "Impermanent Loss", "def": "Opportunity cost incurred by liquidity providers relative to holding underlying assets when token exchange rates diverge from initial deposit ratios."},
                {"term": "Bayesian Nash Equilibrium (BNE)", "def": "Strategy profile where each agent's bidding rule maximizes expected payoff given subjective beliefs over competitor valuation distributions."}
            ],
            "pathway": [
                {"step": 1, "title": f"Formulate agent valuation distributions F(v) and utility payoff functions for \"{query}\"", "tag": "Prerequisite", "week": "Stage 1"},
                {"step": 2, "title": "Derive Myerson virtual valuations and prove revenue equivalence across auction formats", "tag": "Week 1", "week": "Stage 2"},
                {"step": 3, "title": "Model constant-product liquidity pool dynamics and marginal price impact curves", "tag": "Week 2", "week": "Stage 3"},
                {"step": 4, "title": "Analyze arbitrageur MEV (Maximal Extractable Value) dynamics and sandwich attack boundaries", "tag": "Week 3", "week": "Stage 4"},
                {"step": 5, "title": "Design fee-accrual structures and sybil-resistant quadratic funding mechanisms", "tag": "Week 4", "week": "Stage 5"}
            ],
            "assessment": [
                f"Under what conditions does Myerson's optimal auction reduce to a second-price Vickrey auction with reserve price in \"{query}\"?",
                "How does the constant product curve x · y = k establish automatic slippage proportional to trade volume?",
                "What mathematical formula expresses impermanent loss as a function of the price ratio r = P_new / P_old?",
                "How do multi-agent reinforcement learning traders discover arbitrage opportunities across fragmented decentralized liquidity venues?",
                "What mechanism guarantees incentive compatibility when bidders form strategic bidding cartels?"
            ],
            "flashcards": [
                {"term": "x · y = k", "def": "Constant product formula: the invariant product of two token reserves that determines spot price P = y / x."},
                {"term": "Virtual Valuation", "def": "ψ(v) = v - (1 - F(v))/f(v): the effective revenue yield extracted from a bidder of type v."},
                {"term": "Impermanent Loss", "def": "Loss suffered by LPs = 2√r / (1 + r) - 1, where r is the price change ratio."},
                {"term": "MEV", "def": "Maximal Extractable Value: profit earned by reordering, including, or censoring transactions in a block."},
                {"term": "Revelation Principle", "def": "Any equilibrium outcome of any mechanism can be replicated by a direct-revelation truthful mechanism."},
                {"term": "Quadratic Voting", "def": "Collective voting scheme where the cost of cast votes scales quadratically (Cost = Votes²), curbing tyranny of majority."}
            ]
        }

    # Default / CS & AI
    # Default: CS & AI (with dynamic data structures & systems detection)
    q_lower = (query or '').lower()
    is_data_structures = bool(re.search(r'queue|list|stack|tree|heap|graph|hash|sort|search|schedul|memory|cache|buffer|array|algorithm|os|process|thread|concurrency', q_lower))

    if is_data_structures:
        return {
            "key": "CS & AI",
            "overviewP1": f"In this research inquiry for <strong>{title}</strong> (Computer Science / AI / Data), ARIA synthesized the algorithmic architecture and computational complexity of <em>\"{query}\"</em>. In systems engineering and data structure design, organizing elements across linked-node graphs or prioritized levels governs both memory locality and worst-case amortized latency. By decoupling element pointers and scheduling invariants, system kernels prevent resource starvation while achieving optimal O(1) or O(log N) operations.",
            "overviewP2": f"The operational guarantees depend on pointer topology, memory cache dynamics, and synchronization primitives. When implementing \"{query}\", traversal pointers, dynamic reallocation boundaries, and starvation-mitigating aging thresholds ensure deterministic responsiveness under concurrent workloads. This provides rigorous asymptotic bounds, lock-free synchronization patterns, and reproducible benchmarks.",
            "keyConcept": f"<strong>{query}</strong> formalizes the balance between pointer-based dynamic allocation and scheduling prioritization, bounding amortized queue traversal latency while preventing starvation.",
            "diagram": {
                "sectionTitle": "Data Structure Architecture & State Scheduling Flow",
                "sectionDesc": "In operating systems and algorithmic memory management, operations enter prioritized queues backed by pointer nodes. As visualized below, incoming tasks are scheduled across levels, dynamically aged, and dispatched for execution:",
                "box1Title": "Inflow & Node Allocator", "box1Sub": "Node(Data, NextPtr, Prio)", "arrow1Lbl": "Enqueue(p)",
                "bottleTitle": "⚡ Priority Queue Scheduler", "bottleCode": "Q_k -> Node *head", "bottleSub": "O(1) Head Extraction & Pointer Traversal",
                "arrow2Lbl": "Dispatch", "box2Title": "Worker Thread Execution", "box2Sub": "Exec(Slice_k) -> Yield",
                "feedbackLbl": "↺ Dynamic Aging & Level Migration Feedback",
                "side1Title": "Dynamic Heap Storage", "side1Sub": "Linked Pointer Topology",
                "venn1Title": "High Priority", venn1Sub: "Queue Q_0", "overlapTitle": "Queue Migration", "overlapSub": "Aging Threshold",
                "venn2Title": "Lower Priority", "venn2Sub": "Queue Q_k",
                "side2Title": "Starvation Control", "side2Sub": "Anti-Starvation Bound",
                "formulaBadge": "COMPLEXITY & STATE EQUILIBRIUM", "formulaTitle": "Amortized Queue Latency & Aging Bound",
                "formulaMathHtml": '<span class="m-op">min</span><span class="m-sub">T</span><span class="m-sp">&nbsp;</span><span class="m-bracket">[</span><span class="m-term">∑<sub>i=0</sub><sup>K</sup> (w<sub>i</sub> · L<sub>i</sub> / μ<sub>i</sub>)</span><span class="m-bracket">]</span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-param">α</span><span class="m-op">·</span><span class="m-cal">T</span><span class="m-bracket">(</span><span class="m-var">aging</span><span class="m-bracket">)</span>',
                "fTerm1Tag": "Term 1 · Weighted Service Latency", "fTerm1Expr": "∑ w_i · L_i / μ_i", "fTerm1Desc": "Sum of weighted queue lengths L_i across K priority levels divided by service processing rate μ_i.",
                "fTerm2Tag": "Term 2 · Aging Compensation Factor", "fTerm2Expr": "α · T(aging)", "fTerm2Desc": "Starvation mitigation penalty promoting lower-tier tasks after wait duration T(aging)."
            },
            "concepts": [
                {"term": "Pointer Node Topology", "def": f"Memory address referencing allocating dynamic linked list nodes for \"{query}\" without contiguous memory allocation."},
                {"term": "Amortized Time Complexity", "def": "Average runtime per operation over a worst-case sequence of enqueue and dequeue instructions."},
                {"term": "Dynamic Aging & Starvation", "def": "Gradual elevation of task priority based on elapsed queue residency to guarantee finite waiting times."},
                {"term": "Cache Locality & Fragmentation", "def": "Tradeoff between non-contiguous heap memory pointer traversals and CPU cache line eviction rates."}
            ],
            "pathway": [
                {"step": 1, "title": f"Formulate pointer node memory layouts & boundary invariant checks for \"{query}\"", "tag": "Prerequisite", "week": "Stage 1"},
                {"step": 2, "title": "Implement core insertion, traversal, and deletion operations with O(1) invariants", "tag": "Week 1", "week": "Stage 2"},
                {"step": 3, "title": "Design multilevel priority tiers and dynamic aging scheduler logic", "tag": "Week 2", "week": "Stage 3"},
                {"step": 4, "title": "Stress-test under adversarial enqueue bursts and non-stationary task arrival rates", "tag": "Week 3", "week": "Stage 4"},
                {"step": 5, "title": "Profile CPU cache misses, heap fragmentation, and lock-free concurrency scaling", "tag": "Week 4", "week": "Stage 5"}
            ],
            "assessment": [
                f"What is the difference in cache locality between a linked list queue and a contiguous circular ring buffer?",
                f"How does dynamic aging mathematically guarantee starvation-freedom in \"{query}\"?",
                "What concurrency hazards (e.g. ABA problem) emerge when implementing lock-free queue node manipulation?",
                "How does pointer indirection overhead scale under heavy TLB and L1 cache pressure?",
                "Can you derive the amortized time complexity of queue operations under resizing workloads?"
            ],
            "flashcards": [
                {"term": "Linked Queue Node", "def": "Struct containing data payload and a pointer to the successor node in heap memory."},
                {"term": "Multilevel Queue", "def": "Scheduling structure partitioning tasks into multiple queues with distinct priority and quantum rules."},
                {"term": "Starvation", "def": "Condition where low-priority tasks are perpetually preempted by newly arriving high-priority tasks."},
                {"term": "Aging", "def": "Mechanism incrementally raising task priority over time to prevent starvation."},
                {"term": "O(1) Head Operation", "def": "Constant time dequeuing by maintaining an explicit head pointer."},
                {"term": "Cache Line Eviction", "def": "Overhead incurred when traversing scattered non-contiguous memory pointer addresses."}
            ]
        }

    # Check if explicitly about Multi-Agent Systems / Swarms
    is_agent_swarm = any(k in full_context for k in ['AGENT', 'SWARM', 'DEC-POMDP', 'MULTI-AGENT', 'MARL', 'COORDINATION'])
    if is_agent_swarm:
        return {
        "key": "CS & AI",
        "overviewP1": f"In this research inquiry for <strong>{title}</strong> (Computer Science / AI / Data), ARIA analyzed the computational mechanics of <em>\"{query}\"</em>. In autonomous reasoning architectures and distributed agent swarms, high-dimensional observations cannot be naively broadcast across multi-agent clusters. Instead, agents compress state sequences into low-entropy latent embeddings, exchange communicative vectors across an attention-gated bottleneck, and optimize a joint coordination policy. When applied to modern systems, \"{query}\" acts as the critical inductive bias that prevents representational drift and stabilizes long-horizon multi-step planning.",
        "overviewP2": "The formal dynamics demonstrate that multi-agent coordination operates on two tightly coupled manifolds: individual decentralized policy optimization and shared communicative consensus. Under partial observability, value convergence is guaranteed only when the mutual information between agent message codes and environmental state transitions is bounded by a temperature-regularized penalty. Through this grounded formulation, we establish verifiable convergence bounds, empirical sample complexities, and reproducible deployment milestones.",
        "keyConcept": f"<strong>{query}</strong> establishes the algorithmic foundation for coordinating decentralized policies under partial observability, balancing task-driven policy gradients with latent consensus alignment.",
        "diagram": {
            "sectionTitle": "System Architecture & Multi-Agent Dynamics",
            "sectionDesc": "In multi-agent systems, agents cannot simply exchange raw observations due to communication constraints and partial observability. Instead, as visualized below, each agent encodes its state into a compact latent code, transmits it through an attention-gated bottleneck, and converges on an overlapping consensus manifold:",
            "box1Title": "Agent 1 (Policy π₁)", "box1Sub": "State o₁ → Encoder E(o₁)", "arrow1Lbl": "Code z₁",
            "bottleTitle": "⚡ Attention Latent Bottleneck", "bottleCode": "z_shared ∈ ℝ^k", "bottleSub": "Disentangled Cross-Attention Channel",
            "arrow2Lbl": "Code z₂", "box2Title": "Agent 2 (Policy π₂)", "box2Sub": "State o₂ → Decoder D(z)",
            "feedbackLbl": "↺ Multi-Agent Policy Gradient Feedback ∇_θ J(θ)",
            "side1Title": "Decentralized Observation", "side1Sub": "Private Latent Features (o₁)",
            "venn1Title": "Agent 1", "venn1Sub": "Space (o₁)", "overlapTitle": "Consensus", "overlapSub": "z₁ ∩ z₂",
            "venn2Title": "Agent 2", "venn2Sub": "Space (o₂)",
            "side2Title": "Mutual Coordination", "side2Sub": "Emergent Language Space (o₂)",
            "formulaBadge": "MATHEMATICAL FOUNDATION", "formulaTitle": "Multi-Agent Coordination Equilibrium",
            "formulaMathHtml": '<span class="m-op">max</span><span class="m-sub">θ</span><span class="m-sp">&nbsp;</span><span class="m-bb">𝔼</span><span class="m-bracket">[</span><span class="m-sig-wrap"><span class="m-sig-sup">T</span><span class="m-sig">∑</span><span class="m-sig-sub">t=0</span></span><span class="m-term">γ<sup>t</sup> r<sub>t</sub></span><span class="m-bracket">]</span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-param">β</span><span class="m-op">·</span><span class="m-cal">𝕀</span><span class="m-bracket">(</span><span class="m-var">z<sub>1</sub></span><span class="m-op">;</span><span class="m-var">z<sub>2</sub></span><span class="m-op">|</span><span class="m-var">s<sub>t</sub></span><span class="m-bracket">)</span>',
            "fTerm1Tag": "Term 1 · Task Performance Objective", "fTerm1Expr": "𝔼 [ ∑ γᵗ rₜ ]", "fTerm1Desc": "Expected discounted cumulative team reward under joint decentralized policy parameters θ across horizon T.",
            "fTerm2Tag": "Term 2 · Mutual Information Regularizer", "fTerm2Expr": "β · 𝕀(z₁ ; z₂ | sₜ)", "fTerm2Desc": "Information bottleneck penalty weighted by temperature β, aligning agent latent representations into a shared consensus manifold."
        },
        "concepts": [
            {"term": "Dec-POMDP Formulation", "def": f"Decentralized partially observable Markov decision process governing observation and action spaces for \"{query}\"."},
            {"term": "Attention Latent Bottleneck", "def": "Channel compressing continuous state vectors into compact latent codes to maximize mutual task predictability while minimizing bandwidth."},
            {"term": "Centralized Training, Decentralized Execution", "def": "Architectural paradigm allowing critics full state visibility during training while actors execute strictly on private observations."},
            {"term": "Consensus Manifold Alignment", "def": "Geometric criterion guaranteeing that independent gradient trajectories converge onto non-divergent Pareto frontiers."}
        ],
        "pathway": [
            {"step": 1, "title": f"Formulate mathematical Dec-POMDP state-action boundaries for \"{query}\"", "tag": "Prerequisite", "week": "Stage 1"},
            {"step": 2, "title": "Implement attention-gated latent communication bottleneck & message encoders", "tag": "Week 1", "week": "Stage 2"},
            {"step": 3, "title": "Train actor-critic networks under Centralized Training with Decentralized Execution (CTDE)", "tag": "Week 2", "week": "Stage 3"},
            {"step": 4, "title": "Stress-test policy robustness against non-stationary partner drift & packet dropout", "tag": "Week 3", "week": "Stage 4"},
            {"step": 5, "title": "Benchmark convergence rates against QMIX, MAPPO, and standard MADDPG baselines", "tag": "Week 4", "week": "Stage 5"}
        ],
        "assessment": [
            f"How does the information bottleneck temperature β prevent representation collapse in \"{query}\"?",
            "Under what conditions does partial observability cause policy oscillation during decentralized execution?",
            "Can you derive the joint policy gradient update ∇_θ J(θ) for decentralized actor networks?",
            "How does centralized value estimation bypass the environmental non-stationarity introduced by simultaneously learning agents?",
            "What empirical metrics quantify emergent communicative protocols versus random channel noise?"
        ],
        "flashcards": [
            {"term": "CTDE", "def": "Centralized Training with Decentralized Execution: actors see private views while critics observe joint states."},
            {"term": "Dec-POMDP", "def": "Decentralized Partially Observable Markov Decision Process modeling multiple coordinating decision-makers."},
            {"term": "Latent Bottleneck", "def": "Information-theoretic compression channel minimizing redundant state transmission while maximizing mutual utility."},
            {"term": "Non-Stationarity", "def": "Environment transition dynamics shift from the perspective of an individual agent as other agents update policies."},
            {"term": "Policy Entropy", "def": "Stochastic exploration regularizer preventing premature convergence to brittle local equilibria."},
            {"term": "Consensus Manifold", "def": "Low-dimensional geometric sub-space where joint team policies satisfy Pareto optimality."}
        ]
    }

    # General Computational Science & Algorithmic Theory
    return {
        "key": "CS & AI",
        "overviewP1": f"In this research inquiry for <strong>{title}</strong> (Computer Science & Computational Theory), ARIA synthesized the algorithmic principles and formal foundations of <em>\"{query}\"</em>. In computational complexity theory and software systems design, implementing \"{query}\" requires balancing deterministic state transitions, asymptotic memory overhead, and computational efficiency. By establishing rigorous asymptotic bounds and invariant properties, modern computer science structures predictable, high-throughput computational pipelines.",
        "overviewP2": "The analytical foundations rest upon recursive divide-and-conquer master equations and state transition graphs. When optimizing this inquiry, deterministic invariants eliminate redundant computation, minimize cache line thrashing, and maintain bounded asymptotic growth under adversarial workloads. This synthesis establishes verifiable time-space complexity tradeoffs, provable correctness invariants, and reproducible benchmarks.",
        "keyConcept": f"<strong>{query}</strong> defines the state transition invariants and asymptotic complexity bounds governing computational performance, ensuring correctness under adversarial inputs.",
        "diagram": {
            "sectionTitle": "Computational Architecture & Algorithmic State Flow",
            "sectionDesc": "In theoretical computer science and algorithmic engineering, computational tasks transition across discrete machine states. As visualized below, input problem instances pass through deterministic transformation kernels to yield optimal solutions bounded by asymptotic complexity bounds:",
            "box1Title": "Problem Instance (Input X)", "box1Sub": "Size |X| = n · State Space S", "arrow1Lbl": "Parse & Invariant Check",
            "bottleTitle": "⚡ Algorithmic Transformation Kernel", "bottleCode": "T(n) = a T(n/b) + f(n)", "bottleSub": "Optimal State Transition Engine",
            "arrow2Lbl": "Solution Y", "box2Title": "Terminal State / Solution", "box2Sub": "Correctness Invariant & Cost C(Y)",
            "feedbackLbl": "↺ Dynamic Optimization & Convergence Bounds",
            "side1Title": "Worst-Case Complexity", "side1Sub": "Asymptotic Bound O(f(n))",
            "venn1Title": "Deterministic", "venn1Sub": "Polynomial Space P", overlapTitle: "Optimum", overlapSub: "Pareto Frontier",
            "venn2Title": "Non-Deterministic", "venn2Sub": "Verification Space NP",
            "side2Title": "Memory Invariant", "side2Sub": "Space Footprint Ω(g(n))",
            "formulaBadge": "COMPLEXITY & RECURRENCE THEOREM", "formulaTitle": "Master Recurrence Relation for Divide-and-Conquer",
            "formulaMathHtml": '<span class="m-var">T</span><span class="m-bracket">(</span><span class="m-var">n</span><span class="m-bracket">)</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-var">a</span><span class="m-var">T</span><span class="m-bracket">(</span><span class="m-frac"><sup>n</sup>/<sub>b</sub></span><span class="m-bracket">)</span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-var">f</span><span class="m-bracket">(</span><span class="m-var">n</span><span class="m-bracket">)</span><span class="m-op">,&nbsp;&nbsp;&nbsp;</span><span class="m-var">a</span><span class="m-op">&nbsp;≥&nbsp;</span><span class="m-num">1</span><span class="m-op">,&nbsp;</span><span class="m-var">b</span><span class="m-op">&nbsp;&gt;&nbsp;</span><span class="m-num">1</span>',
            "fTerm1Tag": "Term 1 · Recursive Subproblem Work", "fTerm1Expr": "a · T(n/b)", "fTerm1Desc": "Branching factor a subproblems, each operating over reduced input size n/b.",
            "fTerm2Tag": "Term 2 · Partition and Combine Overhead", "fTerm2Expr": "f(n)", "fTerm2Desc": "Work required to divide problem and combine intermediate subproblem results into final solution."
        },
        "concepts": [
            {"term": "Asymptotic Time Complexity", "def": f"Upper and lower mathematical limits on computational resource usage as input size n approaches infinity for \"{query}\"."},
            {"term": "State Transition Invariant", "def": "Logical condition that remains true across every iteration or recursive step of an algorithm, proving correctness."},
            {"term": "Divide-and-Conquer", "def": "Algorithmic paradigm breaking a problem into independent subproblems of the same type until simple enough to solve directly."},
            {"term": "Space-Time Tradeoff", "def": "Fundamental property where algorithm runtime can be decreased by increasing memory storage, or vice versa."}
        ],
        "pathway": [
            {"step": 1, "title": f"Formalize input/output specifications and state invariants for \"{query}\"", "tag": "Prerequisite", "week": "Stage 1"},
            {"step": 2, "title": "Formulate recurrence relations and derive asymptotic time-space bounds", "tag": "Week 1", "week": "Stage 2"},
            {"step": 3, "title": "Implement core algorithmic routines with memory-efficient data structures", "tag": "Week 2", "week": "Stage 2"},
            {"step": 4, "title": "Stress-test boundary conditions and worst-case input configurations", "tag": "Week 3", "week": "Stage 4"},
            {"step": 5, "title": "Benchmark empirical latency and profile cache locality against standard baselines", "tag": "Week 4", "week": "Stage 5"}
        ],
        "assessment": [
            f"How does the Master Theorem characterize the asymptotic runtime of \"{query}\" across cases?",
            "What loop invariant guarantees inductive correctness during execution?",
            "How does cache locality influence real-world wall-clock runtime compared to asymptotic O(n) bounds?",
            "Under what adversarial workloads does average-case time degrade toward worst-case bounds?",
            "How can space-time tradeoffs optimize memory consumption without exceeding latency constraints?"
        ],
        "flashcards": [
            {"term": "Master Theorem", "def": "T(n) = a T(n/b) + f(n): analytic formula determining big-O bounds for divide-and-conquer recurrences."},
            {"term": "Loop Invariant", "def": "A formal assertion that must be true before and after each loop iteration to establish total algorithm correctness."},
            {"term": "Amortized Cost", "def": "Average cost per operation over a sequence of operations, guaranteeing long-term algorithmic bounds."},
            {"term": "Big-O Notation", "def": "O(g(n)): mathematical upper bound describing the limiting behavior of a function when the argument tends toward a particular value."},
            {"term": "Cache Oblivious", "def": "Algorithm designed to take advantage of CPU cache hierarchies without having cache size as an explicit parameter."},
            {"term": "NP-Completeness", "def": "Class of computational decision problems for which no polynomial-time solving algorithm is known, but solutions are verifiable in polynomial time."}
        ]
    }

