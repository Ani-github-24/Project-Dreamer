import type { CSNode } from '@/types/taxonomy';
import {
  EXPANDED_COMPARISON_META,
  EXPANDED_DOMAINS,
} from '@/data/expandedDomains';
import {
  EXPANDED_SUBDOMAINS,
  EXPANDED_SUBDOMAIN_COMPARISON_META,
} from '@/data/expandedSubdomains';
import verifiedLeafPapersJson from '@/data/verifiedLeafPapers.json';

const VERIFIED_LEAF_PAPERS = verifiedLeafPapersJson as Record<
  string,
  { title: string; arxivId: string; year: number }[]
>;

export const ROOT_NODE_ID = 'cs-root';

export interface CapstoneComparisonMeta {
  hardwareRequirements: string;
  targetVenue: string;
}

const RAW_SEED_ONTOLOGY: CSNode[] = [
  // =========================================================================
  // DEPTH 0: ROOT
  // =========================================================================
  {
    id: 'cs-root',
    parentId: null,
    label: 'Computer Science',
    category: 'mainstream',
    depth: 0,
    hasChildren: true,
    summary:
      'Recursive 57-domain research ontology spanning physical silicon, post-silicon substrates, AI safety, quantum, robotics, systems, compilers, crypto, networks, and spatial computing.',
  },

  // =========================================================================
  // DEPTH 1: 7 PRIMARY RESEARCH DOMAINS
  // =========================================================================
  {
    id: 'hardware-physical',
    parentId: 'cs-root',
    label: 'Computer Hardware & Physical Computing',
    category: 'hardware-codesign',
    depth: 1,
    hasChildren: true,
    summary:
      'Component-level device engineering, neuromorphic silicon, CXL disaggregated memory, and resistive in-memory crossbars.',
  },
  {
    id: 'unconventional-computing',
    parentId: 'cs-root',
    label: 'Unconventional & Post-Silicon',
    category: 'frontier',
    depth: 1,
    hasChildren: true,
    summary:
      'Biomolecular DNA archival storage, thermodynamically reversible logic, and photonic compute fabrics.',
  },
  {
    id: 'systems-os-storage',
    parentId: 'cs-root',
    label: 'Systems, OS & Storage',
    category: 'mainstream',
    depth: 1,
    hasChildren: true,
    summary:
      'Extensible eBPF kernel schedulers, hardware-capability microkernels, and disk-backed hybrid vector databases.',
  },
  {
    id: 'compilers-pl-verification',
    parentId: 'cs-root',
    label: 'Compilers, PL & Verification',
    category: 'mainstream',
    depth: 1,
    hasChildren: true,
    summary:
      'Progressive MLIR sparse tensor lowering, SMT-guided superoptimization, and formal correctness guarantees.',
  },
  {
    id: 'security-applied-crypto',
    parentId: 'cs-root',
    label: 'Security & Applied Crypto',
    category: 'frontier',
    depth: 1,
    hasChildren: true,
    summary:
      'Client-side zero-knowledge identity proofs, FHE bootstrapping, and coverage-guided stateful fuzzing.',
  },
  {
    id: 'distributed-networking',
    parentId: 'cs-root',
    label: 'Distributed Systems & Networking',
    category: 'mainstream',
    depth: 1,
    hasChildren: true,
    summary:
      'Local-first delta-CRDT engines, deterministic fault simulation, and LEO-satellite multipath transport.',
  },
  {
    id: 'geometry-graphics-spatial',
    parentId: 'cs-root',
    label: 'Geometry, Graphics & Spatial',
    category: 'frontier',
    depth: 1,
    hasChildren: true,
    summary:
      'Persistent homology topological anomaly detection and real-time WebGPU deformable 3D Gaussian splatting.',
  },

  // =========================================================================
  // DOMAIN 1: COMPUTER HARDWARE & PHYSICAL COMPUTING
  // Hardware -> Devices -> Laptop Internals -> Display -> OLED Backplane & TCON
  // Hardware -> Devices -> Laptop Internals -> Battery & Thermal -> eBPF Predictive Thermal Governor
  // =========================================================================
  {
    id: 'hw-devices',
    parentId: 'hardware-physical',
    label: 'Devices',
    category: 'mainstream',
    depth: 2,
    hasChildren: true,
    summary:
      'Tightly integrated mobile and edge computing platforms balancing power envelopes, optics, and SoC buses.',
  },
  {
    id: 'hw-custom-silicon',
    parentId: 'hardware-physical',
    label: 'Custom Silicon',
    category: 'hardware-codesign',
    depth: 2,
    hasChildren: true,
    summary:
      'Domain-specific accelerators, asynchronous spiking processors, and spatial systolic dataflows.',
  },
  {
    id: 'hw-memory-storage',
    parentId: 'hardware-physical',
    label: 'Memory & Storage',
    category: 'hardware-codesign',
    depth: 2,
    hasChildren: true,
    summary:
      'Breaking the memory wall via coherent CXL pooling fabrics and non-volatile analog ReRAM compute arrays.',
  },
  {
    id: 'hw-laptop-internals',
    parentId: 'hw-devices',
    label: 'Laptop Internals',
    category: 'hardware-codesign',
    depth: 3,
    hasChildren: true,
    summary:
      'Sub-15mm chassis engineering spanning high-DPI panels, multiphase VRMs, and predictive thermal control.',
  },
  {
    id: 'hw-display',
    parentId: 'hw-laptop-internals',
    label: 'Display',
    category: 'hardware-codesign',
    depth: 4,
    hasChildren: true,
    summary:
      'LTPO variable-refresh timing pipelines, eDP compression codecs, and pixel luminance degradation compensation.',
  },
  {
    id: 'hw-battery-thermal',
    parentId: 'hw-laptop-internals',
    label: 'Battery & Thermal',
    category: 'hardware-codesign',
    depth: 4,
    hasChildren: true,
    summary:
      'Kernel-telemetry-driven thermal governors, GaN USB-PD converters, and predictive DVFS scheduling.',
  },
  {
    id: 'oled-backplane-tcon',
    parentId: 'hw-display',
    label: 'OLED Backplane & TCON',
    category: 'hardware-codesign',
    depth: 5,
    hasChildren: false,
    summary:
      'LTPO variable-refresh timing controllers with real-time TFT threshold drift and burn-in luminance compensation.',
    capstoneBlueprint: {
      title: 'Adaptive LTPO TCON Pipeline with Neural Burn-In & V_th Drift Compensation',
      difficulty: 'Research-Grade',
      prerequisites: ['Digital Logic & RTL', 'Display Timing (eDP/MIPI)', 'Colorimetry & Gamma'],
      metrics: [
        'Flicker-free 1Hz–120Hz VRR switching (< 0.4% luminance delta)',
        'Real-time 10-bit pixel compensation within 2-line SRAM budget',
        '32% idle panel power reduction on static desktop frames',
      ],
      techStack: ['SystemVerilog', 'Verilator', 'Python Golden Model', 'Fixed-Point LUTs'],
      problemStatement:
        'Conventional static TCON LUTs fail to track spatial OLED aging and threshold-voltage drift across ultra-low 1Hz LTPO refresh transitions, causing visible flicker and burn-in.',
    },
    papers: [
      {
        title: 'Luminance-Degradation Compensation Based on Multistream Self-Attention to Address TFT-OLED Burn-In',
        arxivId: '2105.02100',
        year: 2021,
      },
    ],
  },
  {
    id: 'display-stream-compression',
    parentId: 'hw-display',
    label: 'Display Stream Compression',
    category: 'mainstream',
    depth: 5,
    hasChildren: false,
    summary:
      'Visually lossless 3:1 intra-frame slice compression minimizing eDP high-speed SerDes power on 4K+ panels.',
    capstoneBlueprint: {
      title: 'Line-Buffer VESA-DSC-Style Intra-Frame Codec in RTL',
      difficulty: 'High',
      prerequisites: ['Signal Compression', 'YCoCg-R Transform', 'Hardware Pipelining'],
      metrics: ['PSNR > 48 dB at 8 bpp across synthetic UI/photo suites', 'Strictly <= 2 scanlines SRAM'],
      techStack: ['SystemVerilog', 'C++ Reference Codec', 'Cocotb'],
      problemStatement:
        'Uncompressed 4K120 10-bit streams saturate mobile eDP lanes and SerDes power budgets unless bounded-rate visually lossless slice codecs run at pixel clock.',
    },
    papers: [
      {
        title: '3D Gaussian Splatting for Real-Time Radiance Field Rendering',
        arxivId: '2308.04079',
        year: 2023,
      },
    ],
  },
  {
    id: 'ebpf-predictive-thermal',
    parentId: 'hw-battery-thermal',
    label: 'eBPF Predictive Thermal Governor',
    category: 'hardware-codesign',
    depth: 5,
    hasChildren: false,
    summary:
      'In-kernel eBPF telemetry hooks predicting thermal RC spikes from scheduler runnable queues before throttling.',
    capstoneBlueprint: {
      title: 'Kernel-Space eBPF RC-Network Thermal & DVFS Governor',
      difficulty: 'High',
      prerequisites: ['Linux Thermal Subsystem', 'eBPF Verifier', 'Control Theory'],
      metrics: [
        '18% higher sustained multi-core score under 45°C skin cap',
        '< 1.2% CPU overhead at 1kHz telemetry cadence',
      ],
      techStack: ['C (libbpf)', 'Rust (Aya eBPF)', 'Linux thermal_zone', 'Python RC Calibration'],
      problemStatement:
        'Reactive OS thermal daemons poll sysfs too slowly in userspace, causing oscillatory P-state throttling and wasted burst headroom in thin laptop chassis.',
    },
    papers: [
      {
        title: 'The eBPF Runtime in the Linux Kernel',
        arxivId: '2410.00026',
        year: 2024,
      },
    ],
  },
  {
    id: 'neuromorphic-spiking-chips',
    parentId: 'hw-custom-silicon',
    label: 'Neuromorphic & Spiking Chips',
    category: 'hardware-codesign',
    depth: 3,
    hasChildren: false,
    summary:
      'Asynchronous event-driven manycore processors using sparse spike packets and local synaptic plasticity.',
    capstoneBlueprint: {
      title: 'Asynchronous Event-Driven Spiking Core Simulator & SNN Mapper',
      difficulty: 'Research-Grade',
      prerequisites: ['Computer Architecture', 'Spiking Neural Models', 'Event-Driven Simulation'],
      metrics: [
        '> 12x energy-per-inference gain vs dense INT8 MAC on event streams',
        '< 2ms end-to-end spike latency on DVS gesture benchmarks',
      ],
      techStack: ['Rust', 'Lava / Loihi-2 Models', 'PyTorch (snnTorch)'],
      problemStatement:
        'Synchronous clock-driven tensor accelerators waste >85% energy on zero-valued activations when processing sparse temporal sensor streams.',
    },
    papers: [
      {
        title: 'Efficient Neuromorphic Signal Processing with Loihi 2',
        arxivId: '2111.03746',
        year: 2021,
      },
    ],
  },
  {
    id: 'systolic-tensor-arrays',
    parentId: 'hw-custom-silicon',
    label: 'Systolic Tensor Arrays',
    category: 'mainstream',
    depth: 3,
    hasChildren: false,
    summary:
      '2D spatial processing-element meshes maximizing weight and activation reuse for dense GEMM acceleration.',
    capstoneBlueprint: {
      title: 'Parameterized 16x16 Output-Stationary Systolic Array & Compiler',
      difficulty: 'High',
      prerequisites: ['Digital Design', 'Loop Tiling', 'AXI-Stream DMA'],
      metrics: ['> 91% PE utilization on tiled GEMM', 'Cycle-exact match vs golden model'],
      techStack: ['Chisel / SystemVerilog', 'Verilator', 'Python'],
      problemStatement:
        'Unfused matrix multipliers bottleneck on SRAM port bandwidth without spatial systolic dataflow reuse across neighbors.',
    },
    papers: [
      {
        title: 'FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness',
        arxivId: '2205.14135',
        year: 2022,
      },
    ],
  },
  {
    id: 'cxl-memory-reram',
    parentId: 'hw-memory-storage',
    label: 'CXL Memory Disaggregation & ReRAM',
    category: 'hardware-codesign',
    depth: 3,
    hasChildren: false,
    summary:
      'Coherent CXL.mem pooled DRAM tiers paired with disturbance-resilient analog ReRAM crossbar matrix engines.',
    capstoneBlueprint: {
      title: 'QoS-Aware CXL Pool Pager + Non-Ideal ReRAM Crossbar Co-Simulator',
      difficulty: 'Research-Grade',
      prerequisites: ['DRAM & CXL Protocols', 'Analog Crossbar Noise', 'C++ Simulation'],
      metrics: [
        'Keep 99th-percentile far-memory read slowdown < 8% vs local DRAM',
        'Recover > 97% quantized inference accuracy under ReRAM conductance drift',
      ],
      techStack: ['C++20', 'Ramulator 2.0', 'PyTorch', 'Python'],
      problemStatement:
        'Datacenters strand up to 40% of server DRAM while analog ReRAM crossbars suffer update disturbance and IR-drop accuracy collapse without hardware-software co-mitigation.',
    },
    papers: [
      {
        title: 'Pond: CXL-Based Memory Pooling Systems for Cloud Platforms',
        arxivId: '2203.00241',
        year: 2022,
      },
      {
        title: 'Update Disturbance-Resilient Analog ReRAM Crossbar Arrays for In-Memory Deep Learning Accelerators',
        arxivId: '2608.25781',
        year: 2026,
      },
    ],
  },

  // =========================================================================
  // DOMAIN 2: UNCONVENTIONAL & POST-SILICON COMPUTING
  // =========================================================================
  {
    id: 'bio-dna-storage',
    parentId: 'unconventional-computing',
    label: 'Biocomputing & DNA Data Storage',
    category: 'frontier',
    depth: 2,
    hasChildren: true,
    summary:
      'Encoding exabyte-scale digital archives into synthetic oligonucleotide pools with sequencing-error resilience.',
  },
  {
    id: 'reversible-thermodynamic',
    parentId: 'unconventional-computing',
    label: 'Reversible & Thermodynamic',
    category: 'hardware-codesign',
    depth: 2,
    hasChildren: true,
    summary:
      'Sub-Landauer logic synthesis and bijective gate networks eliminating bit-erasure heat dissipation.',
  },
  {
    id: 'dna-coding-layer',
    parentId: 'bio-dna-storage',
    label: 'Oligo Fountain & Random Access',
    category: 'frontier',
    depth: 3,
    hasChildren: true,
    summary:
      'Rateless fountain encodings and primer-addressed buckets surviving synthesis dropouts and PCR skew.',
  },
  {
    id: 'dna-fountain-indel-ecc',
    parentId: 'dna-coding-layer',
    label: 'Fountain-Code InDel ECC',
    category: 'frontier',
    depth: 4,
    hasChildren: false,
    summary:
      'Rateless Luby-Transform DNA fountain codes fused with watermark/marker inner codes to correct base Indels.',
    capstoneBlueprint: {
      title: 'DNA Fountain Codec with Nanopore InDel Error Simulator',
      difficulty: 'Research-Grade',
      prerequisites: ['Information & Coding Theory', 'GF(2^m) Algebra', 'Bioinformatics Formats'],
      metrics: [
        'Net information density >= 1.55 bits/nucleotide',
        '100% file recovery at 8% combined base insertion/deletion/dropout rate',
      ],
      techStack: ['Rust', 'Python', 'Reed-Solomon / LT Peeling Decoder', 'FASTQ Sim'],
      problemStatement:
        'Standard Reed-Solomon outer codes catastrophically lose framing synchronization under single-base insertions or deletions during nanopore DNA sequencing.',
    },
    papers: [
      {
        title: 'Random Access Expectation in DNA Storage and Fountain Codes',
        arxivId: '2605.10919',
        year: 2026,
      },
    ],
  },
  {
    id: 'reversible-logic-layer',
    parentId: 'reversible-thermodynamic',
    label: 'Bijective Gate Synthesis',
    category: 'frontier',
    depth: 3,
    hasChildren: true,
    summary:
      'Decomposing Boolean and permutation functions into ancilla-lean NCT (NOT, CNOT, Toffoli) gate networks.',
  },
  {
    id: 'toffoli-gate-synthesis',
    parentId: 'reversible-logic-layer',
    label: 'Toffoli-Gate Logic Synthesis',
    category: 'frontier',
    depth: 4,
    hasChildren: false,
    summary:
      'Tensor-decomposition and SAT-guided compilation of multi-controlled Toffoli networks with minimal ancillae.',
    capstoneBlueprint: {
      title: 'Ancilla-Bounded Multi-Controlled Toffoli Logic Synthesizer',
      difficulty: 'Research-Grade',
      prerequisites: ['Boolean Algebra', 'Permutation Groups', 'Quantum/Reversible Circuits'],
      metrics: [
        '> 30% T-count / Toffoli-depth reduction vs naive ESOP baselines',
        'Verified bijective truth-table equivalence up to 16 qubits',
      ],
      techStack: ['Rust', 'Z3 SMT Solver', 'OpenQASM 3.0 Emitter'],
      problemStatement:
        'Naive Boolean-to-reversible translation explodes ancilla wire counts and Toffoli gate depth, destroying thermodynamic efficiency and quantum coherence budgets.',
    },
    papers: [
      {
        title: 'Tensor Decomposition-Based Synthesis of Multi-Controlled Toffoli Gates',
        arxivId: '2107.04298',
        year: 2021,
      },
    ],
  },

  // =========================================================================
  // DOMAIN 3: SYSTEMS, OS & STORAGE INTERNALS
  // =========================================================================
  {
    id: 'kernel-ebpf',
    parentId: 'systems-os-storage',
    label: 'Kernel Engineering & eBPF',
    category: 'mainstream',
    depth: 2,
    hasChildren: true,
    summary:
      'Safely programmable Linux kernel subsystems using verifier-checked eBPF bytecode and io_uring rings.',
  },
  {
    id: 'capability-security',
    parentId: 'systems-os-storage',
    label: 'Capability-Based Security',
    category: 'hardware-codesign',
    depth: 2,
    hasChildren: true,
    summary:
      'Eliminating spatial and temporal memory corruption via hardware capability pointers and seL4 isolation.',
  },
  {
    id: 'database-internals',
    parentId: 'systems-os-storage',
    label: 'Database Internals',
    category: 'mainstream',
    depth: 2,
    hasChildren: true,
    summary:
      'Storage-engine concurrency, NVMe page-cache bypassing, and high-dimensional ANN vector indexing.',
  },
  {
    id: 'ebpf-scheduling-layer',
    parentId: 'kernel-ebpf',
    label: 'Extensible CPU Scheduling',
    category: 'frontier',
    depth: 3,
    hasChildren: true,
    summary:
      'Replacing rigid monolithic EEVDF heuristics with hot-swappable userspace/BPF scheduling policies.',
  },
  {
    id: 'sched-ext-tail-latency',
    parentId: 'ebpf-scheduling-layer',
    label: 'sched_ext Tail-Latency Scheduler',
    category: 'frontier',
    depth: 4,
    hasChildren: false,
    summary:
      'Custom Linux sched_ext eBPF scheduler prioritizing RPC latency-critical threads without starving batch jobs.',
    capstoneBlueprint: {
      title: 'Topology-Aware sched_ext eBPF Scheduler for Mixed RPC + Batch Hosts',
      difficulty: 'High',
      prerequisites: ['Linux Kernel Scheduling', 'eBPF (libbpf / scx)', 'NUMA / LLC Topology'],
      metrics: [
        '40% P99 RPC tail-latency drop under 85% background CPU saturation',
        'Zero verifier rejections across Linux 6.12+ kernels',
      ],
      techStack: ['C (BPF)', 'Rust (scx_rustland / Aya)', 'Linux 6.12+ VM', 'schbench'],
      problemStatement:
        'General-purpose fair schedulers (CFS/EEVDF) treat latency-sensitive RPC workers and noisy batch threads uniformly, causing severe P99 tail spikes during bursty co-location.',
    },
    papers: [
      {
        title: 'The eBPF Runtime in the Linux Kernel',
        arxivId: '2410.00026',
        year: 2024,
      },
    ],
  },
  {
    id: 'cheri-runtime-layer',
    parentId: 'capability-security',
    label: 'Hardware Capability Runtimes',
    category: 'hardware-codesign',
    depth: 3,
    hasChildren: true,
    summary:
      'Binding fat-pointer bounds and temporal allocation colors directly into CPU capability registers.',
  },
  {
    id: 'sel4-cheri-rust',
    parentId: 'cheri-runtime-layer',
    label: 'seL4 / CHERI Rust Runtime',
    category: 'hardware-codesign',
    depth: 4,
    hasChildren: false,
    summary:
      'Sandboxing unsafe C FFI crates inside CHERI compartmentalized capabilities atop an seL4-style microkernel.',
    capstoneBlueprint: {
      title: 'Capability-Compartmentalized Rust + Legacy-C FFI Sandbox',
      difficulty: 'Research-Grade',
      prerequisites: ['OS Microkernels', 'RISC-V / CHERI ISA', 'Rust no_std'],
      metrics: [
        '100% deterministic trap on out-of-bounds or UAF FFI dereference',
        '< 400ns cross-compartment capability trampoline overhead',
      ],
      techStack: ['Rust (no_std)', 'CHERI-RISC-V / QEMU', 'LLVM CHERI Toolchain'],
      problemStatement:
        'Memory-safe Rust binaries still inherit full-process exploitability whenever they link unverified C libraries via FFI without hardware pointer compartmentalization.',
    },
    papers: [
      {
        title: 'PICASSO: Scaling CHERI Use-After-Free Protection to Millions of Allocations using Colored Capabilities',
        arxivId: '2602.09131',
        year: 2026,
      },
      {
        title: 'CHERI-D: Secure and efficient inline object ID for CHERI temporal memory safety',
        arxivId: '2606.19055',
        year: 2026,
      },
    ],
  },
  {
    id: 'vector-hybrid-layer',
    parentId: 'database-internals',
    label: 'Hybrid Vector-Relational Engines',
    category: 'mainstream',
    depth: 3,
    hasChildren: true,
    summary:
      'Co-optimizing filtered relational predicates with disk-resident approximate nearest-neighbor graph traversal.',
  },
  {
    id: 'disk-hnsw-btree-hybrid',
    parentId: 'vector-hybrid-layer',
    label: 'Disk-Backed HNSW + B+ Tree Hybrid Engine',
    category: 'mainstream',
    depth: 4,
    hasChildren: false,
    summary:
      'Unified direct-I/O page engine fusing attribute-filtered B+ Tree bitsets with SSD-aligned HNSW proximity graphs.',
    capstoneBlueprint: {
      title: 'io_uring Disk-Resident Filtered HNSW + B+ Tree Query Engine',
      difficulty: 'High',
      prerequisites: ['Storage Engines', 'HNSW Graphs', 'Async Direct I/O'],
      metrics: [
        'Recall@10 >= 0.94 at 1% predicate selectivity',
        '3x lower DRAM footprint than in-memory HNSW with < 4ms P95 latency',
      ],
      techStack: ['Rust', 'io_uring', 'Direct-I/O Buffer Pool', 'SIFT1M / Filtered Benchmarks'],
      problemStatement:
        'In-memory HNSW indexes blow past DRAM budgets at billion-scale, while naive post-filtering destroys recall on selective SQL metadata predicates.',
    },
    papers: [
      {
        title: 'Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs',
        arxivId: '1603.09320',
        year: 2016,
      },
      {
        title: 'Efficient Memory Management for Large Language Model Serving with PagedAttention',
        arxivId: '2309.06180',
        year: 2023,
      },
    ],
  },

  // =========================================================================
  // DOMAIN 4: COMPILERS, PL & FORMAL VERIFICATION
  // =========================================================================
  {
    id: 'mlir-dsa',
    parentId: 'compilers-pl-verification',
    label: 'MLIR & Domain Accelerators',
    category: 'mainstream',
    depth: 2,
    hasChildren: true,
    summary:
      'Multi-level progressive IR lowering from high-level tensor algebra down to vector and accelerator dialects.',
  },
  {
    id: 'smt-superoptimization',
    parentId: 'compilers-pl-verification',
    label: 'SMT Solvers & Superoptimization',
    category: 'frontier',
    depth: 2,
    hasChildren: true,
    summary:
      'Constraint-solver-driven code synthesis discovering provably optimal instruction sequences missed by heuristics.',
  },
  {
    id: 'mlir-sparse-layer',
    parentId: 'mlir-dsa',
    label: 'Sparse Tensor Compilation',
    category: 'hardware-codesign',
    depth: 3,
    hasChildren: true,
    summary:
      'Decoupling sparse storage formats (CSR, CSF, DCSR) from algorithmic tensor contractions via MLIR dialects.',
  },
  {
    id: 'sparse-tensor-lowering',
    parentId: 'mlir-sparse-layer',
    label: 'Sparse Tensor Lowering',
    category: 'hardware-codesign',
    depth: 4,
    hasChildren: false,
    summary:
      'Automated MLIR sparsifier pass lowering format-agnostic linalg contractions into SIMD-coindexed sparse loops.',
    capstoneBlueprint: {
      title: 'Format-Polymorphic MLIR Sparse Tensor Lowering Pass',
      difficulty: 'High',
      prerequisites: ['LLVM / MLIR', 'Sparse Matrix Formats', 'Compiler Passes'],
      metrics: [
        '2.8x speedup on SpMM / SDDMM at 90% structured sparsity vs dense fallback',
        'Bit-exact numerical match across CSR, DCSR, and block-sparse encodings',
      ],
      techStack: ['C++', 'LLVM / MLIR', 'SparseTensor Dialect', 'PyTorch DLPack'],
      problemStatement:
        'Hand-writing fused sparse kernels for every combination of tensor rank and compression format creates an unmaintainable O(N!) engineering explosion.',
    },
    papers: [
      {
        title: 'Compiler Support for Sparse Tensor Computations in MLIR',
        arxivId: '2202.04305',
        year: 2022,
      },
    ],
  },
  {
    id: 'smt-cegis-layer',
    parentId: 'smt-superoptimization',
    label: 'CEGIS Peephole Synthesis',
    category: 'frontier',
    depth: 3,
    hasChildren: true,
    summary:
      'Counterexample-guided inductive synthesis paired with bit-vector SMT solvers for verified micro-optimizations.',
  },
  {
    id: 'branchless-crypto-superopt',
    parentId: 'smt-cegis-layer',
    label: 'Branchless Crypto Superoptimizer',
    category: 'frontier',
    depth: 4,
    hasChildren: false,
    summary:
      'Synthesizing provably constant-time, branchless SIMD finite-field arithmetic sequences via Z3 CEGIS loops.',
    capstoneBlueprint: {
      title: 'Z3-Backed Constant-Time Finite-Field Superoptimizer',
      difficulty: 'Research-Grade',
      prerequisites: ['Bit-Vector SMT (Z3)', 'Constant-Time Crypto', 'x86-64 / ARM64 ISA'],
      metrics: [
        'Synthesizes 100% verified branchless sequences up to 10 instructions',
        'Formal non-interference proof against secret-dependent timing leaks',
      ],
      techStack: ['Rust', 'Z3 SMT Solver', 'LLVM-MCA', 'Dudect'],
      problemStatement:
        'Optimizing compilers frequently reintroduce secret-dependent branches or variable-latency multiplies into cryptographic code, breaking side-channel safety.',
    },
    papers: [
      {
        title: 'Souper: A Synthesizing Superoptimizer',
        arxivId: '1711.04422',
        year: 2017,
      },
    ],
  },

  // =========================================================================
  // DOMAIN 5: CYBERSECURITY & APPLIED CRYPTOGRAPHY
  // =========================================================================
  {
    id: 'zkp-fhe',
    parentId: 'security-applied-crypto',
    label: 'Zero-Knowledge & FHE',
    category: 'frontier',
    depth: 2,
    hasChildren: true,
    summary:
      'Succinct non-interactive arguments and homomorphic evaluation preserving data privacy during verification.',
  },
  {
    id: 'automated-vuln-discovery',
    parentId: 'security-applied-crypto',
    label: 'Automated Vuln Discovery',
    category: 'mainstream',
    depth: 2,
    hasChildren: true,
    summary:
      'Coverage-guided greybox fuzzing, protocol state inference, and symbolic taint analysis.',
  },
  {
    id: 'zk-identity-layer',
    parentId: 'zkp-fhe',
    label: 'Client-Side Verifiable Identity',
    category: 'frontier',
    depth: 3,
    hasChildren: true,
    summary:
      'In-browser WebAssembly/WebGPU zk-SNARK provers for selective credential disclosure without server trust.',
  },
  {
    id: 'zk-snark-identity-verifier',
    parentId: 'zk-identity-layer',
    label: 'Client-Side zk-SNARK Identity Verifier',
    category: 'frontier',
    depth: 4,
    hasChildren: false,
    summary:
      'WebAssembly Groth16/Plonkish prover verifying signed credential predicates locally in under 1.5 seconds.',
    capstoneBlueprint: {
      title: 'Zero-Knowledge Selective-Disclosure Wasm Identity Prover',
      difficulty: 'High',
      prerequisites: ['Elliptic Curve Pairings', 'R1CS / Plonkish Circuits', 'WebAssembly'],
      metrics: [
        'Client-side proof generation < 1,500ms in browser Wasm SIMD',
        'Constant-size proof verification < 8ms with zero PII leakage',
      ],
      techStack: ['Rust (arkworks / halo2)', 'WebAssembly SIMD', 'Circom / Poseidon'],
      problemStatement:
        'Centralized OAuth identity providers track every relying-party login and expose full attribute payloads instead of minimal cryptographic predicates.',
    },
    papers: [
      {
        title: 'Incorporating Zero-Knowledge Succinct Non-interactive Argument of Knowledge for Blockchain-based Identity Management',
        arxivId: '2310.19452',
        year: 2023,
      },
    ],
  },
  {
    id: 'stateful-fuzzing-layer',
    parentId: 'automated-vuln-discovery',
    label: 'Stateful Protocol Fuzzing',
    category: 'mainstream',
    depth: 3,
    hasChildren: true,
    summary:
      'Modular Rust fuzzing engines tracking protocol FSM transitions and multi-core corpus scheduling.',
  },
  {
    id: 'libafl-stateful-fuzzer',
    parentId: 'stateful-fuzzing-layer',
    label: 'LibAFL Stateful Protocol Fuzzer',
    category: 'mainstream',
    depth: 4,
    hasChildren: false,
    summary:
      'Coverage- and state-feedback LibAFL fuzzer uncovering deep parser and handshake bugs in TLS/QUIC stacks.',
    capstoneBlueprint: {
      title: 'FSM-Feedback LibAFL Mutator for Stateful Network Protocols',
      difficulty: 'High',
      prerequisites: ['Systems Rust', 'Sanitizers (ASan/UBSan)', 'Network Protocol FSMs'],
      metrics: [
        '3.5x faster state-space coverage vs stateless AFL++',
        'Reproducible zero-day/CVE-class crash minimization on open-source targets',
      ],
      techStack: ['Rust (LibAFL)', 'LLVM SanitizerCoverage', 'QEMU / Snapshots'],
      problemStatement:
        'Stateless byte mutators stall at early cryptographic or handshake state checks, leaving 80%+ of network protocol state machines unexplored.',
    },
    papers: [
      {
        title: 'LibAFL: A Framework to Build Modular and Reusable Fuzzers',
        arxivId: '2207.03208',
        year: 2022,
      },
    ],
  },

  // =========================================================================
  // DOMAIN 6: DISTRIBUTED SYSTEMS & NEXT-GEN NETWORKING
  // =========================================================================
  {
    id: 'local-first-det-sim',
    parentId: 'distributed-networking',
    label: 'Local-First & Det Simulation',
    category: 'mainstream',
    depth: 2,
    hasChildren: true,
    summary:
      'Peer-to-peer conflict-free state convergence validated via deterministic time-warped fault injection.',
  },
  {
    id: 'non-terrestrial-networks',
    parentId: 'distributed-networking',
    label: 'Non-Terrestrial Networks',
    category: 'frontier',
    depth: 2,
    hasChildren: true,
    summary:
      'Transport protocols engineered for rapid LEO-satellite orbital handovers and asymmetric space-ground links.',
  },
  {
    id: 'crdt-simulation-layer',
    parentId: 'local-first-det-sim',
    label: 'CRDTs & Fault Injection',
    category: 'frontier',
    depth: 3,
    hasChildren: true,
    summary:
      'Causal delta-state replication tested exhaustively against partition storms and message reordering.',
  },
  {
    id: 'fault-injected-delta-crdt',
    parentId: 'crdt-simulation-layer',
    label: 'Fault-Injected Delta-CRDT Engine',
    category: 'frontier',
    depth: 4,
    hasChildren: false,
    summary:
      'Local-first delta-state CRDT sync engine verified over 100k seeded partition-and-reorder simulation runs.',
    capstoneBlueprint: {
      title: 'Deterministic Fault-Injected Delta-CRDT Sync Kernel',
      difficulty: 'High',
      prerequisites: ['Join-Semilattices', 'Causal Vector Clocks', 'Discrete-Event Simulation'],
      metrics: [
        '100% strong eventual consistency across 100,000 seeded chaos runs',
        '15x lower sync wire bytes vs full state-based CRDT exchange',
      ],
      techStack: ['Rust', 'WebAssembly', 'Seeded Virtual Network', 'Property-Based Testing'],
      problemStatement:
        'Distributed CRDT implementations hide subtle causal-metadata leaks and tombstone blowup under prolonged network partitions and out-of-order delivery.',
    },
    papers: [
      {
        title: 'Delta State Replicated Data Types',
        arxivId: '1603.01529',
        year: 2016,
      },
    ],
  },
  {
    id: 'orbital-transport-layer',
    parentId: 'non-terrestrial-networks',
    label: 'Orbital Multipath Transport',
    category: 'hardware-codesign',
    depth: 3,
    hasChildren: true,
    summary:
      'Cross-layer path schedulers bridging Starlink-class LEO handovers with terrestrial 5G/Wi-Fi paths.',
  },
  {
    id: 'leo-multipath-quic',
    parentId: 'orbital-transport-layer',
    label: 'LEO-Satellite Multipath QUIC',
    category: 'frontier',
    depth: 4,
    hasChildren: false,
    summary:
      'Ephemeris-aware Multipath QUIC path scheduler preempting 15-second LEO satellite handover latency spikes.',
    capstoneBlueprint: {
      title: 'Ephemeris-Aware Multipath QUIC Handover Scheduler',
      difficulty: 'Research-Grade',
      prerequisites: ['QUIC / Congestion Control', 'Orbital Mechanics (TLE)', 'Mininet/ns-3'],
      metrics: [
        '65% P99 frame-jitter drop during simulated 15s LEO beam handovers',
        'Zero spurious RTOs across heterogeneous LEO + LTE paths',
      ],
      techStack: ['Rust (quinn / MPQUIC)', 'ns-3 / Mininet-WiFi', 'TLE Orbital Traces'],
      problemStatement:
        'Single-path TCP/QUIC congestion control misinterprets periodic LEO satellite beam handovers and RTT steps as packet congestion, collapsing throughput.',
    },
    papers: [
      {
        title: 'Multipath QUIC: Design and Evaluation',
        arxivId: '1710.09500',
        year: 2017,
      },
      {
        title: 'Media-over-Multipath-QUIC for Realtime Video Applications',
        arxivId: '2608.10741',
        year: 2026,
      },
    ],
  },

  // =========================================================================
  // DOMAIN 7: COMPUTATIONAL GEOMETRY, GRAPHICS & SPATIAL COMPUTING
  // =========================================================================
  {
    id: 'topological-data-analysis',
    parentId: 'geometry-graphics-spatial',
    label: 'Topological Data Analysis',
    category: 'frontier',
    depth: 2,
    hasChildren: true,
    summary:
      'Extracting noise-robust multi-scale geometric invariants (Betti curves, persistence diagrams) from high-dim streams.',
  },
  {
    id: 'neural-rendering',
    parentId: 'geometry-graphics-spatial',
    label: 'Neural Rendering',
    category: 'mainstream',
    depth: 2,
    hasChildren: true,
    summary:
      'Differentiable rasterization, anisotropic 3D Gaussian primitives, and browser-native GPU compute pipelines.',
  },
  {
    id: 'tda-homology-layer',
    parentId: 'topological-data-analysis',
    label: 'Persistent Homology Streams',
    category: 'frontier',
    depth: 3,
    hasChildren: true,
    summary:
      'Tracking birth-death topological loops over sliding delay embeddings for unsupervised anomaly detection.',
  },
  {
    id: 'persistent-homology-iot',
    parentId: 'tda-homology-layer',
    label: 'Persistent Homology IoT Anomaly Detector',
    category: 'frontier',
    depth: 4,
    hasChildren: false,
    summary:
      'Streaming Vietoris-Rips persistence diagrams detecting subtle regime shifts in noisy edge sensor arrays.',
    capstoneBlueprint: {
      title: 'Incremental Vietoris-Rips TDA Anomaly Detector for Edge Sensors',
      difficulty: 'High',
      prerequisites: ['Algebraic Topology (Homology)', 'Time-Series Embeddings', 'Rust/Python'],
      metrics: [
        'AUROC > 0.93 on noisy multi-sensor drift without labeled fault training',
        '< 10ms per sliding-window Wasserstein persistence update',
      ],
      techStack: ['Rust', 'Ripser / GUDHI Bindings', 'NumPy', 'MQTT Sensor Stream'],
      problemStatement:
        'Pointwise statistical thresholds and autoencoders misfire on phase-shifted oscillatory IoT telemetry where topological loop structure reveals faults early.',
    },
    papers: [
      {
        title: 'Analysis of Spatial and Spatiotemporal Anomalies Using Persistent Homology',
        arxivId: '2107.09188',
        year: 2021,
      },
    ],
  },
  {
    id: 'gaussian-splatting-layer',
    parentId: 'neural-rendering',
    label: 'Dynamic Radiance Fields',
    category: 'hardware-codesign',
    depth: 3,
    hasChildren: true,
    summary:
      'GPU subgroup radix-sorting and canonical deformation MLPs rendering photorealistic dynamic 3D scenes.',
  },
  {
    id: 'webgpu-deformable-3dgs',
    parentId: 'gaussian-splatting-layer',
    label: 'WebGPU Deformable 3D Gaussian Splatting',
    category: 'hardware-codesign',
    depth: 4,
    hasChildren: false,
    summary:
      'Browser-native WebGPU compute-shader radix sorter and deformation evaluator rendering dynamic 3DGS at 60 FPS.',
    capstoneBlueprint: {
      title: 'WebGPU Compute-Shader Radix Sorter & Deformable 3DGS Viewer',
      difficulty: 'Research-Grade',
      prerequisites: ['GPU Compute Shaders', 'Differentiable Rendering', 'Linear Algebra'],
      metrics: [
        '>= 60 FPS at 1080p for 500k+ dynamic anisotropic Gaussians in Chrome WebGPU',
        'PSNR > 29 dB on monocular dynamic scene benchmarks',
      ],
      techStack: ['TypeScript', 'WGSL Compute Shaders', 'WebGPU API', 'PyTorch Exporter'],
      problemStatement:
        'Dynamic 3D Gaussian Splatting requires per-frame GPU radix depth sorting and deformation inference that stalls CPU-bound WebGL render loops.',
    },
    papers: [
      {
        title: '3D Gaussian Splatting for Real-Time Radiance Field Rendering',
        arxivId: '2308.04079',
        year: 2023,
      },
      {
        title: 'Deformable 3D Gaussians for High-Fidelity Monocular Dynamic Scene Reconstruction',
        arxivId: '2309.13101',
        year: 2023,
      },
    ],
  },
  ...EXPANDED_DOMAINS,
  ...EXPANDED_SUBDOMAINS,
];

export const SEED_ONTOLOGY: CSNode[] = RAW_SEED_ONTOLOGY.map((node) => {
  if (node.hasChildren) return node;
  const enriched = VERIFIED_LEAF_PAPERS[node.id];
  if (enriched && enriched.length > (node.papers?.length ?? 0)) {
    return {
      ...node,
      papers: enriched,
    };
  }
  return node;
});

export const CAPSTONE_COMPARISON_META: Record<string, CapstoneComparisonMeta> = {
  ...EXPANDED_COMPARISON_META,
  ...EXPANDED_SUBDOMAIN_COMPARISON_META,
  'oled-backplane-tcon': {
    hardwareRequirements: 'FPGA Dev Board (Lattice/Xilinx) + Logic Analyzer',
    targetVenue: 'IEEE JSSC / SID Display Week',
  },
  'display-stream-compression': {
    hardwareRequirements: 'RTL Simulator (Verilator) + 4K Reference Frame Suite',
    targetVenue: 'IEEE TCSVT / DAC',
  },
  'ebpf-predictive-thermal': {
    hardwareRequirements: 'x86_64/ARM64 Linux 6.12+ Laptop + RAPL Power Sensors',
    targetVenue: 'USENIX ATC / EuroSys',
  },
  'neuromorphic-spiking-chips': {
    hardwareRequirements: 'Workstation + Neuromorphic Event Dataset (DVS128)',
    targetVenue: 'ISCA / IEEE TNNLS',
  },
  'systolic-tensor-arrays': {
    hardwareRequirements: 'Verilator + Open-Source ASIC Flow (OpenLane)',
    targetVenue: 'MICRO / ASPLOS',
  },
  'cxl-memory-reram': {
    hardwareRequirements: 'Cycle-Accurate Architecture Sim (Ramulator 2) + 64GB Host',
    targetVenue: 'ISCA / HPCA',
  },
  'dna-fountain-indel-ecc': {
    hardwareRequirements: 'Multi-Core CPU + Nanopore Sequencing Simulator',
    targetVenue: 'ISMB / IEEE TIT',
  },
  'toffoli-gate-synthesis': {
    hardwareRequirements: 'Workstation + Z3 SMT Solver',
    targetVenue: 'DAC / Quantum Sci. & Tech.',
  },
  'sched-ext-tail-latency': {
    hardwareRequirements: 'Linux 6.12+ Bare-Metal / KVM Multi-Core Host',
    targetVenue: 'SOSP / OSDI',
  },
  'sel4-cheri-rust': {
    hardwareRequirements: 'CHERI-RISC-V QEMU / Arm Morello Board',
    targetVenue: 'IEEE S&P / USENIX Security',
  },
  'disk-hnsw-btree-hybrid': {
    hardwareRequirements: 'NVMe Gen4 SSD Linux Workstation (io_uring)',
    targetVenue: 'SIGMOD / VLDB',
  },
  'sparse-tensor-lowering': {
    hardwareRequirements: 'LLVM/MLIR Build Server (32GB+ RAM)',
    targetVenue: 'CGO / PLDI',
  },
  'branchless-crypto-superopt': {
    hardwareRequirements: 'x86_64/ARM64 Bare-Metal Timing Rig + Z3',
    targetVenue: 'POPL / CHES',
  },
  'zk-snark-identity-verifier': {
    hardwareRequirements: 'Standard Laptop + Chrome/WebAssembly Profiler',
    targetVenue: 'ACM CCS / PETS',
  },
  'libafl-stateful-fuzzer': {
    hardwareRequirements: '16+ Core Linux Fuzzing Server + Target Source',
    targetVenue: 'NDSS / USENIX Security',
  },
  'fault-injected-delta-crdt': {
    hardwareRequirements: 'Standard Multi-Core Workstation (Deterministic Sim)',
    targetVenue: 'PODC / NSDI',
  },
  'leo-multipath-quic': {
    hardwareRequirements: 'Linux Network Emulation (ns-3 / Mininet) + TLE Traces',
    targetVenue: 'SIGCOMM / NSDI',
  },
  'persistent-homology-iot': {
    hardwareRequirements: 'Edge SBC (Jetson/RPi) + Multi-Channel Sensor Dataset',
    targetVenue: 'KDD / NeurIPS',
  },
  'webgpu-deformable-3dgs': {
    hardwareRequirements: 'WebGPU-Capable Discrete/Integrated GPU (Chrome/Dawn)',
    targetVenue: 'SIGGRAPH / Eurographics',
  },
};

export const ONTOLOGY_BY_ID: ReadonlyMap<string, CSNode> = new Map(
  SEED_ONTOLOGY.map((node) => [node.id, node])
);

const childrenIndex = new Map<string, CSNode[]>();
for (const node of SEED_ONTOLOGY) {
  if (node.parentId) {
    const bucket = childrenIndex.get(node.parentId) ?? [];
    bucket.push(node);
    childrenIndex.set(node.parentId, bucket);
  }
}

export function getNodeById(id: string): CSNode | undefined {
  return ONTOLOGY_BY_ID.get(id);
}

export function getChildrenOf(parentId: string): CSNode[] {
  return childrenIndex.get(parentId) ?? [];
}

export function getAncestorsOf(nodeId: string): CSNode[] {
  const trail: CSNode[] = [];
  let cursor = ONTOLOGY_BY_ID.get(nodeId);
  const visited = new Set<string>();

  while (cursor) {
    if (visited.has(cursor.id)) break;
    visited.add(cursor.id);
    trail.unshift(cursor);
    cursor = cursor.parentId ? ONTOLOGY_BY_ID.get(cursor.parentId) : undefined;
  }

  return trail;
}

export function getComparisonMeta(node: CSNode): CapstoneComparisonMeta {
  const custom = CAPSTONE_COMPARISON_META[node.id];
  if (custom) return custom;

  if (node.category === 'hardware-codesign') {
    return {
      hardwareRequirements: 'FPGA / Cycle-Accurate Simulator + Workstation',
      targetVenue: 'ASPLOS / MICRO',
    };
  }
  if (node.category === 'frontier') {
    return {
      hardwareRequirements: 'Linux Workstation + Domain Simulation Suite',
      targetVenue: 'NeurIPS / SOSP / CCS',
    };
  }
  return {
    hardwareRequirements: 'Multi-Core Linux Workstation',
    targetVenue: 'OSDI / SIGMOD / PLDI',
  };
}
