// ── DOMAIN RESEARCH & DIAGRAM TEMPLATES ──
function getDomainTemplate(disciplineCode, disciplineName, query, title) {
  const qStr = (query || '').toUpperCase();
  const fullContext = `${query || ''} ${title || ''} ${disciplineCode || ''} ${disciplineName || ''}`.toUpperCase();
  const str = `${disciplineCode || ''} ${disciplineName || ''}`.toUpperCase();

  // 1. Quantum Physics, General Relativity & Theoretical Mechanics
  if (qStr.includes('QUANTUM') || qStr.includes('GRAVITY') || qStr.includes('SPACETIME') || qStr.includes('RELATIV') || qStr.includes('BLACK HOLE') || qStr.includes('WHEELER') || qStr.includes('COSMO') || qStr.includes('STRING THEORY') || qStr.includes('SCHRODINGER') || qStr.includes('PARTICLE') || fullContext.includes('QUANTUM MATERIALS')) {
    return {
      key: 'ENGINEERING',
      overviewP1: `In this research inquiry for <strong>${title}</strong> (Physics & Mathematical Sciences), ARIA synthesized the first-principles foundations of <em>"${query}"</em>. In non-perturbative quantum gravity and relativistic field theory, unifying general relativity with quantum mechanics requires reconciling smooth Lorentzian spacetime manifolds with the discrete probabilistic superposition of quantum states. By formulating path integrals over geometric configurations, modern theoretical physics bridges macroscopic curvature with microscopic Planck-scale entanglement.`,
      overviewP2: `The governing dynamics are anchored in the Wheeler-DeWitt Hamiltonian constraint $\\hat{H}\\vert\\Psi\\rangle = 0$ and the semiclassical Einstein field equations. When investigating "${query}", gravitational action functionals and holographic boundary dualities establish how microscopic quantum degrees of freedom project onto macroscopic event horizons without loss of unitarity. This inquiry derives verifiable curvature bounds, holographic entropy scaling (Bekenstein-Hawking bound), and singularity resolution pathways.`,
      keyConcept: `<strong>${query}</strong> characterizes the emergence of spacetime curvature from quantum entanglement and path-integral invariants, satisfying Hamiltonian diffeomorphism constraints across causal horizons.`,
      diagram: {
        sectionTitle: "Quantum Gravity & Spacetime Manifold Equilibrium",
        sectionDesc: "In quantum gravity and relativistic physics, smooth spacetime geometry emerges from underlying microscopic quantum state superpositions. As visualized below, quantum geometric operators evaluate path integrals across Wheeler-DeWitt constraints to yield macroscopic general relativistic solutions:",
        box1Title: "Microscopic Quantum State |Ψ⟩", box1Sub: "Hilbert Space Holonomies & Spin Networks", arrow1Lbl: "Metric Tensor g_μν",
        bottleTitle: "⚡ Wheeler-DeWitt Quantum Constraint", bottleCode: "Ĥ |Ψ⟩ = 0 (Diffeomorphism Invariance)", bottleSub: "Hamiltonian Constraint on Spacetime 3-Geometries",
        arrow2Lbl: "Einstein-Hilbert S_EH", box2Title: "Macroscopic Curved Spacetime", box2Sub: "Geodesic Trajectory & Curvature R_μν",
        feedbackLbl: "↺ Holographic Boundary & Ryu-Takayanagi Entropy ∇_A S_BH",
        side1Title: "Planck Scale Geometry", side1Sub: "Area Operator Spectra l_P²",
        venn1Title: "Quantum", venn1Sub: "Hilbert Space", overlapTitle: "Singularity Horizon", overlapSub: "r_s = 2GM/c²",
        venn2Title: "Relativistic", venn2Sub: "Spacetime Metric",
        side2Title: "Bekenstein-Hawking", side2Sub: "S = (c³ k / 4 G ħ) · Area",
        formulaBadge: "QUANTUM GRAVITATIONAL EQUILIBRIUM", formulaTitle: "Wheeler-DeWitt Invariant & Einstein Field Equation",
        formulaMathHtml: `<span class="m-var">G<sub>μν</sub></span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-var">Λg<sub>μν</sub></span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-frac"><sup>8πG</sup>/<sub>c<sup>4</sup></sub></span><span class="m-var">⟨T<sub>μν</sub>⟩</span><span class="m-op">,&nbsp;&nbsp;&nbsp;</span><span class="m-op">Ĥ</span><span class="m-bracket">|</span><span class="m-var">Ψ</span><span class="m-bracket">⟩</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-num">0</span>`,
        fTerm1Tag: "Term 1 · Semiclassical Einstein Tensor", fTerm1Expr: "G_μν + Λg_μν = (8πG/c⁴) ⟨T_μν⟩", fTerm1Desc: "Spacetime curvature tensor coupled to quantum expectation value of matter-energy stress-energy tensor.",
        fTerm2Tag: "Term 2 · Wheeler-DeWitt Hamiltonian Constraint", fTerm2Expr: "Ĥ |Ψ⟩ = 0", fTerm2Desc: "Diffeomorphism invariance requirement that physical gravitational wavefunctions remain stationary under arbitrary spacetime coordinate transformations."
      },
      concepts: [
        { term: "Wheeler-DeWitt Equation", def: `Functional differential equation Ĥ|Ψ⟩ = 0 describing the quantum state of the universe without reference to external classical time for "${query}".` },
        { term: "Bekenstein-Hawking Entropy", def: "Thermodynamic entropy of a black hole proportional to its event horizon surface area: S = (c³ k / 4 G ħ) · Area." },
        { term: "Holographic Duality (AdS/CFT)", def: "Equivalence between a gravitational theory in anti-de Sitter bulk spacetime and a conformal field theory on its conformal boundary." },
        { term: "Diffeomorphism Invariance", def: "Gauge symmetry of general relativity ensuring physical laws remain invariant under arbitrary smooth coordinate transformations." }
      ],
      pathway: [
        { step: 1, title: `Formulate 3+1 ADM canonical decomposition of metric spacetime for "${query}"`, tag: "Prerequisite", week: "Stage 1" },
        { step: 2, title: `Derive Wheeler-DeWitt Hamiltonian and momentum diffeomorphism constraints`, tag: "Week 1", week: "Stage 2" },
        { step: 3, title: `Analyze loop quantum holonomies and discrete Planck-area spectrum operators`, tag: "Week 2", week: "Stage 3" },
        { step: 4, title: `Calculate holographic entanglement entropy via Ryu-Takayanagi minimal surfaces`, tag: "Week 3", week: "Stage 4" },
        { step: 5, title: `Evaluate black hole thermodynamics and information paradox unitarity bounds`, tag: "Week 4", week: "Stage 5" }
      ],
      assessment: [
        `How does diffeomorphism invariance eliminate the classical time parameter in the Wheeler-DeWitt equation for "${query}"?`,
        `What mechanism in holographic duality reconciles quantum unitarity with black hole Hawking evaporation?`,
        `How do spin networks in loop quantum gravity avoid the continuous curvature singularities of general relativity?`,
        `Under what semiclassical conditions does ⟨T_μν⟩ accurately model quantum vacuum fluctuations in curved spacetime?`,
        `What observational signatures could detect Planck-scale spacetime discreteness in cosmic microwave background polarization?`
      ],
      flashcards: [
        { term: "Wheeler-DeWitt", def: "Ĥ |Ψ⟩ = 0: canonical quantum gravity equation dictating that the Hamiltonian constraint annihilates the physical state vector." },
        { term: "Event Horizon", def: "Causal boundary in spacetime beyond which events cannot affect an outside observer; Area = 4π r_s²." },
        { term: "Bekenstein-Hawking Bound", def: "Upper limit on entropy that can be contained within a finite region of space with given energy." },
        { term: "Spin Network", def: "One-dimensional graph embedded in spatial manifolds whose edges and vertices carry quantum angular momentum representations." },
        { term: "Holographic Principle", def: "Property stating that all information contained in a volume of space is encoded on its lower-dimensional boundary." },
        { term: "ADM Formalism", def: "Foliation of four-dimensional spacetime into three-dimensional spatial hypersurfaces parametrized by lapse and shift functions." }
      ]
    };
  }

  // 2. Deep Learning, Foundation Models & Transformer Architectures
  if (qStr.includes('TRANSFORMER') || qStr.includes('ATTENTION') || qStr.includes('DIFFUSION') || qStr.includes('LLM') || qStr.includes('FOUNDATION MODEL') || qStr.includes('EMBEDDING') || (qStr.includes('REPRESENTATION') && !fullContext.includes('SWARM'))) {
    return {
      key: 'CS & AI',
      overviewP1: `In this research inquiry for <strong>${title}</strong> (Computer Science / AI / Data), ARIA synthesized the architecture and representation learning mechanics of <em>"${query}"</em>. In foundation models and neural representation learning, sequence modeling relies on dynamic pairwise affinity computations over high-dimensional latent manifolds. By mapping discrete or continuous inputs into query, key, and value subspaces, attention mechanisms compute content-dependent routing without recurrence bottlenecks.`,
      overviewP2: `The mathematical guarantees are governed by softmax Lipschitz bounds, cross-entropy loss gradients, and residual stream projection geometries. When optimizing "${query}", scaled dot-product operations prevent gradient vanishing in large hidden dimensions, while positional encodings inject relational order. This framework unlocks verifiable expressivity bounds, in-context learning capabilities, and compute-optimal scaling laws.`,
      keyConcept: `<strong>${query}</strong> computes non-local relational representations via scaled dot-product attention, projecting token sequences into shared continuous semantic manifolds.`,
      diagram: {
        sectionTitle: "Neural Architecture & Transformer Attention Flow",
        sectionDesc: "In modern deep learning and foundation models, input tokens project into high-dimensional latent subspaces where pairwise attention matrices route information across residual streams. As visualized below, query-key dot products modulate value vectors to achieve dynamic context routing:",
        box1Title: "Input Sequence Tokens X", box1Sub: "Embedding R^(n×d) + Position", arrow1Lbl: "Linear Projections W_q, W_k, W_v",
        bottleTitle: "⚡ Scaled Dot-Product Attention Engine", bottleCode: "Softmax(Q K^T / √d_k) · V", bottleSub: "Multi-Head Cross-Attention Channel",
        arrow2Lbl: "Context Vectors Z", box2Title: "Feed-Forward & LayerNorm", box2Sub: "MLP(Residual) → Logits",
        feedbackLbl: "↺ Backpropagation & Gradient Descent ∇_W L_CE",
        side1Title: "Token Embedding Space", side1Sub: "Semantic Vector Geometry",
        venn1Title: "Queries Q", venn1Sub: "Task Demand", overlapTitle: "Attention Matrix", overlapSub: "A_ij = exp(q·k)/Z",
        venn2Title: "Keys K", venn2Sub: "Context Registry",
        side2Title: "Residual Stream", side2Sub: "Identity Path x + f(x)",
        formulaBadge: "ATTENTION FORMULATION", formulaTitle: "Scaled Dot-Product Attention Mechanism",
        formulaMathHtml: `<span class="m-op">Attention</span><span class="m-bracket">(</span><span class="m-var">Q</span><span class="m-op">,</span><span class="m-var">K</span><span class="m-op">,</span><span class="m-var">V</span><span class="m-bracket">)</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-op">softmax</span><span class="m-bracket">(</span><span class="m-frac"><sup>Q K<sup>T</sup></sup>/<sub>√d<sub>k</sub></sub></span><span class="m-bracket">)</span><span class="m-var">V</span>`,
        fTerm1Tag: "Term 1 · Normalized Affinity Weights", fTerm1Expr: "softmax(Q K^T / √d_k)", fTerm1Desc: "Pairwise dot-product similarity scaled by square-root of projection dimension d_k to prevent extreme softmax gradients.",
        fTerm2Tag: "Term 2 · Value Vector Aggregation", fTerm2Expr: "A · V", fTerm2Desc: "Convex combination of contextual value representations routed dynamically to the downstream residual layer."
      },
      concepts: [
        { term: "Scaled Dot-Product Attention", def: `Core transformation mapping query and key-value pairs to output representations based on normalized similarity for "${query}".` },
        { term: "Residual Stream Hypothesis", def: "Viewing transformer layers as reading from and writing to a central high-dimensional communication highway via identity addition." },
        { term: "Rotary Position Embedding (RoPE)", def: "Geometric rotation encoding relative token distances directly into complex inner products without absolute position tables." },
        { term: "Scaling Laws & Chinchilla Optimal", def: "Power-law empirical relationship balancing model parameter count and training token volume for compute-optimal loss reduction." }
      ],
      pathway: [
        { step: 1, title: `Formulate token projection matrices (W_q, W_k, W_v) for "${query}"`, tag: "Prerequisite", week: "Stage 1" },
        { step: 2, title: `Implement multi-head attention kernels with causal masking and RoPE embeddings`, tag: "Week 1", week: "Stage 2" },
        { step: 3, title: `Profile memory bandwidth bottlenecks via FlashAttention tiled matrix operations`, tag: "Week 2", week: "Stage 3" },
        { step: 4, title: `Analyze representation drift and attention sink phenomena under long context windows`, tag: "Week 3", week: "Stage 4" },
        { step: 5, title: `Benchmark perplexity scaling and in-context task transfer against standard baselines`, tag: "Week 4", week: "Stage 5" }
      ],
      assessment: [
        `Why is the scaling factor 1/√d_k necessary when computing softmax dot-product attention in "${query}"?`,
        `How do FlashAttention IO-aware tiling algorithms reduce HBM memory reads from O(N²) to O(N)?`,
        `What inductive biases distinguish self-attention layers from standard convolutional or recurrent networks?`,
        `How does causal masking preserve autoregressive factorization during generative pre-training?`,
        `Can you derive the backward gradient of the scaled attention matrix with respect to query vector Q?`
      ],
      flashcards: [
        { term: "Attention(Q,K,V)", def: "Softmax(Q K^T / √d_k) · V: pairwise dot-product affinity routing value vectors across tokens." },
        { term: "FlashAttention", def: "Exact IO-aware attention algorithm computing softmax incrementally using online softmax normalization in SRAM." },
        { term: "Residual Stream", def: "Linear summation path x_l = x_(l-1) + SubLayer(x_(l-1)) enabling unimpeded gradient flow during training." },
        { term: "RoPE", def: "Rotary Position Embedding: encodes relative position by rotating Query and Key vectors in 2D coordinate slices." },
        { term: "KV Cache", def: "Inference memory buffer storing previously computed Key and Value matrices to avoid redundant recalculation." },
        { term: "Scaling Law", def: "Empirical power laws relating model performance to compute budget, dataset token size, and parameter scale." }
      ]
    };
  }

  if (str.includes('HEALTH') || str.includes('LIFE') || str.includes('BIO')) {
    return {
      key: 'HEALTHCARE',
      overviewP1: `In this research inquiry for <strong>${title}</strong> (Healthcare & Life Sciences), ARIA synthesized the biophysical foundations of <em>"${query}"</em>. In computational molecular therapeutics and precision medicine, predicting macromolecular interactions requires modeling quantum chemical electron distributions and geometric stereochemistry. By projecting 3D atomic coordinates into SE(3)-equivariant latent manifolds, generative models sample de novo ligand conformations that bind target pockets with high affinity and favorable pharmacokinetic properties.`,
      overviewP2: `Thermodynamic stability is governed by Gibbs free energy: binding occurs spontaneously when conformational enthalpy gains overcome the entropic penalty of solvent displacement. When investigating "${query}", multi-scale graph neural networks resolve allosteric transitions, pocket plasticity, and hydrogen bonding networks that classical rigid-body docking fails to capture. This framework yields verifiable binding free energy predictions (ΔG_bind), synthetic accessibility scores, and ADMET toxicity guardrails.`,
      keyConcept: `<strong>${query}</strong> resolves the thermodynamic conformational landscape of biomolecular binding, minimizing Gibbs free energy ΔG_bind while preserving pharmacophore geometry and metabolic stability.`,
      diagram: {
        sectionTitle: "Biomolecular Docking & Ligand Affinity Manifold",
        sectionDesc: "In computational drug discovery, candidate ligands and macromolecular receptors interact across complex thermodynamic free-energy surfaces. As visualized below, structural encoders project atomic coordinates into equivariant latent spaces, optimize binding poses through geometric attention, and predict Gibbs binding free energy:",
        box1Title: "Receptor Target PDB", box1Sub: "Cryo-EM Pocket E(x_prot)", arrow1Lbl: "Cavity Code z_pocket",
        bottleTitle: "⚡ SE(3)-Equivariant Docking Engine", bottleCode: "ΔG_bind = -RT ln(K_d)", bottleSub: "Geometric Cross-Attention Bottleneck",
        arrow2Lbl: "Ligand Graph z_mol", box2Title: "Candidate Ligand", box2Sub: "Molecular Graph G(V, E)",
        feedbackLbl: "↺ Thermodynamic Affinity Optimization -∇_θ ΔG_bind",
        side1Title: "Pharmacophore Binding Site", side1Sub: "Hydrogen Bonds & Polar Cavity",
        venn1Title: "Receptor", venn1Sub: "Pocket Site", overlapTitle: "Stable Complex", overlapSub: "Pose ΔG < 0",
        venn2Title: "Small Molecule", venn2Sub: "Active Conformer",
        side2Title: "ADMET Pharmacokinetics", side2Sub: "Metabolic Clearance & Safety",
        formulaBadge: "THERMODYNAMIC BINDING AFFINITY", formulaTitle: "Gibbs Free Energy & Dissociation Equilibrium",
        formulaMathHtml: `<span class="m-var">ΔG<sub>bind</sub></span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-op">-</span><span class="m-var">RT</span><span class="m-op">&nbsp;ln</span><span class="m-bracket">(</span><span class="m-var">K<sub>d</sub></span><span class="m-bracket">)</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-var">ΔH<sub>conf</sub></span><span class="m-op">&nbsp;-&nbsp;</span><span class="m-var">T</span><span class="m-var">ΔS<sub>solv</sub></span>`,
        fTerm1Tag: "Term 1 · Standard Dissociation Affinity", fTerm1Expr: "-RT ln(K_d)", fTerm1Desc: "Thermal energy scale RT multiplied by logarithmic dissociation constant K_d, quantifying binding spontaneity at standard physiological conditions.",
        fTerm2Tag: "Term 2 · Enthalpic vs Entropic Balance", fTerm2Expr: "ΔH_conf - TΔS_solv", fTerm2Desc: "Specific non-covalent bond formation enthalpy ΔH balanced against conformational freezing and hydrophobic desolvation entropy TΔS."
      },
      concepts: [
        { term: "SE(3)-Equivariance", def: `Geometric symmetry ensuring molecular coordinate transformations rotate and translate predictably without loss of conformational invariants for "${query}".` },
        { term: "Gibbs Free Energy of Binding (ΔG)", def: "Thermodynamic potential measuring chemical affinity; spontaneous binding occurs when ΔG < 0, directly relating to the dissociation constant K_d." },
        { term: "Pharmacophore Topology", def: "Spatial geometric arrangement of steric and electronic features (hydrogen donors/acceptors, aromatic rings) required for targeted receptor activation." },
        { term: "ADMET Profile & Bioavailability", def: "Pharmacokinetic criteria covering Absorption, Distribution, Metabolism, Excretion, and Toxicity governing in-vivo drug viability." }
      ],
      pathway: [
        { step: 1, title: `Formulate structural pocket coordinates & receptor PDB preparation for "${query}"`, tag: "Prerequisite", week: "Stage 1" },
        { step: 2, title: `Construct equivariant SE(3) graph neural network encoders for ligand-receptor complexes`, tag: "Week 1", week: "Stage 2" },
        { step: 3, title: `Generate conformational ensembles via score-based diffusion modeling`, tag: "Week 2", week: "Stage 3" },
        { step: 4, title: `Evaluate thermodynamic binding free energy ΔG and binding pose RMSD`, tag: "Week 3", week: "Stage 4" },
        { step: 5, title: `Filter candidates across Lipinski Rule of 5 and in-silico ADMET toxicity panels`, tag: "Week 4", week: "Stage 5" }
      ],
      assessment: [
        `How does SE(3)-equivariance prevent rotational bias during 3D ligand docking in "${query}"?`,
        `What thermodynamic factors explain why high enthalpic pocket binding can still fail due to desolvation entropy penalties?`,
        `How are torsional angles parameterized when generating candidate conformers over continuous molecular graphs?`,
        `How do score-based generative diffusion models avoid steric clashes in dense catalytic binding pockets?`,
        `What assays provide wet-lab experimental verification for in-silico surface plasmon resonance (SPR) predictions?`
      ],
      flashcards: [
        { term: "SE(3)-Equivariance", def: "Invariance of physical predictions under arbitrary 3D spatial rotations and translations." },
        { term: "ΔG_bind", def: "Gibbs free energy of binding: ΔG = -RT ln(K_d); negative values indicate thermodynamically spontaneous binding." },
        { term: "K_d (Dissociation)", def: "Equilibrium dissociation constant; lower values signify higher ligand-receptor binding affinity." },
        { term: "Lipinski's Rule of 5", def: "Heuristic guidelines for oral bioavailability: MW < 500 Da, logP < 5, H-donors < 5, H-acceptors < 10." },
        { term: "Torsional Diffusion", def: "Generative sampling over flexible dihedral angles to find low-energy bioactive conformations." },
        { term: "Allosteric Modulation", def: "Binding at an effector site distinct from the active catalytic cavity that induces structural conformational shifts." }
      ]
    };
  }

  if (str.includes('CLIMATE') || str.includes('ENERGY') || str.includes('ENV')) {
    return {
      key: 'CLIMATE',
      overviewP1: `In this research inquiry for <strong>${title}</strong> (Climate, Energy & Environment), ARIA investigated the earth-system dynamics of <em>"${query}"</em>. Accurate modeling of planetary climate digital twins and clean energy grid decarbonization requires solving non-linear partial differential equations across coupled atmosphere, ocean, and terrestrial spheres. By learning continuous operator mappings in Fourier space, neural operators resolve turbulent multi-scale fluid dynamics orders of magnitude faster than numerical solvers.`,
      overviewP2: `The governing atmospheric physics are anchored in the Navier-Stokes momentum equations and thermodynamic energy conservation. When analyzing "${query}", deep neural operators map continuous boundary forcings to global baroclinic states while preserving fundamental conservation invariants (mass continuity ∇·u = 0, vorticity, and geostrophic balance). This synthesis unlocks high-resolution extreme weather forecasting, grid dispatch optimization under intermittent renewables, and climate risk attribution.`,
      keyConcept: `<strong>${query}</strong> solves continuous spatio-temporal partial differential equations on spherical manifolds, bridging atmospheric continuum mechanics with grid-scale renewable optimization.`,
      diagram: {
        sectionTitle: "Planetary Spatio-Temporal Dynamics & FNO Flow",
        sectionDesc: "Global climate modeling and renewable grid integration require solving continuous partial differential equations over spherical manifolds. As visualized below, neural operators map continuous physical forcings into spectral latent modes, predicting Navier-Stokes atmospheric circulation:",
        box1Title: "Atmospheric State u(x,t)", box1Sub: "Baroclinic Vorticity & Pressure", arrow1Lbl: "Modes k_atmos",
        bottleTitle: "⚡ Fourier Neural Operator (FNO)", bottleCode: "∂_t u + (u·∇)u = -∇p + ν∇²u", bottleSub: "Non-Local Spectral Convolution Kernel",
        arrow2Lbl: "Forcing Fluxes f_ocean", box2Title: "Ocean & Cryosphere", box2Sub: "Thermohaline Circulation Model",
        feedbackLbl: "↺ Conservation Law Regularizer ||∇ · u||² → 0",
        side1Title: "Spatio-Temporal Sensors", side1Sub: "ERA5 Reanalysis Grid (0.25°)",
        venn1Title: "Troposphere", venn1Sub: "Kinetic Energy", overlapTitle: "Jet Stream", overlapSub: "Rossby Waves",
        venn2Title: "Ocean Basin", venn2Sub: "Heat Transport",
        side2Title: "Decarbonized Dispatch", side2Sub: "Dynamic Renewable Curtailment",
        formulaBadge: "CONTINUUM MECHANICS & NAVIER-STOKES", formulaTitle: "Incompressible Navier-Stokes Momentum Conservation",
        formulaMathHtml: `<span class="m-var">∂<sub>t</sub>u</span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-bracket">(</span><span class="m-var">u</span><span class="m-op">·</span><span class="m-var">∇</span><span class="m-bracket">)</span><span class="m-var">u</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-op">-</span><span class="m-frac"><sup>1</sup>/<sub>ρ</sub></span><span class="m-var">∇p</span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-var">ν∇<sup>2</sup>u</span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-var">f<sub>ext</sub></span>`,
        fTerm1Tag: "Term 1 · Material Convective Acceleration", fTerm1Expr: "∂_t u + (u · ∇)u", fTerm1Desc: "Local rate of velocity change combined with non-linear convective advection of momentum across atmospheric fluid parcels.",
        fTerm2Tag: "Term 2 · Pressure Gradient & Viscous Diffusion", fTerm2Expr: "-1/ρ ∇p + ν∇²u + f", fTerm2Desc: "Hydrostatic pressure driving forces damped by kinematic viscosity ν and modulated by external Coriolis and radiative forcings f."
      },
      concepts: [
        { term: "Fourier Neural Operator (FNO)", def: `Non-local neural operator learning mesh-independent mappings between function spaces for continuous PDEs in "${query}".` },
        { term: "Mass & Energy Conservation Invariants", def: "Hard physical constraints enforcing divergence-free wind fields (∇·u = 0) and thermodynamic energy preservation." },
        { term: "Spatio-Temporal Teleconnections", def: "Long-range oscillatory couplings (such as ENSO and Pacific-North American teleconnections) governing extreme weather." },
        { term: "Decarbonized Optimal Power Flow (D-OPF)", def: "Optimization model balancing high-penetration solar and wind inputs against grid inertia and storage battery constraints." }
      ],
      pathway: [
        { step: 1, title: `Formulate continuous Navier-Stokes PDE boundary conditions for "${query}"`, tag: "Prerequisite", week: "Stage 1" },
        { step: 2, title: `Implement Fourier Neural Operator spectral convolution layers over spherical grids`, tag: "Week 1", week: "Stage 2" },
        { step: 3, title: `Train model on multi-decade ERA5 atmospheric reanalysis data with physics loss penalties`, tag: "Week 2", week: "Stage 3" },
        { step: 4, title: `Validate 10-day ensemble forecasting accuracy and baroclinic cyclone track resolution`, tag: "Week 3", week: "Stage 4" },
        { step: 5, title: `Couple atmospheric forecasts to regional renewable microgrid dynamic dispatch controllers`, tag: "Week 4", week: "Stage 5" }
      ],
      assessment: [
        `Why do Fourier Neural Operators generalize across different spatial grid resolutions without retraining in "${query}"?`,
        `How does soft penalization of divergence ∇·u compare against hard projection methods in spherical manifolds?`,
        `What role does geostrophic balance play when predicting atmospheric jet-stream stability?`,
        `How are non-linear convective terms discretized to avoid numerical instability during multi-day rollouts?`,
        `What techno-economic constraints govern storage battery cycling during dynamic renewable curtailment events?`
      ],
      flashcards: [
        { term: "FNO", def: "Fourier Neural Operator: learns mappings between infinite-dimensional function spaces via spectral domain transforms." },
        { term: "Navier-Stokes", def: "Fundamental continuum equations describing the motion of viscous fluid substances." },
        { term: "ERA5", def: "ECMWF fifth-generation atmospheric reanalysis dataset providing global hourly climate observations." },
        { term: "Geostrophic Balance", def: "Equilibrium between horizontal pressure gradient forces and the Coriolis force in planetary atmospheres." },
        { term: "Microgrid OPF", def: "Optimal Power Flow: algorithmic dispatch minimizing carbon emissions while ensuring grid voltage stability." },
        { term: "Ensemble Forecast", def: "Running perturbed simulations to quantify epistemic and chaotic atmospheric uncertainty over time." }
      ]
    };
  }

  if (str.includes('SOCIAL') || str.includes('HUMAN') || str.includes('GOV')) {
    return {
      key: 'SOCIAL',
      overviewP1: `In this research inquiry for <strong>${title}</strong> (Social Sciences & Humanities), ARIA analyzed the structural mechanics of <em>"${query}"</em>. In computational social dynamics and deliberative democratic systems, individual preferences, media channels, and institutional rules interact to shape collective outcomes. Rather than treating human agents as isolated actors, agent-based models simulate heterogeneous belief distributions evolving through bounded-confidence communication channels.`,
      overviewP2: `Rigorous policy evaluation requires disentangling correlation from causation: we must identify Average Treatment Effects (ATE) across counterfactual scenarios where policy interventions were either applied or withheld. Under this framework, "${query}" illuminates how algorithmic feed curation influences opinion polarization, information cascades, and democratic consensus. The resulting synthesis establishes provable convergence criteria, homophily thresholds, and debiased social welfare metrics.`,
      keyConcept: `<strong>${query}</strong> models the non-linear emergence of societal consensus and causal policy outcomes, resolving opinion polarization under bounded confidence and algorithmic recommendation feedback.`,
      diagram: {
        sectionTitle: "Computational Societal Consensus & Deliberative Dynamics",
        sectionDesc: "In collective decision-making and deliberative democratic structures, heterogeneous human preferences interact through institutional rules. As visualized below, decentralized agent beliefs encode societal sentiments, exchange arguments through bounded confidence channels, and resolve opinion polarization:",
        box1Title: "Agent Cohort A", box1Sub: "Belief Distribution P(θ_A)", arrow1Lbl: "Stance s_A",
        bottleTitle: "⚡ Bounded-Confidence Deliberation Bottleneck", bottleCode: "dθ_i/dt = ∑ w_ij (θ_j - θ_i)", bottleSub: "Social Influence & Argumentation Channel",
        arrow2Lbl: "Stance s_B", box2Title: "Agent Cohort B", box2Sub: "Belief Distribution P(θ_B)",
        feedbackLbl: "↺ Polarization Attenuation Loss -∇_W Var(θ)",
        side1Title: "Decentralized Civic Spaces", side1Sub: "Individual Preference Vectors",
        venn1Title: "Cohort A", venn1Sub: "Ideological Prior", overlapTitle: "Democratic", overlapSub: "Consensus",
        venn2Title: "Cohort B", venn2Sub: "Ideological Prior",
        side2Title: "Institutional Governance", side2Sub: "Pareto Welfare Aggregation",
        formulaBadge: "CAUSAL POLICY INFERENCE", formulaTitle: "Average Treatment Effect (ATE) Identification",
        formulaMathHtml: `<span class="m-var">τ<sub>ATE</sub></span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-bb">𝔼</span><span class="m-bracket">[</span><span class="m-var">Y</span><span class="m-bracket">(</span><span class="m-term">1</span><span class="m-bracket">)</span><span class="m-op">&nbsp;-&nbsp;</span><span class="m-var">Y</span><span class="m-bracket">(</span><span class="m-term">0</span><span class="m-bracket">)</span><span class="m-bracket">]</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-op">∫</span><span class="m-bracket">(</span><span class="m-var">μ</span><sub>1</sub><span class="m-bracket">(</span><span class="m-var">x</span><span class="m-bracket">)</span><span class="m-op">&nbsp;-&nbsp;</span><span class="m-var">μ</span><sub>0</sub><span class="m-bracket">(</span><span class="m-var">x</span><span class="m-bracket">)</span><span class="m-bracket">)</span><span class="m-var">dF</span><span class="m-bracket">(</span><span class="m-var">x</span><span class="m-bracket">)</span>`,
        fTerm1Tag: "Term 1 · Counterfactual Treatment Contrast", fTerm1Expr: "𝔼 [ Y(1) - Y(0) ]", fTerm1Desc: "Fundamental causal contrast comparing expected outcomes under active intervention Y(1) versus untreated counterfactual baseline Y(0).",
        fTerm2Tag: "Term 2 · Confounder Adjustment Integral", fTerm2Expr: "∫ (μ₁(x) - μ₀(x)) dF(x)", fTerm2Desc: "Marginal integration over covariate distributions x, purging selection bias under unconfoundedness assumptions."
      },
      concepts: [
        { term: "Hegselmann-Krause Dynamics", def: `Bounded confidence model wherein agents only interact and update opinions if ideological distance is below threshold ε for "${query}".` },
        { term: "Rubin Causal Model (Potential Outcomes)", def: "Framework defining causal effects as differences between prospective potential outcomes under treated vs control assignments." },
        { term: "Information Cascade & Echo Chambers", def: "Phenomenon where sequential observational learning leads agents to ignore private signals, amplifying systemic polarization." },
        { term: "Deliberative Social Welfare Functions", def: "Axiomatic aggregation schemes (such as Nash Bargaining or Utilitarian sums) balancing fairness, equity, and consensus." }
      ],
      pathway: [
        { step: 1, title: `Formulate agent preference topologies & social graph connectivity for "${query}"`, tag: "Prerequisite", week: "Stage 1" },
        { step: 2, title: `Simulate continuous bounded-confidence opinion dynamics and identify polarization phase transitions`, tag: "Week 1", week: "Stage 2" },
        { step: 3, title: `Model recommendation algorithm feedback loops and homophily amplification`, tag: "Week 2", week: "Stage 3" },
        { step: 4, title: `Apply double machine learning (DML) to estimate causal Average Treatment Effects from observational data`, tag: "Week 3", week: "Stage 4" },
        { step: 5, title: `Synthesize institutional policy recommendations and democratic governance guardrails`, tag: "Week 4", week: "Stage 5" }
      ],
      assessment: [
        `What threshold parameter ε causes a society to fracture into polarized echo chambers in "${query}"?`,
        `How does the unconfoundedness assumption Y(0), Y(1) ⊥ D | X enable causal identification from observational logs?`,
        `How do recommendation algorithms that optimize for engagement inadvertently accelerate belief divergence?`,
        `Can you formulate a double-robust estimator that remains consistent if either propensity or outcome models are mis-specified?`,
        `What democratic governance structures preserve minority viewpoints while enabling timely collective policy execution?`
      ],
      flashcards: [
        { term: "Bounded Confidence", def: "Agents only exchange viewpoints with peers whose ideological distance is within a threshold ε." },
        { term: "ATE (Average Treatment Effect)", def: "Expected difference in outcome if the entire population received treatment versus baseline control." },
        { term: "Homophily", def: "Sociological tendency of individuals to associate and bond with similar others, forming segregated graph clusters." },
        { term: "Confounder", def: "Variable that influences both treatment assignment and outcome, creating spurious statistical correlations." },
        { term: "Information Cascade", def: "Individuals make decisions sequentially based on predecessors' actions rather than their own private signals." },
        { term: "Neyman Orthogonality", def: "Property ensuring causal estimators are first-order insensitive to nuisance parameter estimation errors." }
      ]
    };
  }

  if (str.includes('BUS') || str.includes('ECON') || str.includes('MANAG')) {
    return {
      key: 'BUSINESS',
      overviewP1: `In this research inquiry for <strong>${title}</strong> (Business, Economics & Management), ARIA investigated the quantitative mechanisms of <em>"${query}"</em>. In modern decentralized finance, electronic double auctions, and strategic mechanism design, economic agents optimize bidding strategies under private valuations and asymmetric information. To design markets that are both socially efficient and revenue-optimal, market architectures must ensure dominant-strategy incentive compatibility.`,
      overviewP2: `The analytical foundations stem from Roger Myerson's seminal virtual valuation theorem and automated market maker (AMM) invariants. When analyzing "${query}", strategic bidding functions convert private signals into equilibrium price discovery across automated liquidity pools ($x \\cdot y = k$). This inquiry derives closed-form pricing equilibria, bounds impermanent loss for liquidity providers, and proves collusion-resistance in multi-unit combinatorial auctions.`,
      keyConcept: `<strong>${query}</strong> characterizes optimal market equilibria and liquidity invariants, enforcing incentive compatibility (truthful revelation) while maximizing economic allocative efficiency.`,
      diagram: {
        sectionTitle: "Algorithmic Market Mechanism & Liquidity Invariants",
        sectionDesc: "In automated financial systems and mechanism design, distributed economic agents execute non-cooperative trading strategies under asymmetric private valuations. As visualized below, buyer-seller orders route through constant-product automated market makers to achieve Bayesian-Nash equilibrium:",
        box1Title: "Liquidity Provider (LP)", box1Sub: "Inventory Reserves (x, y)", arrow1Lbl: "Deposit (dx, dy)",
        bottleTitle: "⚡ Automated Market Maker (AMM)", bottleCode: "x · y = k (Constant Product)", bottleSub: "Algorithmic Price Discovery Channel",
        arrow2Lbl: "Swap (Δx → Δy)", box2Title: "Strategic Trader", box2Sub: "Private Valuation v_i ~ F(v)",
        feedbackLbl: "↺ Arbitrage Elimination & No-Free-Lunch ∇_p |P_amm - P_ext|",
        side1Title: "Decentralized Order Routing", side1Sub: "Private Valuations & Slippage",
        venn1Title: "Token X", venn1Sub: "Reserve Pool", overlapTitle: "Equilibrium", overlapSub: "P* = y / x",
        venn2Title: "Token Y", venn2Sub: "Reserve Pool",
        side2Title: "Incentive Compatibility", side2Sub: "Myerson Truthful Revelation",
        formulaBadge: "OPTIMAL MECHANISM DESIGN", formulaTitle: "Myerson Virtual Valuation & Revenue Maximization",
        formulaMathHtml: `<span class="m-var">ψ<sub>i</sub></span><span class="m-bracket">(</span><span class="m-var">v<sub>i</sub></span><span class="m-bracket">)</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-var">v<sub>i</sub></span><span class="m-op">&nbsp;-&nbsp;</span><span class="m-frac"><sup>1 - F<sub>i</sub>(v<sub>i</sub>)</sup>/<sub>f<sub>i</sub>(v<sub>i</sub>)</sub></span><span class="m-op">,</span><span class="m-sp">&nbsp;&nbsp;&nbsp;</span><span class="m-var">x</span><span class="m-op">·</span><span class="m-var">y</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-var">k</span>`,
        fTerm1Tag: "Term 1 · Myerson Virtual Valuation", fTerm1Expr: "v_i - (1 - F_i(v_i)) / f_i(v_i)", fTerm1Desc: "True private valuation discounted by the hazard rate of information rents to guarantee truthful incentive compatibility in optimal auctions.",
        fTerm2Tag: "Term 2 · Constant-Product Invariant", fTerm2Expr: "x · y = k", fTerm2Desc: "Deterministic bonding curve maintaining constant pool liquidity, fixing marginal exchange price P = y / x across token trades."
      },
      concepts: [
        { term: "Constant Product Market Maker (CPMM)", def: `Algorithmic pricing invariant (x · y = k) guaranteeing continuous on-chain liquidity without centralized order books for "${query}".` },
        { term: "Myerson Virtual Valuation", def: "Transformation mapping private agent values to virtual values, where allocating to the highest virtual valuation maximizes expected seller revenue." },
        { term: "Impermanent Loss", def: "Opportunity cost incurred by liquidity providers relative to holding underlying assets when token exchange rates diverge from initial deposit ratios." },
        { term: "Bayesian Nash Equilibrium (BNE)", def: "Strategy profile where each agent's bidding rule maximizes expected payoff given subjective beliefs over competitor valuation distributions." }
      ],
      pathway: [
        { step: 1, title: `Formulate agent valuation distributions F(v) and utility payoff functions for "${query}"`, tag: "Prerequisite", week: "Stage 1" },
        { step: 2, title: `Derive Myerson virtual valuations and prove revenue equivalence across auction formats`, tag: "Week 1", week: "Stage 2" },
        { step: 3, title: `Model constant-product liquidity pool dynamics and marginal price impact curves`, tag: "Week 2", week: "Stage 3" },
        { step: 4, title: `Analyze arbitrageur MEV (Maximal Extractable Value) dynamics and sandwich attack boundaries`, tag: "Week 3", week: "Stage 4" },
        { step: 5, title: `Design fee-accrual structures and sybil-resistant quadratic funding mechanisms`, tag: "Week 4", week: "Stage 5" }
      ],
      assessment: [
        `Under what conditions does Myerson's optimal auction reduce to a second-price Vickrey auction with reserve price in "${query}"?`,
        `How does the constant product curve x · y = k establish automatic slippage proportional to trade volume?`,
        `What mathematical formula expresses impermanent loss as a function of the price ratio r = P_new / P_old?`,
        `How do multi-agent reinforcement learning traders discover arbitrage opportunities across fragmented decentralized liquidity venues?`,
        `What mechanism guarantees incentive compatibility when bidders form strategic bidding cartels?`
      ],
      flashcards: [
        { term: "x · y = k", def: "Constant product formula: the invariant product of two token reserves that determines spot price P = y / x." },
        { term: "Virtual Valuation", def: "ψ(v) = v - (1 - F(v))/f(v): the effective revenue yield extracted from a bidder of type v." },
        { term: "Impermanent Loss", def: "Loss suffered by LPs = 2√r / (1 + r) - 1, where r is the price change ratio." },
        { term: "MEV", def: "Maximal Extractable Value: profit earned by reordering, including, or censoring transactions in a block." },
        { term: "Revelation Principle", def: "Any equilibrium outcome of any mechanism can be replicated by a direct-revelation truthful mechanism." },
        { term: "Quadratic Voting", def: "Collective voting scheme where the cost of cast votes scales quadratically (Cost = Votes²), curbing tyranny of majority." }
      ]
    };
  }

  if (str.includes('ENG') || str.includes('PHYSIC') || str.includes('QUANT')) {
    return {
      key: 'ENGINEERING',
      overviewP1: `In this research inquiry for <strong>${title}</strong> (Engineering & Physical Sciences), ARIA synthesized the first-principles foundations of <em>"${query}"</em>. In quantum materials discovery, advanced crystallography, and condensed matter physics, simulating electronic states requires solving the many-body Schrödinger equation. Because Hilbert space dimension scales exponentially with electron count, classical approximations rely on variational principles and geometric graph neural networks.`,
      overviewP2: `The fundamental physical anchor is the Rayleigh-Ritz variational principle: the expectation value of the electronic Hamiltonian $\\hat{H}$ over any parameterized ansatz $\\vert\\psi(\\theta)\\rangle$ strictly bounds the true ground-state energy $E_0$. When examining "${query}", variational quantum eigensolvers (VQE) and equivariant graph architectures predict superconductivity critical temperatures ($T_c$), phonon dispersion bands, and catalytic reaction pathways without empirical fitting parameters.`,
      keyConcept: `<strong>${query}</strong> optimizes many-body quantum electronic states through the Rayleigh-Ritz variational principle, unlocking first-principles prediction of crystal properties and superconducting phase transitions.`,
      diagram: {
        sectionTitle: "Quantum Electronic Structure & Hamiltonian VQE",
        sectionDesc: "In advanced quantum materials and computational physics, discovering novel superconductors and catalyst crystal lattices requires solving the electronic Schrödinger equation. As visualized below, parameterized quantum circuits optimize wavefunctions via classical-quantum feedback loops to minimize energy eigenvalues:",
        box1Title: "Lattice Structure P(R)", box1Sub: "Ab-Initio Crystal Coordinates", arrow1Lbl: "State |ψ_init⟩",
        bottleTitle: "⚡ Variational Quantum Eigensolver (VQE)", bottleCode: "E(θ) = ⟨ψ(θ)| Ĥ |ψ(θ)⟩ ≥ E₀", bottleSub: "Parameterized Quantum Unitary Circuit U(θ)",
        arrow2Lbl: "Energy Expectation E(θ)", box2Title: "Classical Optimizer", box2Sub: "COBYLA / Adam Gradient Step",
        feedbackLbl: "↺ Variational Parameter Update θ ← θ - η ∇_θ E(θ)",
        side1Title: "Crystallographic Symmetry", side1Sub: "Space Group & Phonon Dispersion",
        venn1Title: "Valence", venn1Sub: "Band States", overlapTitle: "Fermi Level", overlapSub: "E_F ± k_B T",
        venn2Title: "Conduction", venn2Sub: "Band States",
        side2Title: "Superconducting Tc", side2Sub: "Cooper Pair Pairing Energy Δ",
        formulaBadge: "QUANTUM VARIATIONAL PRINCIPLE", formulaTitle: "Ground State Hamiltonian Rayleigh-Ritz Bound",
        formulaMathHtml: `<span class="m-var">E</span><span class="m-bracket">(</span><span class="m-var">θ</span><span class="m-bracket">)</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-bracket">⟨</span><span class="m-var">ψ</span><span class="m-bracket">(</span><span class="m-var">θ</span><span class="m-bracket">)</span><span class="m-bracket">|</span><span class="m-op">&nbsp;Ĥ&nbsp;</span><span class="m-bracket">|</span><span class="m-var">ψ</span><span class="m-bracket">(</span><span class="m-var">θ</span><span class="m-bracket">)</span><span class="m-bracket">⟩</span><span class="m-op">&nbsp;≥&nbsp;</span><span class="m-var">E</span><sub>0</sub>`,
        fTerm1Tag: "Term 1 · Expectation of Molecular Hamiltonian", fTerm1Expr: "⟨ψ(θ)| Ĥ |ψ(θ)⟩", fTerm1Desc: "Measurement of second-quantized fermionic Hamiltonian mapped to qubit Pauli operator strings via Jordan-Wigner transform.",
        fTerm2Tag: "Term 2 · Fundamental Ground State Energy", fTerm2Expr: "E₀", fTerm2Desc: "True physical ground state eigenvalue; Rayleigh-Ritz theorem guarantees the parameterized variational energy expectation is an upper bound on E₀."
      },
      concepts: [
        { term: "Rayleigh-Ritz Variational Principle", def: `Mathematical theorem proving that any trial state's Hamiltonian expectation value is bounded below by the true ground state energy E₀ for "${query}".` },
        { term: "Equivariant Graph Neural Networks (EGNN)", def: "Graph networks maintaining E(3) symmetry (rotation, translation, and reflection invariance) over 3D interatomic distance vectors." },
        { term: "Jordan-Wigner Transformation", def: "Isomorphism mapping fermionic creation and annihilation operators to Pauli spin matrices (X, Y, Z) suitable for quantum circuits." },
        { term: "Cooper Pairing & BCS Superconductivity", def: "Fermionic pairing mechanism mediated by electron-phonon coupling yielding macroscopic dissipationless charge transport below Tc." }
      ],
      pathway: [
        { step: 1, title: `Formulate second-quantized fermionic electronic Hamiltonian for "${query}"`, tag: "Prerequisite", week: "Stage 1" },
        { step: 2, title: `Map electronic operators to qubit Pauli strings via Jordan-Wigner transformation`, tag: "Week 1", week: "Stage 2" },
        { step: 3, title: `Construct unitary coupled-cluster (UCCSD) quantum ansatz circuits`, tag: "Week 2", week: "Stage 3" },
        { step: 4, title: `Run classical gradient optimization loops to find minimum ground-state energy E(θ)`, tag: "Week 3", week: "Stage 4" },
        { step: 5, title: `Predict phonon dispersion curves, electronic band gaps, and superconducting Tc transition`, tag: "Week 4", week: "Stage 5" }
      ],
      assessment: [
        `How does the Rayleigh-Ritz variational theorem ensure that VQE energy estimates never underestimate ground state E₀ in "${query}"?`,
        `What are the advantages of E(3)-equivariant GNNs over standard distance-matrix invariant representations?`,
        `How does the Jordan-Wigner transform scale with the number of atomic orbital basis functions?`,
        `Why do barren plateaus occur in deep parameterized quantum circuits, and how do localized entangling gates mitigate them?`,
        `What role does the McMillan-Allen-Dynes equation play when estimating Tc from calculated electron-phonon coupling constants?`
      ],
      flashcards: [
        { term: "VQE", def: "Variational Quantum Eigensolver: hybrid algorithm where quantum states are measured and parameters updated by classical optimizer." },
        { term: "Rayleigh-Ritz", def: "Variational principle guaranteeing ⟨ψ|Ĥ|ψ⟩ ≥ E₀ for any normalized state |ψ⟩." },
        { term: "Jordan-Wigner", def: "Mathematical mapping converting fermionic operators into tensor products of Pauli spin operators." },
        { term: "EGNN", def: "Equivariant Graph Neural Network preserving continuous rotational and translational symmetries in 3D atomic coordinates." },
        { term: "Fermi Level (E_F)", def: "The thermodynamic work required to add one electron to the body; dictates metal, insulator, or semiconductor behavior." },
        { term: "Barren Plateau", def: "Phenomenon in quantum neural networks where gradient magnitudes vanish exponentially with qubit count." }
      ]
    };
  }

  if (str.includes('EMERG') || str.includes('INTER') || str.includes('NEURO')) {
    return {
      key: 'EMERGING',
      overviewP1: `In this research inquiry for <strong>${title}</strong> (Emerging / Interdisciplinary), ARIA analyzed the frontier dynamics of <em>"${query}"</em>. At the intersection of neuromorphic computing, biological neural interfaces, and synthetic organoid computation, processing is carried out through event-driven temporal spikes rather than dense floating-point matrix multiplications. This biological paradigm achieves energy efficiencies orders of magnitude higher than conventional von Neumann silicon hardware.`,
      overviewP2: `The governing biophysics are formalized by the Leaky Integrate-and-Fire (LIF) differential membrane equation and Spike-Timing-Dependent Plasticity (STDP). When exploring "${query}", synaptic weights adapt dynamically based on sub-millisecond temporal correlations between presynaptic and postsynaptic action potentials. This synthesis unifies event-driven asynchronous neuromorphic processors (such as Intel Loihi) with closed-loop motor cortex neural decoders and in-vitro organoid biocomputing.`,
      keyConcept: `<strong>${query}</strong> captures the asynchronous, event-driven temporal dynamics of bio-digital computation, bridging Leaky Integrate-and-Fire membrane biophysics with spike-timing-dependent plasticity.`,
      diagram: {
        sectionTitle: "Neuromorphic Spiking Networks & Bio-Interface Dynamics",
        sectionDesc: "At the intersection of synthetic biology, neuromorphic computing, and biological neural interfaces, computation is mediated by asynchronous sparse temporal spikes. As visualized below, presynaptic spike trains integrate across bio-membranes through spike-timing-dependent plasticity (STDP):",
        box1Title: "Presynaptic Spike Train", box1Sub: "Spike Times {t_pre} δ(t - t_i)", arrow1Lbl: "EPSP Current I_syn",
        bottleTitle: "⚡ Leaky Integrate-and-Fire (LIF)", bottleCode: "τ_m (dV/dt) = -(V - V_rest) + R I(t)", bottleSub: "Event-Driven Asynchronous Synapse",
        arrow2Lbl: "Postsynaptic Action Potential", box2Title: "Postsynaptic Bio-Circuit", box2Sub: "Membrane Potential V(t) ≥ V_th",
        feedbackLbl: "↺ Hebbian STDP Plasticity Δw = A exp(-|Δt| / τ)",
        side1Title: "In-Vitro Neural Organoid", side1Sub: "Multielectrode Array (MEA)",
        venn1Title: "Pre-Synapse", venn1Sub: "Neurotransmitter", overlapTitle: "Synaptic Cleft", overlapSub: "Weight w_ij",
        venn2Title: "Post-Synapse", venn2Sub: "Ion Channel",
        side2Title: "Latent Neural Decoding", side2Sub: "Motor Intention Trajectory",
        formulaBadge: "NEUROMORPHIC BIOPHYSICS", formulaTitle: "Leaky Integrate-and-Fire Membrane Equation",
        formulaMathHtml: `<span class="m-var">τ<sub>m</sub></span><span class="m-frac"><sup>dV</sup>/<sub>dt</sub></span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-op">-</span><span class="m-bracket">(</span><span class="m-var">V</span><span class="m-op">&nbsp;-&nbsp;</span><span class="m-var">V<sub>rest</sub></span><span class="m-bracket">)</span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-var">R<sub>m</sub></span><span class="m-var">I</span><span class="m-bracket">(</span><span class="m-var">t</span><span class="m-bracket">)</span>`,
        fTerm1Tag: "Term 1 · Passive Membrane Leakage", fTerm1Expr: "-(V - V_rest)", fTerm1Desc: "Passive decay of transmembrane voltage back toward resting baseline V_rest governed by cell membrane time constant τ_m.",
        fTerm2Tag: "Term 2 · Synaptic Current Injection", fTerm2Expr: "R_m I(t)", fTerm2Desc: "Integrated dendritic synaptic input currents driving transmembrane voltage toward action potential threshold V_th."
      },
      concepts: [
        { term: "Leaky Integrate-and-Fire (LIF)", def: `Biophysical differential equation governing temporal membrane potential charging, passive leakage, and threshold resets for "${query}".` },
        { term: "Spike-Timing-Dependent Plasticity (STDP)", def: "Hebbian learning rule where synaptic strength adjusts based on the relative arrival timing of pre- and post-synaptic action potentials." },
        { term: "Event-Driven Asynchronous Processing", def: "Computational architecture executing updates only when spikes arrive, consuming negligible static leakage power." },
        { term: "Brain-Computer Interface Motor Decoding", def: "Real-time state estimation decoding high-dimensional cortical spiking arrays into smooth kinematic limb trajectories." }
      ],
      pathway: [
        { step: 1, title: `Formulate Leaky Integrate-and-Fire membrane potential equations for "${query}"`, tag: "Prerequisite", week: "Stage 1" },
        { step: 2, title: `Implement event-driven spike encoding (rate vs temporal time-to-first-spike coding)`, tag: "Week 1", week: "Stage 2" },
        { step: 3, title: `Simulate asymmetric STDP synaptic plasticity windows across recurrent spiking networks`, tag: "Week 2", week: "Stage 3" },
        { step: 4, title: `Interface model with multielectrode array (MEA) biological organoid recording streams`, tag: "Week 3", week: "Stage 4" },
        { step: 5, title: `Benchmark closed-loop motor decoding latency and energy consumption against standard GPUs`, tag: "Week 4", week: "Stage 5" }
      ],
      assessment: [
        `How does temporal coding (time-to-first-spike) convey higher information bandwidth than rate coding in "${query}"?`,
        `What biophysical parameter controls the membrane leak rate τ_m in biological vs silicon synapses?`,
        `How does the asymmetric shape of the STDP exponential window prevent runaway synaptic weight explosion?`,
        `What filtering algorithms translate non-stationary extracellular action potentials into intended continuous velocity vectors?`,
        `What ethical and computational boundaries govern the long-term embodiment of human in-vitro neural organoids?`
      ],
      flashcards: [
        { term: "LIF Neuron", def: "Leaky Integrate-and-Fire model: integrates input currents with exponential decay toward resting potential until threshold." },
        { term: "STDP", def: "Spike-Timing-Dependent Plasticity: synapses strengthen if pre-spike precedes post-spike (LTP), and weaken if order is reversed (LTD)." },
        { term: "Membrane Time Constant (τ_m)", def: "Product of membrane resistance and capacitance (τ_m = R_m · C_m) setting the integration window." },
        { term: "Event-Driven", def: "Computation that triggers only upon incoming discrete signals, minimizing static power consumption." },
        { term: "MEA", def: "Multielectrode Array: microfabricated sensor array recording extracellular voltages from hundreds of neurons simultaneously." },
        { term: "DishBrain", def: "Biological in-vitro neural culture interacting in a closed sensory loop with synthetic environments." }
      ]
    };
  }

  // Default: CS & AI (with intelligent dynamic sub-domain routing for Data Structures / Systems vs Multi-Agent Swarms)
  const qLower = (query || '').toLowerCase();
  const isDataStructures = /queue|list|stack|tree|heap|graph|hash|sort|search|schedul|memory|cache|buffer|array|algorithm|os|process|thread|concurrency/i.test(qLower);

  if (isDataStructures) {
    return {
      key: 'CS & AI',
      overviewP1: `In this research inquiry for <strong>${title}</strong> (Computer Science / AI / Data), ARIA synthesized the algorithmic architecture and computational complexity of <em>"${query}"</em>. In systems engineering and data structure design, organizing elements across linked-node graphs or prioritized levels governs both memory locality and worst-case amortized latency. By decoupling element pointers and scheduling invariants, system kernels prevent resource starvation while achieving optimal O(1) or O(log N) operations.`,
      overviewP2: `The operational guarantees depend on pointer topology, memory cache dynamics, and synchronization primitives. When implementing "${query}", traversal pointers, dynamic reallocation boundaries, and starvation-mitigating aging thresholds ensure deterministic responsiveness under concurrent workloads. This provides rigorous asymptotic bounds, lock-free synchronization patterns, and reproducible benchmarks.`,
      keyConcept: `<strong>${query}</strong> formalizes the balance between pointer-based dynamic allocation and scheduling prioritization, bounding amortized queue traversal latency while preventing starvation.`,
      diagram: {
        sectionTitle: "Data Structure Architecture & State Scheduling Flow",
        sectionDesc: "In operating systems and algorithmic memory management, operations enter prioritized queues backed by pointer nodes. As visualized below, incoming tasks are scheduled across levels, dynamically aged, and dispatched for execution:",
        box1Title: "Inflow & Node Allocator", box1Sub: "Node(Data, NextPtr, Prio)", arrow1Lbl: "Enqueue(p)",
        bottleTitle: "⚡ Priority Queue Scheduler", bottleCode: "Q_k -> Node *head", bottleSub: "O(1) Head Extraction & Pointer Traversal",
        arrow2Lbl: "Dispatch", box2Title: "Worker Thread Execution", box2Sub: "Exec(Slice_k) -> Yield",
        feedbackLbl: "↺ Dynamic Aging & Level Migration Feedback",
        side1Title: "Dynamic Heap Storage", side1Sub: "Linked Pointer Topology",
        venn1Title: "High Priority", venn1Sub: "Queue Q_0", overlapTitle: "Queue Migration", overlapSub: "Aging Threshold",
        venn2Title: "Lower Priority", venn2Sub: "Queue Q_k",
        side2Title: "Starvation Control", side2Sub: "Anti-Starvation Bound",
        formulaBadge: "COMPLEXITY & STATE EQUILIBRIUM", formulaTitle: "Amortized Queue Latency & Aging Bound",
        formulaMathHtml: `<span class="m-op">min</span><span class="m-sub">T</span><span class="m-sp">&nbsp;</span><span class="m-bracket">[</span><span class="m-term">∑<sub>i=0</sub><sup>K</sup> (w<sub>i</sub> · L<sub>i</sub> / μ<sub>i</sub>)</span><span class="m-bracket">]</span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-param">α</span><span class="m-op">·</span><span class="m-cal">T</span><span class="m-bracket">(</span><span class="m-var">aging</span><span class="m-bracket">)</span>`,
        fTerm1Tag: "Term 1 · Weighted Service Latency", fTerm1Expr: "∑ w_i · L_i / μ_i", fTerm1Desc: "Sum of weighted queue lengths L_i across K priority levels divided by service processing rate μ_i.",
        fTerm2Tag: "Term 2 · Aging Compensation Factor", fTerm2Expr: "α · T(aging)", fTerm2Desc: "Starvation mitigation penalty promoting lower-tier tasks after wait duration T(aging)."
      },
      concepts: [
        { term: "Pointer Node Topology", def: `Memory address referencing allocating dynamic linked list nodes for "${query}" without contiguous memory allocation.` },
        { term: "Amortized Time Complexity", def: "Average runtime per operation over a worst-case sequence of enqueue and dequeue instructions." },
        { term: "Dynamic Aging & Starvation", def: "Gradual elevation of task priority based on elapsed queue residency to guarantee finite waiting times." },
        { term: "Cache Locality & Fragmentation", def: "Tradeoff between non-contiguous heap memory pointer traversals and CPU cache line eviction rates." }
      ],
      pathway: [
        { step: 1, title: `Formulate pointer node memory layouts & boundary invariant checks for "${query}"`, tag: "Prerequisite", week: "Stage 1" },
        { step: 2, title: `Implement core insertion, traversal, and deletion operations with O(1) invariants`, tag: "Week 1", week: "Stage 2" },
        { step: 3, title: `Design multilevel priority tiers and dynamic aging scheduler logic`, tag: "Week 2", week: "Stage 3" },
        { step: 4, title: `Stress-test under adversarial enqueue bursts and non-stationary task arrival rates`, tag: "Week 3", week: "Stage 4" },
        { step: 5, title: `Profile CPU cache misses, heap fragmentation, and lock-free concurrency scaling`, tag: "Week 4", week: "Stage 5" }
      ],
      assessment: [
        `What is the difference in cache locality between a linked list queue and a contiguous circular ring buffer?`,
        `How does dynamic aging mathematically guarantee starvation-freedom in "${query}"?`,
        `What concurrency hazards (e.g. ABA problem) emerge when implementing lock-free queue node manipulation?`,
        `How does pointer indirection overhead scale under heavy TLB and L1 cache pressure?`,
        `Can you derive the amortized time complexity of queue operations under resizing workloads?`
      ],
      flashcards: [
        { term: "Linked Queue Node", def: "Struct containing data payload and a pointer to the successor node in heap memory." },
        { term: "Multilevel Queue", def: "Scheduling structure partitioning tasks into multiple queues with distinct priority and quantum rules." },
        { term: "Starvation", def: "Condition where low-priority tasks are perpetually preempted by newly arriving high-priority tasks." },
        { term: "Aging", def: "Mechanism incrementally raising task priority over time to prevent starvation." },
        { term: "O(1) Head Operation", def: "Constant time dequeuing by maintaining an explicit head pointer." },
        { term: "Cache Line Eviction", def: "Overhead incurred when traversing scattered non-contiguous memory pointer addresses." }
      ]
    };
  }

  // Check if explicitly about Multi-Agent Systems / Swarms
  const isAgentSwarm = /AGENT|SWARM|DEC-POMDP|MULTI-AGENT|MARL|COORDINATION/i.test(fullContext);
  if (isAgentSwarm) {
    return {
      key: 'CS & AI',
      overviewP1: `In this research inquiry for <strong>${title}</strong> (Computer Science / AI / Data), ARIA analyzed the computational mechanics of <em>"${query}"</em>. In autonomous reasoning architectures and distributed agent swarms, high-dimensional observations cannot be naively broadcast across multi-agent clusters. Instead, agents compress state sequences into low-entropy latent embeddings, exchange communicative vectors across an attention-gated bottleneck, and optimize a joint coordination policy. When applied to modern systems, "${query}" acts as the critical inductive bias that prevents representational drift and stabilizes long-horizon multi-step planning.`,
      overviewP2: `The formal dynamics demonstrate that multi-agent coordination operates on two tightly coupled manifolds: individual decentralized policy optimization and shared communicative consensus. Under partial observability, value convergence is guaranteed only when the mutual information between agent message codes and environmental state transitions is bounded by a temperature-regularized penalty. Through this grounded formulation, we establish verifiable convergence bounds, empirical sample complexities, and reproducible deployment milestones.`,
      keyConcept: `<strong>${query}</strong> establishes the algorithmic foundation for coordinating decentralized policies under partial observability, balancing task-driven policy gradients with latent consensus alignment.`,
      diagram: {
        sectionTitle: "System Architecture & Multi-Agent Dynamics",
        sectionDesc: "In multi-agent systems, agents cannot simply exchange raw observations due to communication constraints and partial observability. Instead, as visualized below, each agent encodes its state into a compact latent code, transmits it through an attention-gated bottleneck, and converges on an overlapping consensus manifold:",
        box1Title: "Agent 1 (Policy π₁)", box1Sub: "State o₁ → Encoder E(o₁)", arrow1Lbl: "Code z₁",
        bottleTitle: "⚡ Attention Latent Bottleneck", bottleCode: "z_shared ∈ ℝ^k", bottleSub: "Disentangled Cross-Attention Channel",
        arrow2Lbl: "Code z₂", box2Title: "Agent 2 (Policy π₂)", box2Sub: "State o₂ → Decoder D(z)",
        feedbackLbl: "↺ Multi-Agent Policy Gradient Feedback ∇_θ J(θ)",
        side1Title: "Decentralized Observation", side1Sub: "Private Latent Features (o₁)",
        venn1Title: "Agent 1", venn1Sub: "Space (o₁)", overlapTitle: "Consensus", overlapSub: "z₁ ∩ z₂",
        venn2Title: "Agent 2", venn2Sub: "Space (o₂)",
        side2Title: "Mutual Coordination", side2Sub: "Emergent Language Space (o₂)",
        formulaBadge: "MATHEMATICAL FOUNDATION", formulaTitle: "Multi-Agent Coordination Equilibrium",
        formulaMathHtml: `<span class="m-op">max</span><span class="m-sub">θ</span><span class="m-sp">&nbsp;</span><span class="m-bb">𝔼</span><span class="m-bracket">[</span><span class="m-sig-wrap"><span class="m-sig-sup">T</span><span class="m-sig">∑</span><span class="m-sig-sub">t=0</span></span><span class="m-term">γ<sup>t</sup> r<sub>t</sub></span><span class="m-bracket">]</span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-param">β</span><span class="m-op">·</span><span class="m-cal">𝕀</span><span class="m-bracket">(</span><span class="m-var">z<sub>1</sub></span><span class="m-op">;</span><span class="m-var">z<sub>2</sub></span><span class="m-op">|</span><span class="m-var">s<sub>t</sub></span><span class="m-bracket">)</span>`,
        fTerm1Tag: "Term 1 · Task Performance Objective", fTerm1Expr: "𝔼 [ ∑ γᵗ rₜ ]", fTerm1Desc: "Expected discounted cumulative team reward under joint decentralized policy parameters θ across horizon T.",
        fTerm2Tag: "Term 2 · Mutual Information Regularizer", fTerm2Expr: "β · 𝕀(z₁ ; z₂ | sₜ)", fTerm2Desc: "Information bottleneck penalty weighted by temperature β, aligning agent latent representations into a shared consensus manifold."
      },
      concepts: [
        { term: "Dec-POMDP Formulation", def: `Decentralized partially observable Markov decision process governing observation and action spaces for "${query}".` },
        { term: "Attention Latent Bottleneck", def: "Channel compressing continuous state vectors into compact latent codes to maximize mutual task predictability while minimizing bandwidth." },
        { term: "Centralized Training, Decentralized Execution", def: "Architectural paradigm allowing critics full state visibility during training while actors execute strictly on private observations." },
        { term: "Consensus Manifold Alignment", def: "Geometric criterion guaranteeing that independent gradient trajectories converge onto non-divergent Pareto frontiers." }
      ],
      pathway: [
        { step: 1, title: `Formulate mathematical Dec-POMDP state-action boundaries for "${query}"`, tag: "Prerequisite", week: "Stage 1" },
        { step: 2, title: `Implement attention-gated latent communication bottleneck & message encoders`, tag: "Week 1", week: "Stage 2" },
        { step: 3, title: `Train actor-critic networks under Centralized Training with Decentralized Execution (CTDE)`, tag: "Week 2", week: "Stage 3" },
        { step: 4, title: `Stress-test policy robustness against non-stationary partner drift & packet dropout`, tag: "Week 3", week: "Stage 4" },
        { step: 5, title: `Benchmark convergence rates against QMIX, MAPPO, and standard MADDPG baselines`, tag: "Week 4", week: "Stage 5" }
      ],
      assessment: [
        `How does the information bottleneck temperature β prevent representation collapse in "${query}"?`,
        `Under what conditions does partial observability cause policy oscillation during decentralized execution?`,
        `Can you derive the joint policy gradient update ∇_θ J(θ) for decentralized actor networks?`,
        `How does centralized value estimation bypass the environmental non-stationarity introduced by simultaneously learning agents?`,
        `What empirical metrics quantify emergent communicative protocols versus random channel noise?`
      ],
      flashcards: [
        { term: "CTDE", def: "Centralized Training with Decentralized Execution: actors see private views while critics observe joint states." },
        { term: "Dec-POMDP", def: "Decentralized Partially Observable Markov Decision Process modeling multiple coordinating decision-makers." },
        { term: "Latent Bottleneck", def: "Information-theoretic compression channel minimizing redundant state transmission while maximizing mutual utility." },
        { term: "Non-Stationarity", def: "Environment transition dynamics shift from the perspective of an individual agent as other agents update policies." },
        { term: "Policy Entropy", def: "Stochastic exploration regularizer preventing premature convergence to brittle local equilibria." },
        { term: "Consensus Manifold", def: "Low-dimensional geometric sub-space where joint team policies satisfy Pareto optimality." }
      ]
    };
  }

  // General Computational Science & Algorithmic Theory
  return {
    key: 'CS & AI',
    overviewP1: `In this research inquiry for <strong>${title}</strong> (Computer Science & Computational Theory), ARIA synthesized the algorithmic principles and formal foundations of <em>"${query}"</em>. In computational complexity theory and software systems design, implementing "${query}" requires balancing deterministic state transitions, asymptotic memory overhead, and computational efficiency. By establishing rigorous asymptotic bounds and invariant properties, modern computer science structures predictable, high-throughput computational pipelines.`,
    overviewP2: `The analytical foundations rest upon recursive divide-and-conquer master equations and state transition graphs. When optimizing "${query}", deterministic invariants eliminate redundant computation, minimize cache line thrashing, and maintain bounded asymptotic growth under adversarial workloads. This synthesis establishes verifiable time-space complexity tradeoffs, provable correctness invariants, and reproducible benchmarks.`,
    keyConcept: `<strong>${query}</strong> defines the state transition invariants and asymptotic complexity bounds governing computational performance, ensuring correctness under adversarial inputs.`,
    diagram: {
      sectionTitle: "Computational Architecture & Algorithmic State Flow",
      sectionDesc: "In theoretical computer science and algorithmic engineering, computational tasks transition across discrete machine states. As visualized below, input problem instances pass through deterministic transformation kernels to yield optimal solutions bounded by asymptotic complexity bounds:",
      box1Title: "Problem Instance (Input X)", box1Sub: "Size |X| = n · State Space S", arrow1Lbl: "Parse & Invariant Check",
      bottleTitle: "⚡ Algorithmic Transformation Kernel", bottleCode: "T(n) = a T(n/b) + f(n)", bottleSub: "Optimal State Transition Engine",
      arrow2Lbl: "Solution Y", box2Title: "Terminal State / Solution", box2Sub: "Correctness Invariant & Cost C(Y)",
      feedbackLbl: "↺ Dynamic Optimization & Convergence Bounds",
      side1Title: "Worst-Case Complexity", side1Sub: "Asymptotic Bound O(f(n))",
      venn1Title: "Deterministic", venn1Sub: "Polynomial Space P", overlapTitle: "Optimum", overlapSub: "Pareto Frontier",
      venn2Title: "Non-Deterministic", venn2Sub: "Verification Space NP",
      side2Title: "Memory Invariant", side2Sub: "Space Footprint Ω(g(n))",
      formulaBadge: "COMPLEXITY & RECURRENCE THEOREM", formulaTitle: "Master Recurrence Relation for Divide-and-Conquer",
      formulaMathHtml: `<span class="m-var">T</span><span class="m-bracket">(</span><span class="m-var">n</span><span class="m-bracket">)</span><span class="m-op">&nbsp;=&nbsp;</span><span class="m-var">a</span><span class="m-var">T</span><span class="m-bracket">(</span><span class="m-frac"><sup>n</sup>/<sub>b</sub></span><span class="m-bracket">)</span><span class="m-op">&nbsp;+&nbsp;</span><span class="m-var">f</span><span class="m-bracket">(</span><span class="m-var">n</span><span class="m-bracket">)</span><span class="m-op">,&nbsp;&nbsp;&nbsp;</span><span class="m-var">a</span><span class="m-op">&nbsp;≥&nbsp;</span><span class="m-num">1</span><span class="m-op">,&nbsp;</span><span class="m-var">b</span><span class="m-op">&nbsp;&gt;&nbsp;</span><span class="m-num">1</span>`,
      fTerm1Tag: "Term 1 · Recursive Subproblem Work", fTerm1Expr: "a · T(n/b)", fTerm1Desc: "Branching factor a subproblems, each operating over reduced input size n/b.",
      fTerm2Tag: "Term 2 · Partition and Combine Overhead", fTerm2Expr: "f(n)", fTerm2Desc: "Work required to divide problem and combine intermediate subproblem results into final solution."
    },
    concepts: [
      { term: "Asymptotic Time Complexity", def: `Upper and lower mathematical limits on computational resource usage as input size n approaches infinity for "${query}".` },
      { term: "State Transition Invariant", def: "Logical condition that remains true across every iteration or recursive step of an algorithm, proving correctness." },
      { term: "Divide-and-Conquer", def: "Algorithmic paradigm breaking a problem into independent subproblems of the same type until simple enough to solve directly." },
      { term: "Space-Time Tradeoff", def: "Fundamental property where algorithm runtime can be decreased by increasing memory storage, or vice versa." }
    ],
    pathway: [
      { step: 1, title: `Formalize input/output specifications and state invariants for "${query}"`, tag: "Prerequisite", week: "Stage 1" },
      { step: 2, title: `Formulate recurrence relations and derive asymptotic time-space bounds`, tag: "Week 1", week: "Stage 2" },
      { step: 3, title: `Implement core algorithmic routines with memory-efficient data structures`, tag: "Week 2", week: "Stage 3" },
      { step: 4, title: `Stress-test boundary conditions and worst-case input configurations`, tag: "Week 3", week: "Stage 4" },
      { step: 5, title: `Benchmark empirical latency and profile cache locality against standard baselines`, tag: "Week 4", week: "Stage 5" }
    ],
    assessment: [
      `How does the Master Theorem characterize the asymptotic runtime of "${query}" across cases?`,
      `What loop invariant guarantees inductive correctness during execution?`,
      `How does cache locality influence real-world wall-clock runtime compared to asymptotic O(n) bounds?`,
      `Under what adversarial workloads does average-case time degrade toward worst-case bounds?`,
      `How can space-time tradeoffs optimize memory consumption without exceeding latency constraints?`
    ],
    flashcards: [
      { term: "Master Theorem", def: "T(n) = a T(n/b) + f(n): analytic formula determining big-O bounds for divide-and-conquer recurrences." },
      { term: "Loop Invariant", def: "A formal assertion that must be true before and after each loop iteration to establish total algorithm correctness." },
      { term: "Amortized Cost", def: "Average cost per operation over a sequence of operations, guaranteeing long-term algorithmic bounds." },
      { term: "Big-O Notation", def: "O(g(n)): mathematical upper bound describing the limiting behavior of a function when the argument tends toward a particular value." },
      { term: "Cache Oblivious", def: "Algorithm designed to take advantage of CPU cache hierarchies without having cache size as an explicit parameter." },
      { term: "NP-Completeness", def: "Class of computational decision problems for which no polynomial-time solving algorithm is known, but solutions are verifiable in polynomial time." }
    ]
  };
}


module.exports = {
  getDomainTemplate
};
