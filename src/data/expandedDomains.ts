import type { CapstoneBlueprint, CSNode, NodeCategory } from '@/types/taxonomy';

interface LeafSpec {
  id: string;
  label: string;
  category?: NodeCategory;
  summary: string;
  blueprint: CapstoneBlueprint;
  hardwareRequirements: string;
  targetVenue: string;
  papers?: { title: string; arxivId: string; year: number }[];
}

interface DomainSpec {
  id: string;
  label: string;
  category: NodeCategory;
  summary: string;
  leaves: [LeafSpec, LeafSpec];
}

const EXPANDED_DOMAIN_SPECS: DomainSpec[] = [
  {
    id: 'mechanistic-interpretability',
    label: 'Mechanistic Interpretability & AI Safety',
    category: 'frontier',
    summary:
      'Reverse-engineering transformer circuits via sparse dictionary learning, activation steering, and deception probes.',
    leaves: [
      {
        id: 'sae-monosemantic-auditor',
        label: 'Sparse Autoencoder Circuit Auditor',
        summary:
          'k-Sparse autoencoder pipeline decomposing polysemantic LLM residual streams into causally verifiable safety latents.',
        hardwareRequirements: 'Single 24GB-48GB GPU + TransformerLens',
        targetVenue: 'NeurIPS / ICLR',
        papers: [
          {
            title: 'Evaluating Sparse Autoencoders for Monosemantic Representation',
            arxivId: '2508.15094',
            year: 2025,
          },
        ],
        blueprint: {
          title: 'Causal Attribution & Polysemanticity Suppression via Top-K Sparse Autoencoders',
          difficulty: 'Research-Grade',
          prerequisites: ['Linear Algebra', 'Transformer Architecture', 'Convex Sparsity'],
          metrics: [
            'L0 sparsity vs. cross-entropy loss recovered (>= 95%)',
            'Automated monosemanticity separability score',
            'False-positive refusal rate under causal clamping (< 2%)',
          ],
          techStack: ['PyTorch', 'TransformerLens', 'Triton', 'SAELens'],
          problemStatement:
            'Superposition packs exponentially many concepts into dense MLP dimensions, obscuring deceptive or unsafe internal circuits from behavioral evals.',
        },
      },
      {
        id: 'activation-steering-redteam',
        label: 'Linear Probe & Activation Steering Guard',
        summary:
          'Low-overhead runtime intervention vectors suppressing jailbreak and sycophancy directions without retraining weights.',
        hardwareRequirements: 'Consumer 24GB GPU + PyTorch Inference Server',
        targetVenue: 'ICML / ACL',
        blueprint: {
          title: 'Runtime Contrastive Activation Steering for Multi-Turn Alignment Stability',
          difficulty: 'High',
          prerequisites: ['Representation Learning', 'Statistical Hypothesis Testing', 'Python'],
          metrics: [
            'Attack success rate reduction across multi-turn jailbreaks',
            'Per-token latency overhead (< 1.5ms)',
            'Utility retention on MMLU / GSM8K (>= 98%)',
          ],
          techStack: ['PyTorch', 'vLLM', 'scikit-learn', 'CUDA'],
          problemStatement:
            'Static RLHF guardrails degrade under long multi-turn adversarial prompts when refusal features drift out of distribution.',
        },
      },
    ],
  },
  {
    id: 'quantum-error-correction',
    label: 'Quantum Error Correction & Fault Tolerance',
    category: 'frontier',
    summary:
      'High-rate qLDPC codes, surface code lattice surgery, and sub-microsecond real-time syndrome decoders.',
    leaves: [
      {
        id: 'qldpc-bp-osd-decoder',
        label: 'Real-Time qLDPC Syndrome Decoder',
        summary:
          'Hardware-friendly belief-propagation + ordered-statistics decoder minimizing logical error rates on bivariate bicycle codes.',
        hardwareRequirements: 'Multi-Core CPU + Stim/Sinter + FPGA Sim (Verilator)',
        targetVenue: 'QIP / MICRO',
        papers: [
          {
            title: 'Quantum Low-Density Parity-Check Codes',
            arxivId: '2510.14090',
            year: 2025,
          },
          {
            title: 'Long-range-enhanced surface codes',
            arxivId: '2403.03881',
            year: 2024,
          },
        ],
        blueprint: {
          title: 'Sub-Microsecond Pipelined BP+OSD Decoder for Constant-Rate qLDPC Codes',
          difficulty: 'Research-Grade',
          prerequisites: ['Quantum Information', 'LDPC Factor Graphs', 'RTL Design'],
          metrics: [
            'Syndrome decode latency (< 800ns per round)',
            'Logical error rate suppression vs. surface code baseline',
            'LUT & BRAM utilization on target FPGA',
          ],
          techStack: ['Stim', 'Python', 'SystemVerilog', 'Verilator'],
          problemStatement:
            'qLDPC codes cut physical qubit overhead by 10x over surface codes, yet irregular Tanner graphs stall classical decoders beyond qubit coherence time.',
        },
      },
      {
        id: 'lattice-surgery-compiler',
        label: 'Surface-Code Lattice Surgery Router',
        summary:
          'Spacetime-optimal Pauli-based computation scheduler routing T-magic-state distillation across 2D patches.',
        hardwareRequirements: 'Workstation + ZX-Calculus / Stim Simulator',
        targetVenue: 'PLDI / ASPLOS',
        blueprint: {
          title: 'Contention-Aware Spacetime Volume Optimizer for Lattice Surgery Compilation',
          difficulty: 'High',
          prerequisites: ['Stabilizer Formalism', 'Graph Routing', 'C++ / Rust'],
          metrics: [
            'Total spacetime volume (qubit-cycles) reduction',
            'Magic-state factory idle stall fraction',
            'Compilation wall-clock runtime on 10k-T-gate benchmarks',
          ],
          techStack: ['Rust', 'PyZX', 'Stim', 'SAT/ILP Solver'],
          problemStatement:
            'Naive surface-code patch placement bottlenecks fault-tolerant execution on routing corridor deadlocks near magic-state factories.',
        },
      },
    ],
  },
  {
    id: 'silicon-photonics',
    label: 'Silicon Photonics & Optical Interconnects',
    category: 'hardware-codesign',
    summary:
      'WDM optical crossbar fabrics, Mach-Zehnder neuromorphic meshes, and integrated photonic qubit error protection.',
    leaves: [
      {
        id: 'wdm-photonic-tensor-core',
        label: 'WDM Mach-Zehnder Matrix Accelerator',
        summary:
          'Thermal-drift-compensated silicon photonic MZI mesh executing complex-valued GEMM at terahertz optical bandwidths.',
        hardwareRequirements: 'Photonic FDTD/Circuit Sim (Meep / Photontorch)',
        targetVenue: 'ISCA / Nature Photonics Track',
        blueprint: {
          title: 'Thermal-Crosstalk-Resilient Calibration for Integrated MZI Optical Tensor Meshes',
          difficulty: 'Research-Grade',
          prerequisites: ['Optics & Waveguides', 'Linear Algebra', 'Control Theory'],
          metrics: [
            'Effective bit precision under 15K thermal drift (>= 6.5 ENOB)',
            'Compute energy efficiency (pJ/MAC)',
            'Calibration convergence iterations per wafer variance sample',
          ],
          techStack: ['Python', 'JAX', 'Meep FDTD', 'GDSFactory'],
          problemStatement:
            'Passive silicon Mach-Zehnder interferometers suffer severe phase drift from adjacent thermal heaters, collapsing multi-layer neural inference accuracy.',
        },
      },
      {
        id: 'photonic-cluster-state-router',
        label: 'Photonic Fusion & Error-Protected Chiplet',
        summary:
          'Loss-tolerant cluster-state generator optimizing multiplexed single-photon fusion switches on silicon waveguides.',
        hardwareRequirements: 'Workstation + Optical Quantum Simulator',
        targetVenue: 'PRX Quantum / DAC',
        papers: [
          {
            title: 'Error protected qubits in a silicon photonic chip',
            arxivId: '2009.08339',
            year: 2020,
          },
          {
            title: 'Linear-optical quantum computation with arbitrary error-correcting codes',
            arxivId: '2408.04126',
            year: 2024,
          },
        ],
        blueprint: {
          title: 'Multiplexed Loss-Tolerant Fusion Scheduling for Integrated Silicon Photonic Qubits',
          difficulty: 'Research-Grade',
          prerequisites: ['Linear Optics', 'Percolation Theory', 'Numerical Simulation'],
          metrics: [
            'Photon loss tolerance threshold (% per waveguide crossing)',
            'Effective heralded Bell-pair generation rate',
            'Switch-network optical insertion loss budget (dB)',
          ],
          techStack: ['Python', 'Strawberry Fields / Perceval', 'C++'],
          problemStatement:
            'Probabilistic linear-optical Bell measurements fail under waveguide propagation loss unless dynamic switch multiplexing is co-designed with code topology.',
        },
      },
    ],
  },
  {
    id: 'vla-robotics',
    label: 'Vision-Language-Action Robotics',
    category: 'frontier',
    summary:
      'End-to-end visuomotor foundation policies, action-chunking diffusion heads, and latency-bounded robot control.',
    leaves: [
      {
        id: 'quantized-vla-edge-control',
        label: 'Real-Time Quantized VLA Action Chunking',
        summary:
          'Speculative action-token decoding keeping 7B vision-language-action policies above 30Hz closed-loop control.',
        hardwareRequirements: 'Jetson Orin AGX / RTX 4090 + MuJoCo / Isaac Sim',
        targetVenue: 'RSS / CoRL',
        blueprint: {
          title: 'Closed-Loop 30Hz Action-Chunking VLA Execution via KV-Cache Reuse & INT4 Kernels',
          difficulty: 'High',
          prerequisites: ['Robotics Kinematics', 'Diffusion Policies', 'CUDA Quantization'],
          metrics: [
            'Closed-loop control frequency (Hz) & p99 jitter',
            'Manipulation success rate vs. FP16 teacher on LIBERO',
            'VRAM footprint under on-robot thermal envelope',
          ],
          techStack: ['PyTorch', 'TensorRT-LLM', 'MuJoCo', 'ROS 2'],
          problemStatement:
            'Autoregressive VLA models run at 3-5Hz on edge GPUs, causing overshoot and oscillatory instability during contact-rich manipulation.',
        },
      },
      {
        id: 'federated-vla-moe',
        label: 'Federated Multi-Robot VLA Specialization',
        summary:
          'Privacy-preserving Mixture-of-Experts adapter aggregation sharing manipulation skills across heterogeneous robot fleets.',
        hardwareRequirements: 'Multi-GPU Workstation + Isaac Lab / ManiSkill',
        targetVenue: 'ICRA / CoRL',
        papers: [
          {
            title: 'FedVLA: Federated Vision-Language-Action Learning with Dual Gating Mixture-of-Experts for Robotic Manipulation',
            arxivId: '2508.02190',
            year: 2025,
          },
        ],
        blueprint: {
          title: 'Cross-Embodiment Dual-Gated LoRA Aggregation for Decentralized Fleet Manipulation',
          difficulty: 'High',
          prerequisites: ['Federated Optimization', 'Robot Learning', 'PyTorch'],
          metrics: [
            'Zero-shot transfer success across unseen gripper morphologies',
            'Uplink bandwidth per synchronization round (MB)',
            'Negative-transfer regression rate across heterogeneous tasks',
          ],
          techStack: ['PyTorch', 'Flower', 'ManiSkill3', 'PEFT'],
          problemStatement:
            'Centralizing raw household/factory robot video leaks sensitive workspace data while naive FedAvg overwrites embodiment-specific motor experts.',
        },
      },
    ],
  },
  {
    id: 'confidential-computing',
    label: 'Confidential Computing & Hardware Enclaves',
    category: 'hardware-codesign',
    summary:
      'Hardware-isolated Confidential VMs (TDX/SEV-SNP), GPU TEE attestation, and oblivious memory paging.',
    leaves: [
      {
        id: 'gpu-tee-attester',
        label: 'Attested Split-Inference GPU Enclave',
        summary:
          'CPU-TDX + GPU Confidential Compute pipeline encrypting activations over PCIe bounce buffers with verifiable quotes.',
        hardwareRequirements: 'Confidential VM / QEMU SEV-SNP Sim + CUDA Host',
        targetVenue: 'OSDI / IEEE S&P',
        blueprint: {
          title: 'Zero-Copy Bounce-Buffer Pipelining for Attested Multi-Tenant Confidential LLM Inference',
          difficulty: 'Research-Grade',
          prerequisites: ['x86 Virtualization', 'PCIe DMA', 'Remote Attestation'],
          metrics: [
            'Throughput overhead vs. non-confidential CUDA baseline (< 12%)',
            'Remote quote verification latency',
            'Side-channel leakage resilience across shared L2/PCIe lanes',
          ],
          techStack: ['Rust', 'Linux KVM', 'CUDA', 'OpenSSL / COSE'],
          problemStatement:
            'Encrypting every tensor crossing the PCIe bus between a confidential CPU VM and GPU adds 30-50% serialization overhead on autoregressive decoding.',
        },
      },
      {
        id: 'oblivious-enclave-paging',
        label: 'Path-ORAM Enclave Page-Fault Shield',
        summary:
          'Kernel-assisted page-access obfuscator masking enclave memory access patterns from compromised hypervisors.',
        hardwareRequirements: 'Linux KVM Workstation + Custom Page Fault Handler',
        targetVenue: 'USENIX Security / CCS',
        blueprint: {
          title: 'Deterministic Page-Access Obfuscation Against Controlled-Channel Hypervisor Attacks',
          difficulty: 'High',
          prerequisites: ['OS Memory Management', 'ORAM', 'x86 Page Tables'],
          metrics: [
            'Controlled-channel distinguishability accuracy (~50% random guess)',
            'Memory access slowdown factor vs. native enclave',
            'Working-set blowup ratio',
          ],
          techStack: ['C', 'Rust', 'QEMU/KVM', 'userfaultfd'],
          problemStatement:
            'Even when DRAM is hardware-encrypted, an untrusted OS hypervisor observes exact 4KB page-fault sequences to reconstruct private keys or text.',
        },
      },
    ],
  },
  {
    id: 'post-quantum-crypto',
    label: 'Post-Quantum Cryptography',
    category: 'frontier',
    summary:
      'Lattice-based ML-KEM/ML-DSA SIMD vectorization, side-channel masking, and hybrid quantum-safe protocol migration.',
    leaves: [
      {
        id: 'avx512-mlkem-ntt',
        label: 'Constant-Time NTT Lattice Accelerator',
        summary:
          'Masking-hardened AVX-512 / NEON Number Theoretic Transform kernels defeating first-order power/EM leakage.',
        hardwareRequirements: 'x86_64/ARM64 Host + ChipWhisperer / dudect Rig',
        targetVenue: 'CHES / ACM CCS',
        blueprint: {
          title: 'Masked Constant-Time ML-KEM & ML-DSA Polynomial Multipliers with Leakage TVLA Proof',
          difficulty: 'High',
          prerequisites: ['Modular Arithmetic & NTT', 'Assembly SIMD', 'Side-Channel Analysis'],
          metrics: [
            'Cycles per encapsulation / signature verification',
            'Welch t-test (TVLA) leakage score (< 4.5 across 100k traces)',
            'dudect timing non-constancy |t|-statistic (< 2.0)',
          ],
          techStack: ['C', 'ARM64/AVX2 Intrinsics', 'Rust', 'dudect'],
          problemStatement:
            'Unmasked lattice samplers and non-constant-time Barrett reductions leak secret polynomial coefficients via single-trace electromagnetic side channels.',
        },
      },
      {
        id: 'pqc-tls-handshake-scheduler',
        label: 'Fragmentation-Safe Hybrid PQC TLS Proxy',
        summary:
          'Loss-resilient ML-KEM + X25519 handshake pacing preventing MTU fragmentation drops across constrained mobile links.',
        hardwareRequirements: 'Linux Network Emulation (tc/netem) + Rustls',
        targetVenue: 'NDSS / IMC',
        blueprint: {
          title: 'CWND-Aware Hybrid PQC Handshake Pacing Under High-Loss Cellular Links',
          difficulty: 'Moderate',
          prerequisites: ['TLS 1.3', 'Congestion Control', 'Rust Networking'],
          metrics: [
            'Handshake completion p95 under 5% packet loss',
            'Initial congestion window amplification compliance',
            'Certificate-chain compression savings (%)',
          ],
          techStack: ['Rust', 'rustls', 'liboqs', 'Mininet'],
          problemStatement:
            'Post-quantum public keys and signatures exceed single-packet 1500B MTUs, triggering TCP/QUIC head-of-line stalls and middlebox drops.',
        },
      },
    ],
  },
  {
    id: 'llm-inference-systems',
    label: 'Large-Scale LLM Inference Systems',
    category: 'mainstream',
    summary:
      'Disaggregated prefill/decode serving, PagedAttention KV-cache compression, and speculative decoding schedulers.',
    leaves: [
      {
        id: 'disaggregated-kv-router',
        label: 'Prefill-Decode KV-Transfer Scheduler',
        summary:
          'SLA-aware router dynamically balancing prompt prefill vs. decode pools over RDMA/NVLink to eliminate TTFT spikes.',
        hardwareRequirements: 'Multi-GPU Node or Simulated Cluster Trace Runner',
        targetVenue: 'OSDI / SOSP',
        blueprint: {
          title: 'SLO-Guided Dynamic Prefill-Decode Pool Sizing with Prefix-Aware KV Migration',
          difficulty: 'High',
          prerequisites: ['GPU Memory Hierarchy', 'Queueing Theory', 'Distributed Systems'],
          metrics: [
            'Time-to-First-Token (TTFT) p99 & Time-Per-Output-Token (TPOT) SLO attainment',
            'Prefix cache hit rate across shared agent trees',
            'Goodput (tokens/s/GPU) under bursty workloads',
          ],
          techStack: ['Python', 'C++', 'CUDA', 'vLLM / SGLang'],
          problemStatement:
            'Co-locating compute-bound prefill bursts with memory-bandwidth-bound decode iterations causes severe tail-latency stalls for interactive streams.',
        },
      },
      {
        id: 'tree-speculative-verifier',
        label: 'Hardware-Aware Tree Speculative Decoder',
        summary:
          'Adaptive draft-tree depth controller tuning draft tokens to current batch size and acceptance entropy.',
        hardwareRequirements: 'Single/Dual Consumer GPU + PyTorch/Triton',
        targetVenue: 'MLSys / ICML',
        blueprint: {
          title: 'Batch-Adaptive Draft Tree Verification Using Dynamic Acceptance Entropy Predictors',
          difficulty: 'High',
          prerequisites: ['Autoregressive Decoding', 'Triton Kernels', 'Probability'],
          metrics: [
            'End-to-end speedup (tokens/sec) across batch sizes 1 to 64',
            'Mean accepted tokens per verification step',
            'Zero output-distribution divergence (exact lossless sampling)',
          ],
          techStack: ['Triton', 'PyTorch', 'CUDA Graphs', 'FlashInfer'],
          problemStatement:
            'Fixed speculative draft depths waste compute when batch sizes grow or when high-entropy reasoning steps drop acceptance probability.',
        },
      },
    ],
  },
  {
    id: 'edge-tinyml',
    label: 'Edge AI & TinyML Systems',
    category: 'hardware-codesign',
    summary:
      'Sub-megabyte MCU neural runtimes, mixed-precision 2-bit/4-bit quantization, and battery-harvesting wake engines.',
    leaves: [
      {
        id: 'sub2bit-mcu-compiler',
        label: 'Sub-2-Bit Mixed-Precision MCU Kernel Gen',
        summary:
          'SRAM-tiled ternary/int2 unpack-and-MAC CMSIS-NN code generator fitting vision/audio transformers inside 256KB SRAM.',
        hardwareRequirements: 'ARM Cortex-M55 / ESP32-S3 Dev Kit ($25) + Renode Sim',
        targetVenue: 'SenSys / MLSys',
        blueprint: {
          title: 'Register-Packed Sub-Byte Quantized Attention Kernels for 256KB-SRAM Microcontrollers',
          difficulty: 'High',
          prerequisites: ['Embedded C', 'SIMD Bit Manipulation', 'Quantization-Aware Training'],
          metrics: [
            'Peak SRAM arena usage (KB)',
            'Inference energy per frame (mJ) on hardware',
            'Accuracy delta vs. INT8 baseline on Wake-Vision / SpeechCommands',
          ],
          techStack: ['C', 'TVM Micro / ExecuTorch', 'ARM Helium MVE', 'PyTorch'],
          problemStatement:
            'External SPI flash fetches dominate MCU energy and latency by 20x whenever activation or weight tensors exceed tight on-chip SRAM.',
        },
      },
      {
        id: 'intermittent-power-inference',
        label: 'Energy-Harvesting Checkpointed TinyML',
        summary:
          'Compiler-inserted non-volatile FRAM checkpoints guaranteeing forward progress across unpredictable solar/RF brownouts.',
        hardwareRequirements: 'MSP430 FRAM / MCU Simulator + Power Trace Bench',
        targetVenue: 'ASPLOS / IPSN',
        blueprint: {
          title: 'Idempotent Tile-Level Checkpointing for Batteryless Intermittent Neural Inference',
          difficulty: 'Moderate',
          prerequisites: ['Non-Volatile Memory', 'Static Analysis', 'Embedded Systems'],
          metrics: [
            'Checkpoint energy overhead (% of total inference energy)',
            'Forward progress guarantee across 50ms power-loss pulses',
            'Memory consistency error rate = 0 under random brownouts',
          ],
          techStack: ['C', 'LLVM Pass', 'Renode', 'Python'],
          problemStatement:
            'Batteryless IoT nodes lose volatile SRAM state mid-layer during RF/solar power dips, trapping naive ML runtimes in infinite restart loops.',
        },
      },
    ],
  },
  {
    id: 'federated-privacy',
    label: 'Federated Learning & Differential Privacy',
    category: 'mainstream',
    summary:
      'Formal Renyi DP accounting, Byzantine-robust gradient aggregation, and secure multi-party dropout-resilient masking.',
    leaves: [
      {
        id: 'byzantine-dp-aggregator',
        label: 'DP-Hardened Byzantine Gradient Aggregator',
        summary:
          'Coordinate-trimmed robust aggregation combined with per-client clipping preserving (ε, δ)-DP under 30% malicious clients.',
        hardwareRequirements: 'Linux Workstation + Multi-Worker Flower Sim',
        targetVenue: 'PETS / NeurIPS',
        blueprint: {
          title: 'Provably Differentially Private & Byzantine-Resilient Aggregation Under Non-IID Skew',
          difficulty: 'High',
          prerequisites: ['Convex Optimization', 'Differential Privacy', 'Distributed ML'],
          metrics: [
            'Privacy budget ε at δ=1e-5 vs. test accuracy',
            'Robustness under label-flip and backdoor poisoning attacks',
            'Convergence speed on Dirichlet α=0.1 non-IID partitions',
          ],
          techStack: ['PyTorch', 'Opacus', 'Flower', 'NumPy'],
          problemStatement:
            'Standard differential privacy clipping amplifies outlier poisoning vectors while Byzantine-robust medians leak individual client participation.',
        },
      },
      {
        id: 'unlearning-federated-ledger',
        label: 'Verifiable Federated Machine Unlearning',
        summary:
          'Low-cost influence-scrubbing rollback eliminating a departed client contribution without retraining global weights from scratch.',
        hardwareRequirements: 'Workstation + GPU Simulation Cluster',
        targetVenue: 'CCS / ICLR',
        blueprint: {
          title: 'Cryptographically Auditable Client Unlearning via Cached Orthogonal Gradient Subspaces',
          difficulty: 'Research-Grade',
          prerequisites: ['Optimization Theory', 'Membership Inference', 'Cryptography'],
          metrics: [
            'Membership inference attack AUC post-unlearning (~0.50)',
            'Unlearning compute speedup vs. full retrain',
            'Utility retention on remaining client cohorts',
          ],
          techStack: ['PyTorch', 'Python', 'Merkle Commitment Lib'],
          problemStatement:
            'GDPR right-to-be-forgotten requests require proving a client update no longer shapes federated weights without discarding months of training.',
        },
      },
    ],
  },
  {
    id: 'autonomous-sensor-fusion',
    label: 'Autonomous Vehicles & Sensor Fusion',
    category: 'hardware-codesign',
    summary:
      '4D imaging radar + LiDAR + camera BEV fusion, hardware PTP time-sync, and deterministic safety envelopes.',
    leaves: [
      {
        id: 'radar-camera-bev-fusion',
        label: 'Adverse-Weather 4D Radar + Camera BEV',
        summary:
          'Cross-modal Bird’s-Eye-View transformer resilient to fog, rain clutter, and single-sensor dropout.',
        hardwareRequirements: 'RTX 4080+ GPU + nuScenes / K-Radar Dataset',
        targetVenue: 'CVPR / IV',
        blueprint: {
          title: 'Modality-Dropout-Invariant 4D Radar-Camera BEV Occupancy Network',
          difficulty: 'High',
          prerequisites: ['3D Computer Vision', 'Coordinate Transforms', 'Kalman Filtering'],
          metrics: [
            '3D mAP & NDS under synthetic camera fog/blackout',
            'Inference latency at 1280x720 multi-cam (< 35ms)',
            'False-obstacle ghost rate from radar multipath',
          ],
          techStack: ['PyTorch', 'CUDA / TensorRT', 'Open3D', 'nuScenes DevKit'],
          problemStatement:
            'Camera-only and LiDAR-dominant BEV detectors blind catastrophically in heavy rain or glare while raw 4D radar lacks angular semantic clarity.',
        },
      },
      {
        id: 'ptp-deterministic-middleware',
        label: 'Zero-Copy Shared-Memory Sensor Time-Sync',
        summary:
          'IEEE 1588 PTP + lock-free ring-buffer IPC aligning multi-rate camera/IMU/LiDAR frames within sub-100μs.',
        hardwareRequirements: 'Linux RT-Preempt Workstation / Jetson Orin',
        targetVenue: 'RTSS / ECRTS',
        blueprint: {
          title: 'Wait-Free Lockless Ring-Buffer IPC & Sub-100μs PTP Synchronization for AV Stacks',
          difficulty: 'High',
          prerequisites: ['Real-Time OS', 'Atomics & Memory Ordering', 'ROS 2 / Iceoryx'],
          metrics: [
            'Inter-sensor timestamp skew p99.9 (< 100μs)',
            'End-to-end IPC copy overhead (zero heap allocs)',
            'Frame drop rate under 100% CPU contention',
          ],
          techStack: ['Rust / C++20', 'iceoryx2', 'Linux RT-Preempt', 'eBPF'],
          problemStatement:
            'Serialization and OS scheduler jitter silently desynchronize rolling-shutter cameras and spinning LiDAR, warping dynamic velocity estimates.',
        },
      },
    ],
  },
  {
    id: 'bci-neural-decoding',
    label: 'Brain-Computer Interfaces & Neural Decoding',
    category: 'frontier',
    summary:
      'High-channel intracortical spike sorting, non-stationary EEG foundation decoders, and ultra-low-power implantable DSP.',
    leaves: [
      {
        id: 'cross-day-neural-alignment',
        label: 'Cross-Day Non-Stationary Spike Decoder',
        summary:
          'Unsupervised latent manifold alignment stabilizing cursor and speech BCI decoding across weeks of electrode micromotion.',
        hardwareRequirements: 'Workstation + Falcon / Brain-to-Text Public Benchmarks',
        targetVenue: 'NeurIPS / Nature BME Track',
        blueprint: {
          title: 'Zero-Calibration Latent Manifold Alignment for Chronic Intracortical BCI Drift',
          difficulty: 'Research-Grade',
          prerequisites: ['Dynamical Systems', 'State-Space Models', 'PyTorch'],
          metrics: [
            'Cross-day R² / Word Error Rate without supervised recalibration',
            'Online adaptation latency (< 5ms per 20ms bin)',
            'Stability across 30+ simulated electrode dropout channels',
          ],
          techStack: ['PyTorch', 'JAX', 'NumPy', 'MNE-Python'],
          problemStatement:
            'Glial scarring and physical probe micromotion shift recorded neuron populations daily, breaking static supervised BCI decoders.',
        },
      },
      {
        id: 'implantable-spike-compressor',
        label: 'Sub-mW On-Chip Neural Spike Compressor',
        summary:
          'Fixed-point delta-encoding + adaptive thresholding shrinking 1024-channel raw neural streams within wireless thermal limits.',
        hardwareRequirements: 'Workstation + Verilator / OpenLane RTL Flow',
        targetVenue: 'IEEE TBioCAS / ISSCC',
        blueprint: {
          title: 'Thermal-Safe 1024-Channel Lossless-Threshold Neural Spike Compression ASIC',
          difficulty: 'Research-Grade',
          prerequisites: ['Digital VLSI', 'Signal Processing', 'Fixed-Point Arithmetic'],
          metrics: [
            'Compression ratio (>= 12x) while preserving spike-sorting F1',
            'Estimated power dissipation (< 15mW brain thermal cap)',
            'Hardware area & gate count in 28nm/sky130',
          ],
          techStack: ['SystemVerilog', 'Verilator', 'Python', 'OpenLane'],
          problemStatement:
            'Transmitting raw 30kHz multi-channel neural recordings wirelessly generates tissue-damaging heat (>40mW) inside cortical implants.',
        },
      },
    ],
  },
  {
    id: 'computational-protein-design',
    label: 'Computational Structural Biology & Protein Design',
    category: 'frontier',
    summary:
      'SE(3)-equivariant diffusion backbones, inverse folding stability scoring, and GPU-accelerated molecular dynamics.',
    leaves: [
      {
        id: 'se3-binder-diffusion',
        label: 'SE(3) De-Novo Protein Binder Diffusion',
        summary:
          'Target-conditioned flow-matching generator designing high-affinity miniprotein binders filtered by interface energy.',
        hardwareRequirements: '24GB+ GPU + RFdiffusion / ESMFold Benchmarks',
        targetVenue: 'ICML / RECOMB',
        blueprint: {
          title: 'Multi-Objective SE(3) Flow Matching for Solubility-Constrained De-Novo Binder Backbones',
          difficulty: 'Research-Grade',
          prerequisites: ['Equivariant Networks', 'Biophysics Basics', 'PyTorch Geometric'],
          metrics: [
            'In-silico designability (scTM > 0.8 & pAE_interaction < 10)',
            'Predicted surface aggregation / solubility score',
            'Sampling throughput (backbones/GPU-hour)',
          ],
          techStack: ['PyTorch', 'BioPython', 'ESMFold / ProteinMPNN', 'OpenMM'],
          problemStatement:
            'Unconstrained geometric protein diffusion produces structurally plausible folds that aggregate or fail expression due to hydrophobic patches.',
        },
      },
      {
        id: 'cuda-md-electrostatics',
        label: 'SIMD/CUDA Non-Bonded Force Kernel',
        summary:
          'Warp-shuffle neighbor-list and Particle-Mesh Ewald GPU kernel accelerating all-atom ligand binding simulations.',
        hardwareRequirements: 'NVIDIA GPU + CUDA Toolkit + OpenMM Test Suite',
        targetVenue: 'SC / PPoPP',
        blueprint: {
          title: 'Shared-Memory Warp-Tiled Neighbor Lists for Explicit-Solvent Molecular Dynamics',
          difficulty: 'High',
          prerequisites: ['CUDA Programming', 'Numerical Integration', 'Computational Physics'],
          metrics: [
            'Simulated nanoseconds/day on 100k-atom protein-water box',
            'Energy drift under NVE microcanonical integration',
            'Global memory bandwidth efficiency (%)',
          ],
          techStack: ['CUDA C++', 'Nsight Compute', 'OpenMM', 'Python'],
          problemStatement:
            'Irregular particle migration across cutoff cells degrades GPU warp coalescence and L1 cache hit rates during long-timescale MD trajectories.',
        },
      },
    ],
  },
  {
    id: 'ultra-low-latency-systems',
    label: 'High-Frequency & Ultra-Low-Latency Systems',
    category: 'hardware-codesign',
    summary:
      'Kernel-bypass DPDK/Solarflare NIC pipelines, FPGA tick-to-trade orderbooks, and lock-free deterministic matching engines.',
    leaves: [
      {
        id: 'fpga-orderbook-parser',
        label: 'Zero-Cycle FPGA Market-Data & Orderbook',
        summary:
          'Line-rate 100GbE ITCH/OUCH UDP stream parser updating hardware price-level heaps in sub-500 nanoseconds.',
        hardwareRequirements: 'Verilator / Vivado Sim + PCAP Replay Harness',
        targetVenue: 'FPGA / ASPLOS',
        blueprint: {
          title: 'Wire-Speed Streaming ITCH Parser & Hardware Risk-Gate Engine in Pipelined RTL',
          difficulty: 'Research-Grade',
          prerequisites: ['Digital Logic', 'Ethernet MAC/PHY', 'AXI4-Stream'],
          metrics: [
            'Wire-to-wire tick-to-trade latency (< 450ns)',
            'Zero packet drops at 148.8 Mpps line rate',
            'Deterministic p99.999 tail latency jitter (< 16ns)',
          ],
          techStack: ['SystemVerilog', 'Verilator', 'Cocotb', 'C++20'],
          problemStatement:
            'PCIe DMA round-trips and CPU cache misses inject microsecond tail spikes during exchange burst auctions.',
        },
      },
      {
        id: 'dpdk-waitfree-matching-engine',
        label: 'Kernel-Bypass Wait-Free Matching Engine',
        summary:
          'CPU-pinned DPDK + NUMA-local cache-line-aligned LMAX disruptor matching 10M+ orders/sec with deterministic replay.',
        hardwareRequirements: 'Multi-Core Linux Host + HugePages + DPDK / io_uring',
        targetVenue: 'USENIX ATC / EuroSys',
        blueprint: {
          title: 'NUMA-Isolated Zero-Allocation Matching Core with Sub-2μs p99.9 Wire-to-Ack',
          difficulty: 'High',
          prerequisites: ['Lock-Free Concurrency', 'Linux Kernel Tuning', 'C++20 / Rust'],
          metrics: [
            'Sustained throughput (orders/sec) & p99.9 latency (μs)',
            'L3 cache miss rate per order execution',
            'Bit-exact deterministic state recovery from WAL',
          ],
          techStack: ['C++20', 'DPDK', 'Linux perf / eBPF', 'Rust'],
          problemStatement:
            'Dynamic heap allocations, mutex contention, and TLB shootdowns trigger unpredictable tail spikes under bursty order cancellations.',
        },
      },
    ],
  },
  {
    id: 'wasm-runtimes',
    label: 'WebAssembly & Sandboxed Runtimes',
    category: 'mainstream',
    summary:
      'WASI Component Model isolation, ahead-of-time Cranelift JIT tiers, and zero-copy host-guest memory interfaces.',
    leaves: [
      {
        id: 'wasm-component-zero-copy',
        label: 'Zero-Copy WASI Component IPC Engine',
        summary:
          'Shared-page canonical-ABI optimizer bypassing serialize/copy penalties when chaining multi-language Wasm microservices.',
        hardwareRequirements: 'Standard Multi-Core Workstation + Wasmtime',
        targetVenue: 'PLDI / EuroSys',
        blueprint: {
          title: 'Capability-Guarded Zero-Copy Buffer Passing Across WASI Component Boundaries',
          difficulty: 'High',
          prerequisites: ['Compilers & ABIs', 'Virtual Memory', 'Rust'],
          metrics: [
            'Cross-component throughput vs. JSON/Protobuf canonical copy',
            'Cold-start instantiation time (< 80μs)',
            'Memory-safety isolation verified via Miri/fuzzing',
          ],
          techStack: ['Rust', 'Wasmtime', 'WIT / Component Model', 'Cranelift'],
          problemStatement:
            'The Wasm Component Model’s linear-memory isolation forces expensive deep copies on every structured payload crossing plugin boundaries.',
        },
      },
      {
        id: 'wasm-spectre-bounds-elision',
        label: 'Speculative Bounds-Check Elision Pass',
        summary:
          'Guard-page + static range analysis eliminating Spectre-v1 fence overhead on 64-bit Memory64 Wasm runtimes.',
        hardwareRequirements: 'Linux Workstation + LLVM / Cranelift Benchmark Suite',
        targetVenue: 'CGO / OOPSLA',
        blueprint: {
          title: 'Static Symbolic Range Analysis for Safe Spectre-Resilient Wasm Memory64',
          difficulty: 'High',
          prerequisites: ['Compiler Dataflow Analysis', 'CPU Speculation', 'C++ / Rust'],
          metrics: [
            'Dynamic bounds-check instructions eliminated (%)',
            'SPEC / PolyBench runtime speedup over fenced baseline',
            'Proof of zero out-of-bounds transient gadget leakage',
          ],
          techStack: ['Rust', 'Cranelift', 'LLVM', 'Z3'],
          problemStatement:
            'Enabling 64-bit Wasm breaks 4GB virtual-address guard-page tricks, forcing runtime masking and LFENCE barriers that slow hot loops by 25%.',
        },
      },
    ],
  },
  {
    id: 'serverless-microvms',
    label: 'Serverless & MicroVM Infrastructure',
    category: 'mainstream',
    summary:
      'Millisecond Firecracker snapshot cloning, memory deduplication across tenants, and locality-aware function scheduling.',
    leaves: [
      {
        id: 'cow-microvm-snapshot-loader',
        label: 'Demand-Paged CoW MicroVM Snapshotter',
        summary:
          'Lazy userfaultfd + KSM memory-page prefetcher booting GPU/Python serverless workers in < 15ms without page-fault storms.',
        hardwareRequirements: 'Linux KVM Workstation + Firecracker',
        targetVenue: 'ATC / SoCC',
        blueprint: {
          title: 'Trace-Guided Predictive Working-Set Prefetching for Sub-15ms MicroVM Snapshot Restores',
          difficulty: 'High',
          prerequisites: ['Linux KVM', 'Virtual Memory', 'Systems Profiling'],
          metrics: [
            'Cold-start time-to-first-byte (ms)',
            'Minor/major page-fault stalls during first 100ms',
            'Host DRAM density gain via read-only page sharing',
          ],
          techStack: ['Rust', 'Firecracker', 'userfaultfd', 'eBPF'],
          problemStatement:
            'Demand-paged microVM snapshots eliminate boot time but suffer severe first-request slowdowns from thousands of synchronous page faults.',
        },
      },
      {
        id: 'dag-locality-faas-scheduler',
        label: 'Data-Locality Serverless DAG Scheduler',
        summary:
          'Ephemereal shared-memory + consistent-hash placement co-locating stateful FaaS pipelines to eliminate S3 shuffle.',
        hardwareRequirements: 'Multi-Node Container / Kind Cluster',
        targetVenue: 'SoCC / NSDI',
        blueprint: {
          title: 'Co-Located Shared-Memory Object Passing for Stateful Serverless DAG Workflows',
          difficulty: 'Moderate',
          prerequisites: ['Distributed Scheduling', 'RDMA / Shared Mem', 'Go / Rust'],
          metrics: [
            'End-to-end DAG latency vs. S3/Redis intermediate store',
            'Cluster tail-latency fairness under load spikes',
            'Network egress bytes avoided (%)',
          ],
          techStack: ['Go', 'Rust', 'Kubernetes / containerd', 'Arrow Flight'],
          problemStatement:
            'Stateless FaaS workflows serialize gigabytes of intermediate tensors through remote object storage between consecutive pipeline stages.',
        },
      },
    ],
  },
  {
    id: 'rag-vector-search',
    label: 'Retrieval-Augmented Generation & Vector Search',
    category: 'mainstream',
    summary:
      'Filtered hybrid BM25 + HNSW/DiskANN indexing, late-interaction ColBERT compression, and citation faithfulness.',
    leaves: [
      {
        id: 'filtered-graph-ann-index',
        label: 'Predicate-Aware Hybrid Graph ANN Index',
        summary:
          'Predicate-routed HNSW/Vamana traversal preventing recall collapse on selective metadata-filtered vector queries.',
        hardwareRequirements: 'Linux Workstation + SIFT/YFCC100M Filtered Benchmarks',
        targetVenue: 'SIGMOD / VLDB',
        blueprint: {
          title: 'Selectivity-Adaptive Graph Traversal for High-Recall Metadata-Filtered Vector Search',
          difficulty: 'High',
          prerequisites: ['Nearest Neighbor Search', 'Query Optimization', 'Rust / C++'],
          metrics: [
            'Recall@10 at 1% metadata selectivity (>= 95%)',
            'QPS throughput vs. pre-filter / post-filter baselines',
            'Index build memory overhead',
          ],
          techStack: ['Rust', 'SIMD AVX2', 'C++', 'Python'],
          problemStatement:
            'Post-filtering HNSW graphs collapses recall when <5% of vectors match a SQL WHERE clause, while brute-force pre-filtering ruins latency.',
        },
      },
      {
        id: 'late-interaction-quantizer',
        label: 'Sub-Byte Residual Late-Interaction Index',
        summary:
          'Residual product-quantized ColBERT multi-vector retrieval shrinking token-level index RAM by 16x with zero nDCG loss.',
        hardwareRequirements: 'Single GPU / 32GB Host + BEIR Benchmark Suite',
        targetVenue: 'SIGIR / ACL',
        blueprint: {
          title: '2-Bit Residual Product Quantization for High-Throughput Multi-Vector Late Interaction',
          difficulty: 'High',
          prerequisites: ['Information Retrieval', 'Vector Quantization', 'CUDA / Rust'],
          metrics: [
            'nDCG@10 across BEIR datasets vs. FP16 ColBERTv2',
            'Bytes per document token stored',
            'P95 MaxSim query latency (ms)',
          ],
          techStack: ['Python', 'PyTorch', 'C++ / Rust SIMD', 'FAISS'],
          problemStatement:
            'Multi-vector token embeddings outperform bi-encoders on fine-grained technical queries but demand 10-30x more memory than single-vector indexes.',
        },
      },
    ],
  },
  {
    id: 'multimodal-foundation-systems',
    label: 'Multimodal Foundation Model Systems',
    category: 'mainstream',
    summary:
      'Dynamic-resolution ViT token packing, audio-video streaming encoders, and unified multimodal KV-cache eviction.',
    leaves: [
      {
        id: 'adaptive-video-token-pruner',
        label: 'Motion-Guided Video Token Compression',
        summary:
          'Temporal difference + cross-attention saliency pruning shrinking 1-hour video VLM context by 8x in prefill.',
        hardwareRequirements: '24GB GPU + Video-MME / LongVideoBench',
        targetVenue: 'CVPR / NeurIPS',
        blueprint: {
          title: 'Temporally-Gated Visual Token Merging for Long-Horizon Streaming Video VLMs',
          difficulty: 'High',
          prerequisites: ['Vision Transformers', 'Video Compression', 'PyTorch'],
          metrics: [
            'Prefill FLOPs & peak KV-cache GB reduction',
            'Accuracy retention on LongVideoBench & EgoSchema',
            'Streaming frame ingestion throughput (FPS)',
          ],
          techStack: ['PyTorch', 'Triton', 'Decord / FFmpeg', 'vLLM'],
          problemStatement:
            'Encoding raw video at 2 FPS generates 150k+ redundant visual tokens per 10 minutes, exhausting KV memory on redundant static frames.',
        },
      },
      {
        id: 'duplex-speech-vlm-pipeline',
        label: 'Full-Duplex Streaming Speech-Vision Runtime',
        summary:
          'Barge-in-aware acoustic turn detection + interleaved audio-token decoder achieving sub-250ms conversational latency.',
        hardwareRequirements: 'Consumer GPU + WebRTC Audio Test Harness',
        targetVenue: 'Interspeech / ICASSP',
        blueprint: {
          title: 'Interruptible Interleaved Audio-Text Decoding for Sub-250ms Full-Duplex Multimodal Agents',
          difficulty: 'High',
          prerequisites: ['Speech Codecs', 'Streaming Attention', 'WebRTC'],
          metrics: [
            'End-to-end barge-in response latency (ms)',
            'Turn-taking F1 under overlapping crosstalk',
            'Audio codec MOS perceptual quality score',
          ],
          techStack: ['PyTorch', 'Rust', 'WebRTC', 'Mimi / EnCodec'],
          problemStatement:
            'Sequential ASR -> LLM -> TTS pipelines accumulate 900ms+ round-trip delay and cannot gracefully handle mid-sentence user interruptions.',
        },
      },
    ],
  },
  {
    id: 'program-synthesis',
    label: 'Program Synthesis & Neurosymbolic Reasoning',
    category: 'frontier',
    summary:
      'E-graph equality saturation, grammar-constrained LLM decoding, and CEGIS inductive synthesis loops.',
    leaves: [
      {
        id: 'egg-neurosymbolic-optimizer',
        label: 'LLM-Guided E-Graph Equality Saturation',
        summary:
          'Neural cost-model + e-graph rewrite scheduler discovering algebraic optimizations beyond fixed compiler heuristics.',
        hardwareRequirements: 'Standard Workstation + egglog / Z3',
        targetVenue: 'POPL / OOPSLA',
        blueprint: {
          title: 'Neural Rewrite Guidance for Scalable E-Graph Equality Saturation in Tensor Algebra',
          difficulty: 'Research-Grade',
          prerequisites: ['Term Rewriting', 'E-Graphs', 'Rust'],
          metrics: [
            'E-node explosion reduction vs. exhaustive saturation (%)',
            'Extracted program latency speedup on DSP/tensor kernels',
            'Equivalence verification coverage via SMT',
          ],
          techStack: ['Rust', 'egg / egglog', 'Z3', 'Python'],
          problemStatement:
            'Associative-commutative rewrite rules blow up e-graphs exponentially before reaching deeper algebraic simplifications.',
        },
      },
      {
        id: 'grammar-constrained-verifier',
        label: 'Type-Directed Constrained LLM Codegen',
        summary:
          'Incremental type-state automaton masking invalid tokens during autoregressive decoding for statically typed DSLs.',
        hardwareRequirements: 'Single GPU / API + Rust/Lean/SQL Typechecker',
        targetVenue: 'ICLR / PLDI',
        blueprint: {
          title: 'Incremental Bidirectional Type-State Masking for Zero-Syntax-Error Program Synthesis',
          difficulty: 'High',
          prerequisites: ['Type Theory', 'Automata & Parsing', 'TypeScript / Rust'],
          metrics: [
            'First-attempt compile & typecheck pass rate (%)',
            'Per-token logit masking overhead (ms)',
            'Functional correctness pass@1 on typed DSL tasks',
          ],
          techStack: ['Rust', 'Tree-sitter', 'PyTorch / llama.cpp', 'Python'],
          problemStatement:
            'LLMs emit syntactically valid code that fails subtle type-class or ownership constraints, wasting multi-turn repair retries.',
        },
      },
    ],
  },
  {
    id: 'formal-hardware-verification',
    label: 'Formal Hardware & RTL Verification',
    category: 'hardware-codesign',
    summary:
      'Bounded/unbounded model checking for SystemVerilog, RISC-V ISA formal equivalence, and microarchitectural Speculation proofs.',
    leaves: [
      {
        id: 'riscv-ooo-uarch-verifier',
        label: 'Out-of-Order RISC-V Leakage Verifier',
        summary:
          'Contract-based relational property checker verifying speculative execution hardware against constant-time leakage contracts.',
        hardwareRequirements: 'Workstation + SymbiYosys / Yosys / Z3',
        targetVenue: 'CAV / MICRO',
        blueprint: {
          title: 'Modular Relational Model Checking for Speculative Side-Channel Contracts on RISC-V Cores',
          difficulty: 'Research-Grade',
          prerequisites: ['Digital Microarchitecture', 'Model Checking (IC3/PDR)', 'SystemVerilog'],
          metrics: [
            'Proof runtime on open-source Ibex / CVA6 pipelines',
            'Known transient-execution gadget detection recall (100%)',
            'False-alarm counterexample rate',
          ],
          techStack: ['SystemVerilog', 'Yosys', 'SymbiYosys', 'Z3 / Boolector'],
          problemStatement:
            'Hardware speculation bugs like Meltdown/Spectre pass standard functional RTL simulations because architectural states remain valid.',
        },
      },
      {
        id: 'hls-rtl-equivalence',
        label: 'HLS-to-RTL Translation Validation Engine',
        summary:
          'Symbolic execution + SMT equivalence checker proving pipelined Verilog matches untimed C++ HLS reference semantics.',
        hardwareRequirements: 'Linux Workstation + CIRCT / Calyx + Z3',
        targetVenue: 'DAC / FMCAD',
        blueprint: {
          title: 'Schedule-Aware Symbolic Equivalence Checking Between C++ HLS and Pipelined RTL',
          difficulty: 'High',
          prerequisites: ['High-Level Synthesis', 'SMT Solvers', 'LLVM IR'],
          metrics: [
            'Cycle-accurate equivalence proof coverage across loop-pipelined kernels',
            'SMT solver timeout rate on 64-bit datapaths',
            'Counterexample trace generation clarity',
          ],
          techStack: ['C++', 'CIRCT / MLIR', 'Z3', 'Verilator'],
          problemStatement:
            'Aggressive loop-pipelining pragmas in High-Level Synthesis silently introduce loop-carried memory aliasing bugs undetectable in C simulation.',
        },
      },
    ],
  },
  {
    id: 'geometric-deep-learning',
    label: 'Graph Neural Networks & Geometric Deep Learning',
    category: 'frontier',
    summary:
      'Gauge/SE(3) equivariant message passing, scalable multi-GPU graph sampling, and topological sheaf networks.',
    leaves: [
      {
        id: 'sheaf-heterophily-gnn',
        label: 'Cellular Sheaf Heterophilic GNN',
        summary:
          'Learnable restriction maps on graph edges overcoming oversmoothing in heterophilic fraud, chip-netlist, and social graphs.',
        hardwareRequirements: 'Single GPU + PyG / OGB Benchmarks',
        targetVenue: 'ICLR / NeurIPS',
        blueprint: {
          title: 'Sparse Linearized Sheaf Diffusion for Deep Heterophilic Netlist & Transaction Graphs',
          difficulty: 'Research-Grade',
          prerequisites: ['Graph Theory', 'Linear Algebra', 'PyTorch Geometric'],
          metrics: [
            'Test accuracy across 16-layer deep heterophilic benchmarks',
            'Dirichlet energy preservation vs. standard GCN/GAT',
            'Epoch memory & wall-clock speed vs. dense sheaf baselines',
          ],
          techStack: ['PyTorch', 'PyTorch Geometric', 'Triton', 'OGB'],
          problemStatement:
            'Standard message-passing GNNs collapse node embeddings to indistinguishable averages after 4+ layers on heterophilic graphs.',
        },
      },
      {
        id: 'nvlink-gnn-minibatch-cache',
        label: 'Topology-Aware Billion-Edge GNN Sampler',
        summary:
          'Degree-skewed hot-node GPU caching + zero-copy UVA sampling cutting PCIe stalls during billion-edge GNN training.',
        hardwareRequirements: 'Workstation with 64GB RAM + GPU + DGL / PyG',
        targetVenue: 'VLDB / MLSys',
        blueprint: {
          title: 'Community-Partitioned UVA Cache Placement for Skewed Power-Law Graph Training',
          difficulty: 'High',
          prerequisites: ['Graph Partitioning', 'CUDA Unified Memory', 'Distributed Training'],
          metrics: [
            'Feature-fetch PCIe bytes reduced (%)',
            'Samples-per-second throughput on OGB-Papers100M',
            'Cache hit ratio across power-law hub nodes',
          ],
          techStack: ['CUDA C++', 'PyTorch', 'DGL / GraphBolt', 'METIS'],
          problemStatement:
            'Power-law graph training spends over 70% of epoch time fetching neighbor node features over slow PCIe buses rather than running GPU compute.',
        },
      },
    ],
  },
  {
    id: 'rl-world-models',
    label: 'Reinforcement Learning & World Models',
    category: 'frontier',
    summary:
      'Latent dynamics world models, sample-efficient offline-to-online RL, and verifiable reasoning RLVR pipelines.',
    leaves: [
      {
        id: 'calibrated-dreamer-world-model',
        label: 'Uncertainty-Calibrated Latent World Model',
        summary:
          'Ensemble-epistemic latent rollout truncation stopping imagination compounding errors in continuous control.',
        hardwareRequirements: 'Single 24GB GPU + DMC / Craftax / Atari',
        targetVenue: 'ICML / NeurIPS',
        blueprint: {
          title: 'Epistemic Horizon Truncation for Sample-Efficient Latent World Model Rollouts',
          difficulty: 'High',
          prerequisites: ['Reinforcement Learning', 'Variational Inference', 'JAX'],
          metrics: [
            'IQM score at 100k environment steps vs. DreamerV3',
            'Multi-step imagined trajectory divergence error',
            'Training steps per second on JAX JIT',
          ],
          techStack: ['JAX', 'Flax / Equinox', 'Gymnasium', 'Weights & Biases'],
          problemStatement:
            'Long-horizon policy optimization inside imperfect learned world models exploits model hallucination regions, collapsing real-world returns.',
        },
      },
      {
        id: 'verifiable-reward-rl-scheduler',
        label: 'Async Verifier-Pool RLVR Trainer',
        summary:
          'Sandboxed code/math verifier farm decoupled from actor rollout workers to eliminate long-tail grading stalls in reasoning RL.',
        hardwareRequirements: 'Multi-GPU / CPU Sandbox Cluster + vLLM',
        targetVenue: 'ICLR / MLSys',
        blueprint: {
          title: 'Asynchronous Sandboxed Verifier Orchestration for High-Throughput Reasoning RL',
          difficulty: 'High',
          prerequisites: ['Policy Gradient (GRPO/PPO)', 'Distributed Workers', 'Sandboxing'],
          metrics: [
            'Rollout-to-gradient GPU idle bubble (%)',
            'End-to-end steps/hour across variable-length CoT samples',
            'Zero sandbox escape / resource exhaustion incidents',
          ],
          techStack: ['PyTorch', 'Ray', 'vLLM', 'Firecracker / nsjail'],
          problemStatement:
            'Synchronous unit-test or formal-proof verification creates massive straggler bubbles when rare reasoning traces span 16k tokens.',
        },
      },
    ],
  },
  {
    id: 'causal-scientific-ml',
    label: 'Causal Inference & Scientific ML',
    category: 'frontier',
    summary:
      'Physics-informed neural operators, interventional causal discovery, and conservation-law-preserving PDE surrogates.',
    leaves: [
      {
        id: 'conservation-fno-surrogate',
        label: 'Conservation-Exact Neural PDE Operator',
        summary:
          'Divergence-free spectral Fourier Neural Operator enforcing mass and momentum conservation in chaotic fluid rollouts.',
        hardwareRequirements: 'Single GPU + PDEBench Dataset',
        targetVenue: 'NeurIPS / JCP',
        blueprint: {
          title: 'Symplectic & Divergence-Free Neural Operators for Long-Horizon Navier-Stokes Surrogates',
          difficulty: 'Research-Grade',
          prerequisites: ['Partial Differential Equations', 'Fourier Transforms', 'PyTorch'],
          metrics: [
            'Long-horizon rollout L2 drift over 200+ timesteps',
            'Exact mass/divergence residual violation (< 1e-6)',
            'Speedup vs. traditional spectral CFD solver',
          ],
          techStack: ['PyTorch', 'NVIDIA Modulus / NeuralOperator', 'SciPy'],
          problemStatement:
            'Unconstrained neural PDE surrogates accumulate small energy errors at every autoregressive step, exploding exponentially in long rollouts.',
        },
      },
      {
        id: 'amortized-causal-dag',
        label: 'Amortized Interventional Causal Discovery',
        summary:
          'Transformer-based active experiment planner selecting minimal perturbation batches to orient cyclic biological DAGs.',
        hardwareRequirements: '24GB GPU + Gene Regulatory Perturb-seq Benchmarks',
        targetVenue: 'ICML / AISTATS',
        blueprint: {
          title: 'Active Expected-Information-Gain Experiment Design for Perturbation Causal Discovery',
          difficulty: 'High',
          prerequisites: ['Graphical Causal Models', 'Bayesian Experimental Design', 'PyTorch'],
          metrics: [
            'Structural Hamming Distance (SHD) per intervention batch',
            'Orientation F1 on unseen 100-node regulatory graphs',
            'Sample efficiency vs. random / passive PC baselines',
          ],
          techStack: ['PyTorch', 'DoWhy / CausalLearn', 'JAX', 'NetworkX'],
          problemStatement:
            'Observational data alone only recovers Markov equivalence classes, leaving causal direction ambiguous without costly wet-lab perturbations.',
        },
      },
    ],
  },
  {
    id: 'climate-earth-twins',
    label: 'Climate & Earth-System Digital Twins',
    category: 'frontier',
    summary:
      'Spherical harmonic global weather emulators, ensemble downscaling diffusion, and Zarr cloud-native geospatial tiles.',
    leaves: [
      {
        id: 'spherical-weather-emulator',
        label: 'Spherical-Harmonic Extreme Weather Forecaster',
        summary:
          'Mesh-invariant spherical graph/spectral weather model calibrated via CRPS for extreme cyclone and precipitation tails.',
        hardwareRequirements: 'Multi-GPU / Cloud GPU + ERA5 WeatherBench2 Subset',
        targetVenue: 'ICLR / James',
        blueprint: {
          title: 'CRPS-Trained Spherical Spectral Ensemble Emulators for Extreme Precipitation Tails',
          difficulty: 'Research-Grade',
          prerequisites: ['Spherical Harmonics', 'Probabilistic Scoring Rules', 'PyTorch / JAX'],
          metrics: [
            '10-day 500hPa geopotential ACC & ensemble CRPS',
            'Extreme quantile (99.9th) recall vs. deterministic MSE models',
            'Inference time per 15-day global ensemble rollout (sec)',
          ],
          techStack: ['PyTorch', 'torch-harmonics', 'Xarray', 'Zarr'],
          problemStatement:
            'Deterministic MSE-trained AI weather models blur forecast trajectories at day 5+, systematically underpredicting extreme storms and heatwaves.',
        },
      },
      {
        id: 'zarr-geospatial-tile-engine',
        label: 'Cloud-Native Petabyte Zarr Spatial Engine',
        summary:
          'Chunk-aligned async HTTP range-request streaming compiler executing climate anomalies directly over object storage.',
        hardwareRequirements: 'Workstation + MinIO / Local Zarr Store',
        targetVenue: 'SIGSPATIAL / VLDB',
        blueprint: {
          title: 'Predictive Multi-Dimensional Chunk Coalescing for Serverless Earth-Observation Cubes',
          difficulty: 'Moderate',
          prerequisites: ['Array Databases', 'HTTP Range Streams', 'Rust / Python'],
          metrics: [
            'Time-series slice throughput (GB/s)',
            'Object-store GET request count reduction (%)',
            'Memory footprint under 1TB virtual cube scans',
          ],
          techStack: ['Rust', 'Zarr v3 / TensorStore', 'Apache Arrow', 'Python'],
          problemStatement:
            'Naive spatiotemporal queries across multi-terabyte NetCDF/Zarr archives generate millions of tiny HTTP GETs that bottleneck I/O.',
        },
      },
    ],
  },
  {
    id: 'neuromorphic-vision',
    label: 'Event-Based Neuromorphic Vision',
    category: 'hardware-codesign',
    summary:
      'Microsecond dynamic vision sensors (DVS), sparse asynchronous event convolutions, and high-speed drone obstacle avoidance.',
    leaves: [
      {
        id: 'sparse-event-conv-tracker',
        label: 'Sub-Millisecond Event-Camera Object Tracker',
        summary:
          'Asynchronous sparse-submanifold convolution updating only changed pixel neighborhoods from microsecond DVS streams.',
        hardwareRequirements: 'Workstation + Prophesee Gen4 / DSEC Dataset',
        targetVenue: 'CVPR / ICCV',
        blueprint: {
          title: 'Incremental Event-Volume Sparse Convolution for Sub-Millisecond Dynamic Obstacle Avoidance',
          difficulty: 'High',
          prerequisites: ['Sparse Convolutions', 'Event Cameras', 'C++ / CUDA'],
          metrics: [
            'Per-event-packet compute latency (< 0.8ms)',
            'FLOPs saved vs. dense frame-based conversion (> 85%)',
            'High-speed motion-blur tracking mAP on DSEC',
          ],
          techStack: ['PyTorch', 'spconv / MinkowskiEngine', 'C++', 'Prophesee Metavision'],
          problemStatement:
            'Accumulating neuromorphic events into dense 30FPS tensors throws away microsecond temporal resolution and wastes compute on static pixels.',
        },
      },
      {
        id: 'dvs-imu-highspeed-vio',
        label: 'Event-Inertial Odometry in HDR Dark/Flash',
        summary:
          'Tightly coupled IMU + asynchronous event-line tracker maintaining sub-centimeter drone pose through total darkness transitions.',
        hardwareRequirements: 'Workstation + UZH-FPV Event Drone Dataset',
        targetVenue: 'ICRA / TRO',
        blueprint: {
          title: 'Asynchronous Event-Line Feature Tracking Fused with IMU Preintegration for High-Agility Flight',
          difficulty: 'High',
          prerequisites: ['Visual-Inertial SLAM', 'Lie Groups SO(3)', 'C++'],
          metrics: [
            'Absolute Trajectory Error (ATE) during 1000°/s flips',
            'Pose update rate (> 200Hz)',
            'Failure resilience across 120dB HDR tunnel transitions',
          ],
          techStack: ['C++17', 'Eigen', 'GTSAM / Ceres', 'ROS 2'],
          problemStatement:
            'Standard global-shutter cameras suffer fatal motion blur and auto-exposure blackout during agile indoor-to-outdoor transitions.',
        },
      },
    ],
  },
  {
    id: 'cryogenic-superconducting',
    label: 'Cryogenic & Superconducting Computing',
    category: 'hardware-codesign',
    summary:
      '4-Kelvin SFQ/RSFQ superconducting logic synthesis, cryo-CMOS qubit control DACs, and path-balancing clocking.',
    leaves: [
      {
        id: 'sfq-path-balancing-synth',
        label: 'AQFP/SFQ Path-Balanced Logic Synthesizer',
        summary:
          'Splitter- and DFF-minimizing Majority/Inverter Graph synthesis eliminating clock-skew pipeline imbalances at 50GHz.',
        hardwareRequirements: 'Linux Workstation + Mockturtle / EPFL Benchmarks',
        targetVenue: 'DAC / ICCAD',
        blueprint: {
          title: 'Joint Majority-Depth & Path-Balancing DFF Minimization for Superconducting RSFQ Circuits',
          difficulty: 'Research-Grade',
          prerequisites: ['Boolean Logic Synthesis', 'Superconducting SFQ Basics', 'C++'],
          metrics: [
            'Total Josephson Junction (JJ) count reduction (%)',
            'Path-balancing DFF buffer overhead reduction',
            'Target clock frequency headroom (GHz)',
          ],
          techStack: ['C++20', 'Mockturtle / EPFL Logic', 'Python'],
          problemStatement:
            'In superconducting SFQ logic, every gate stage is clocked, forcing massive arrays of dummy DFF buffers to equalize reconvergent path lengths.',
        },
      },
      {
        id: 'cryo-cmos-thermal-scheduler',
        label: '4K Cryo-CMOS Qubit-Control Power Manager',
        summary:
          'Pulse-multiplexed digital-to-analog schedule keeping 4-Kelvin qubit multiplexing electronics under strict 10mW cooling budgets.',
        hardwareRequirements: 'Python / SystemC Thermal-Power Sim',
        targetVenue: 'ISCA / IEEE JSSC',
        blueprint: {
          title: 'Time-Multiplexed Pulse Compression for Sub-10mW 4-Kelvin Cryo-CMOS Qubit Controllers',
          difficulty: 'High',
          prerequisites: ['Cryogenic Power Envelopes', 'Digital Control', 'SystemC / Python'],
          metrics: [
            'Static + dynamic cryo heat load per controlled physical qubit (μW)',
            'Single-qubit gate fidelity under quantized pulse compression',
            'Coax cable wire-count reduction factor',
          ],
          techStack: ['Python', 'Qutip', 'SystemC', 'C++'],
          problemStatement:
            'Running thousands of coaxial control cables from room temperature into a dilution refrigerator violates thermal and physical wiring limits.',
        },
      },
    ],
  },
  {
    id: 'spintronics-memory',
    label: 'Spintronics & Magnetic Memory',
    category: 'hardware-codesign',
    summary:
      'STT-MRAM and SOT-MRAM hybrid LLCs, stochastic p-bit Ising annealing, and asymmetric write-error-rate ECC.',
    leaves: [
      {
        id: 'sot-mram-hybrid-llc',
        label: 'SOT-MRAM Non-Volatile Last-Level Cache',
        summary:
          'Write-intensity-aware SRAM + SOT-MRAM hybrid LLC migration controller cutting standby leakage by 75% without wear-out.',
        hardwareRequirements: 'gem5 + NVSim Architecture Simulator',
        targetVenue: 'HPCA / MICRO',
        blueprint: {
          title: 'Dead-Block & Write-Skew Aware Placement in Hybrid SRAM / SOT-MRAM Last-Level Caches',
          difficulty: 'High',
          prerequisites: ['Cache Coherence', 'Memory Physics', 'C++ / gem5'],
          metrics: [
            'LLC static + dynamic energy reduction vs. pure SRAM',
            'SPEC CPU IPC degradation (< 1.5%)',
            'Peak per-bank write-endurance balancing ratio',
          ],
          techStack: ['C++', 'gem5', 'NVSim', 'Python'],
          problemStatement:
            'Pure SRAM last-level caches consume huge leakage power in dense server sockets, while raw STT/SOT-MRAM suffers high write energy and latency.',
        },
      },
      {
        id: 'probabilistic-pbit-annealer',
        label: 'Stochastic Magnetic Tunnel Junction Ising Solver',
        summary:
          'Asynchronous FPGA-emulated p-bit probabilistic computer solving dense Max-Cut and SAT instances via thermal noise.',
        hardwareRequirements: 'FPGA Dev Board / Verilator + Verilog/Python',
        targetVenue: 'Nature Electronics Track / FPGA',
        blueprint: {
          title: 'Graph-Color-Scheduled Asynchronous p-Bit Networks for Combinatorial Optimization',
          difficulty: 'Research-Grade',
          prerequisites: ['Ising Models', 'Markov Chain Monte Carlo', 'SystemVerilog'],
          metrics: [
            'Time-to-solution (TTS) on G-Set Max-Cut benchmarks',
            'Flips per nanosecond achieved on parallel schedule',
            'Solution gap vs. simulated annealing baseline',
          ],
          techStack: ['SystemVerilog', 'Verilator', 'Python', 'CUDA'],
          problemStatement:
            'Updating coupled stochastic p-bits simultaneously violates detailed balance and prevents Ising network convergence unless graph-colored cleanly.',
        },
      },
    ],
  },
  {
    id: 'chiplet-ucie',
    label: 'Chiplet Architectures & UCIe Packaging',
    category: 'hardware-codesign',
    summary:
      '2.5D interposer thermal-aware floorplanning, UCIe die-to-die deadlocking prevention, and heterogeneous AI/CPU chiplets.',
    leaves: [
      {
        id: 'thermal-chiplet-floorplanner',
        label: 'Thermal-Aware 2.5D Chiplet Co-Placement',
        summary:
          'Simulated-annealing + surrogate thermal solver minimizing UCIe wirelength while avoiding interposer hotspot stacking.',
        hardwareRequirements: 'Workstation + HotSpot / Rapid Silicon Sim',
        targetVenue: 'DAC / ISPD',
        blueprint: {
          title: 'Multi-Objective Thermal-Warpage & UCIe Bandwidth Optimization for 2.5D Chiplet Packages',
          difficulty: 'High',
          prerequisites: ['VLSI Physical Design', 'Finite-Difference Thermal', 'C++ / Python'],
          metrics: [
            'Peak junction temperature reduction (°C)',
            'Total interposer die-to-die wirelength & latency',
            'UCIe bump-escape routing congestion = 0',
          ],
          techStack: ['C++', 'Python', 'HotSpot Thermal Sim', 'ILP / SA'],
          problemStatement:
            'Packing high-TDP compute chiplets too tightly on silicon interposers causes thermal throttling that negates packaging bandwidth gains.',
        },
      },
      {
        id: 'ucie-multi-protocol-noc',
        label: 'Deadlock-Free Heterogeneous Chiplet NoC',
        summary:
          'Virtual-channel topology-agnostic routing across arbitrary multi-vendor chiplet meshes connected via UCIe.',
        hardwareRequirements: 'Workstation + BookSim2 / Garnet Network Sim',
        targetVenue: 'NOCS / ISCA',
        blueprint: {
          title: 'Turn-Model Synthesis for Composable Multi-Vendor UCIe Chiplet Interconnect Fabrics',
          difficulty: 'High',
          prerequisites: ['Networks-on-Chip', 'Graph Theory', 'C++'],
          metrics: [
            'Zero deadlock proven across arbitrary plug-in topologies',
            'Saturation injection bandwidth vs. XY routing',
            'Virtual channel buffer area overhead (%)',
          ],
          techStack: ['C++17', 'BookSim2 / gem5 Garnet', 'Python', 'Z3'],
          problemStatement:
            'Composing third-party chiplets creates irregular inter-die topologies where classic dimension-order routing deadlocks immediately.',
        },
      },
    ],
  },
  {
    id: 'computational-storage',
    label: 'Computational Storage & Near-Data Processing',
    category: 'hardware-codesign',
    summary:
      'NVMe CSD eBPF offload engines, ZNS zone-aware compaction, and SSD-resident bitmap/columnar filter pushdown.',
    leaves: [
      {
        id: 'ebpf-csd-filter-pushdown',
        label: 'eBPF Computational-SSD Filter Offloader',
        summary:
          'Verifier-checked eBPF predicate pushdown filtering Parquet/Arrow blocks inside an emulated NVMe controller.',
        hardwareRequirements: 'Linux QEMU FEMU / NVMeVirt Workstation',
        targetVenue: 'FAST / ATC',
        blueprint: {
          title: 'Sandboxed eBPF Columnar Predicate Pushdown on Emulated NVMe Computational Storage',
          difficulty: 'Research-Grade',
          prerequisites: ['NVMe Protocol', 'eBPF Bytecode', 'Columnar Storage'],
          metrics: [
            'PCIe host-link data transfer reduction (%)',
            'End-to-end TPC-H scan query speedup',
            'Controller ARM/RISC-V core utilization ceiling',
          ],
          techStack: ['C', 'Rust', 'FEMU / QEMU', 'Apache Arrow'],
          problemStatement:
            'Moving terabytes of raw Parquet columns from NVMe SSDs into host DRAM only to discard 95% in a WHERE filter saturates PCIe lanes.',
        },
      },
      {
        id: 'zns-zero-gc-lsm',
        label: 'Zero-GC ZNS-Native LSM Storage Engine',
        summary:
          'Zone-append-aligned RocksDB compaction scheduler eliminating SSD internal garbage collection write amplification.',
        hardwareRequirements: 'Linux Kernel + QEMU ZNS NVMe Namespace',
        targetVenue: 'FAST / VLDB',
        blueprint: {
          title: 'Lifetime-Segmented Zone Placement Eliminating SSD Device-Side GC in LSM-Trees',
          difficulty: 'High',
          prerequisites: ['LSM-Trees', 'Flash Translation Layer', 'C++'],
          metrics: [
            'Write Amplification Factor (WAF -> ~1.05)',
            'P99.9 write tail latency during concurrent compactions',
            'Sustained SSD throughput stability over 10x drive fills',
          ],
          techStack: ['C++20', 'libzbd / RocksDB', 'Linux io_uring', 'QEMU ZNS'],
          problemStatement:
            'Conventional SSDs mix hot WAL bytes and cold SSTables inside the same flash erase blocks, causing severe write amplification and p99 stalls.',
        },
      },
    ],
  },
  {
    id: 'observability-profiling',
    label: 'Observability & eBPF Continuous Profiling',
    category: 'mainstream',
    summary:
      'Zero-instrumentation DWARF stack unwinding in eBPF, distributed tail-based trace sampling, and heap-leak root-causing.',
    leaves: [
      {
        id: 'ebpf-dwarf-unwinder',
        label: 'Frame-Pointerless eBPF DWARF Unwinder',
        summary:
          'Compact eh_frame binary-search table walker in eBPF profiling stripped Rust/C++ binaries at < 1% CPU overhead.',
        hardwareRequirements: 'Linux 6.6+ Workstation + perf / bpftrace',
        targetVenue: 'SOSP / LISA',
        blueprint: {
          title: 'Bounded-Verifier DWARF eh_frame Stack Unwinding at 99Hz Across Stripped Native Services',
          difficulty: 'High',
          prerequisites: ['ELF / DWARF Format', 'eBPF Verifier', 'C / Rust'],
          metrics: [
            'Stack completeness rate on -fomit-frame-pointer binaries (> 98%)',
            'System-wide CPU profiling overhead (< 0.8%)',
            'Kernel verifier instruction count per tail-call',
          ],
          techStack: ['Rust', 'Aya / libbpf', 'C', 'gimli ELF'],
          problemStatement:
            'Production binaries compiled without frame pointers break fast kernel stack sampling, blinding continuous profilers inside optimized loops.',
        },
      },
      {
        id: 'streaming-tail-trace-sampler',
        label: 'Anomaly-Driven Tail Trace Sketch Sampler',
        summary:
          'Bounded-RAM streaming LSH + latency-quantile sketch keeping 100% of anomalous microservice traces at fixed 1% storage.',
        hardwareRequirements: 'Docker Compose Multi-Service Load Test Rig',
        targetVenue: 'SoCC / NSDI',
        blueprint: {
          title: 'Unsupervised Structural-Anomaly Tail Sampling for High-Cardinality OpenTelemetry Traces',
          difficulty: 'Moderate',
          prerequisites: ['Streaming Sketches', 'OpenTelemetry', 'Go / Rust'],
          metrics: [
            'Recall of rare error & structural-regression traces (> 96%)',
            'Collector RAM ceiling under 100k spans/sec',
            'Sampling decision latency per completed trace',
          ],
          techStack: ['Go / Rust', 'OpenTelemetry', 'DDSketch', 'ClickHouse'],
          problemStatement:
            'Head-based random trace sampling drops 99% of rare cascading latency anomalies, while naive tail sampling runs out of collector RAM.',
        },
      },
    ],
  },
  {
    id: 'consensus-zk-rollups',
    label: 'Consensus Protocols & Zero-Knowledge Rollups',
    category: 'frontier',
    summary:
      'DAG-BFT asynchronous consensus, recursive STARK/SNARK proof aggregation, and censorship-resistant state channels.',
    leaves: [
      {
        id: 'gpu-folded-zkvm-prover',
        label: 'IVC-Folded Recursive zkVM Batch Prover',
        summary:
          'HyperNova/Protostar folding pipeline shrinking client memory footprints for verifiable off-chain state transitions.',
        hardwareRequirements: 'Multi-Core CPU / Consumer GPU + Rust Toolchain',
        targetVenue: 'IEEE S&P / CCS',
        blueprint: {
          title: 'Memory-Bounded Folding-Based Incremental Verifiable Computation for State Rollups',
          difficulty: 'Research-Grade',
          prerequisites: ['Elliptic Curves & Polynomials', 'R1CS / Plonkish', 'Rust'],
          metrics: [
            'Peak prover RAM at 1M RISC-V cycles (GB)',
            'Recursive verifier proof size & verification ms',
            'Constraints proven per second',
          ],
          techStack: ['Rust', 'arkworks / Halo2', 'CUDA', 'Sonobe'],
          problemStatement:
            'Monolithic zkSNARK circuits require tens of gigabytes of RAM for FFTs, pricing consumer devices out of trustless client-side proving.',
        },
      },
      {
        id: 'dag-bft-leaderless',
        label: 'Leaderless DAG-BFT Deterministic Simulator',
        summary:
          'Mysticeti-style uncertified DAG consensus benchmarked under deterministic Byzantine equivocation and WAN packet loss.',
        hardwareRequirements: 'Workstation + Tokio Deterministic Network Sim',
        targetVenue: 'PODC / SOSP',
        blueprint: {
          title: 'Latency-Optimal Uncertified DAG-BFT Consensus Under Geo-Distributed Byzantine Faults',
          difficulty: 'High',
          prerequisites: ['Byzantine Fault Tolerance', 'Async Rust', 'Distributed Systems'],
          metrics: [
            'Commit finality in network RTTs (3 RTTs achieved)',
            'Sustained TPS under 33% silent/equivocating validators',
            'Zero safety violations across 10k seeded fault runs',
          ],
          techStack: ['Rust', 'Tokio / Turmoil', 'Ed25519-dalek', 'RocksDB'],
          problemStatement:
            'Leader-based BFT protocols stall completely whenever a single proposer is slow or under DoS, whereas certified DAGs add extra RTTs.',
        },
      },
    ],
  },
  {
    id: 'supply-chain-security',
    label: 'Software Supply-Chain & Memory Safety',
    category: 'mainstream',
    summary:
      'Reproducible bit-for-bit builds, capability-sandboxed transitive dependencies, and C-to-Rust incremental migration.',
    leaves: [
      {
        id: 'wasm-npm-dep-sandbox',
        label: 'Per-Package Capability Sandbox for JS/Python',
        summary:
          'Static AST + runtime Wasm/seccomp manifest restricting third-party dependencies from unauthorized fs/network syscalls.',
        hardwareRequirements: 'Linux Workstation + Node/Python Test Registry',
        targetVenue: 'USENIX Security / ICSE',
        blueprint: {
          title: 'Least-Privilege Syscall & Capability Isolation for Transitive Package Ecosystems',
          difficulty: 'Moderate',
          prerequisites: ['OS Capabilities', 'AST Static Analysis', 'TypeScript / Rust'],
          metrics: [
            'Malicious install-hook / exfiltration block rate (100% on benchmark)',
            'Runtime syscall wrapper overhead (< 4%)',
            'False-positive manifest breaks across top 500 packages',
          ],
          techStack: ['Rust', 'TypeScript', 'Linux Landlock / seccomp', 'Tree-sitter'],
          problemStatement:
            'A single compromised transitive library in npm or PyPI inherits full user filesystem, SSH key, and environment-token privileges.',
        },
      },
      {
        id: 'verified-c-to-rust-lifter',
        label: 'Ownership-Inferring C-to-Safe-Rust Lifter',
        summary:
          'Pointer-provenance static analyzer converting unsafe raw-pointer C parsers into idiomatic borrow-checked safe Rust.',
        hardwareRequirements: 'Workstation + LLVM/Clang AST + Miri',
        targetVenue: 'OOPSLA / PLDI',
        blueprint: {
          title: 'Lifetime & Aliasing Inference for Automated Unsafe-Block Elimination in Translated Rust',
          difficulty: 'High',
          prerequisites: ['Points-To Analysis', 'Rust Borrow Checker', 'Clang LibTooling'],
          metrics: [
            'Percentage of unsafe pointer dereferences eliminated (%)',
            'Semantic equivalence on C test suite & fuzz targets (100%)',
            'Idiomatic slice/Vec reconstruction ratio',
          ],
          techStack: ['Rust', 'C++', 'Clang LibTooling', 'Miri / Kani'],
          problemStatement:
            'Mechanical C-to-Rust translators wrap entire files in unsafe raw pointers, preserving memory bugs rather than unlocking borrow-checker safety.',
        },
      },
    ],
  },
  {
    id: 'theorem-proving',
    label: 'Automated Theorem Proving & Proof Assistants',
    category: 'frontier',
    summary:
      'Lean 4 neural tactic search, tree-of-proofs premise selection, and certified verified algorithm extraction.',
    leaves: [
      {
        id: 'lean4-premise-retrieval',
        label: 'Lean 4 Retrieval-Augmented Tactic Search',
        summary:
          'Proof-state-conditioned dense premise retriever + MCTS closing multi-step Mathlib subgoals inside a Lean 4 kernel.',
        hardwareRequirements: '24GB GPU + Lean 4 / Mathlib4 Toolchain',
        targetVenue: 'ICLR / ITP',
        blueprint: {
          title: 'Goal-State Graph Retrieval & Best-First Proof Search in Lean 4 Mathlib',
          difficulty: 'Research-Grade',
          prerequisites: ['Dependent Type Theory', 'Lean 4', 'Graph/Dense Retrieval'],
          metrics: [
            'MiniF2F & ProofNet pass@32 theorem prove rate',
            'Premise recall@16 from 150k Mathlib lemmas',
            'Kernel verification time per expanded tactic node',
          ],
          techStack: ['Lean 4', 'Python', 'PyTorch', 'Pantograph / LeanDojo'],
          problemStatement:
            'Without accurate premise retrieval over 150k+ evolving theorems, neural provers hallucinate nonexistent lemmas and stall search budgets.',
        },
      },
      {
        id: 'verified-raft-extraction',
        label: 'Mechanically Verified Executable Consensus',
        summary:
          'Inductive invariant proof in Lean 4 / Coq extracting a bug-free executable Raft state machine in Rust/OCaml.',
        hardwareRequirements: 'Workstation + Lean 4 / Verus / Dafny',
        targetVenue: 'POPL / SOSP',
        blueprint: {
          title: 'Machine-Checked Inductive Invariant Proof & Extraction of Fault-Tolerant State Machines',
          difficulty: 'Research-Grade',
          prerequisites: ['Temporal Logic', 'Proof Assistants', 'Distributed Systems'],
          metrics: [
            'Zero admitted lemmas / axioms in safety proof',
            'Extracted binary throughput vs. unverified baseline',
            'Proof-to-code line ratio',
          ],
          techStack: ['Lean 4 / Verus', 'Rust', 'Z3'],
          problemStatement:
            'Paper proofs of consensus protocols routinely miss corner cases around term changes and uncommitted log truncation.',
        },
      },
    ],
  },
  {
    id: 'type-systems-effects',
    label: 'Type Systems & Effect Handlers',
    category: 'mainstream',
    summary:
      'Algebraic effect handlers for deterministic concurrency, session types for protocols, and affine resource tracking.',
    leaves: [
      {
        id: 'zero-cost-algebraic-effects',
        label: 'Evidence-Passing Algebraic Effect Compiler',
        summary:
          'Selective CPS + evidence-passing compilation eliminating heap-allocated coroutine frames for non-resumed effects.',
        hardwareRequirements: 'Workstation + OCaml / Rust / LLVM',
        targetVenue: 'ICFP / POPL',
        blueprint: {
          title: 'Static Tail-Resumptive Specialization for Zero-Allocation Algebraic Effect Handlers',
          difficulty: 'High',
          prerequisites: ['Lambda Calculus', 'Continuation-Passing Style', 'Compiler Design'],
          metrics: [
            'Tail-resumptive effect call overhead vs. direct function call (< 1.08x)',
            'Heap allocation reduction across async I/O microbenchmarks',
            'Type-soundness preservation proof sketch',
          ],
          techStack: ['OCaml / Rust', 'LLVM', 'Koka Reference'],
          problemStatement:
            'Full multi-shot algebraic effects force stack copying or heap frames even when 95% of handlers only perform tail-resumptive logging or state.',
        },
      },
      {
        id: 'multiparty-session-type-rust',
        label: 'Multiparty Session-Typed Wire Protocols',
        summary:
          'Compile-time macro verifier guaranteeing deadlock freedom and exact protocol state compliance in Rust async services.',
        hardwareRequirements: 'Standard Rust Toolchain',
        targetVenue: 'OOPSLA / ECOOP',
        blueprint: {
          title: 'Affine Multiparty Session Types Ensuring Protocol Deadlock Freedom in Async Rust',
          difficulty: 'Moderate',
          prerequisites: ['Linear/Affine Types', 'Rust Proc Macros', 'Async Networking'],
          metrics: [
            'Compile-time rejection of protocol reordering/omission bugs (100%)',
            'Runtime wrapper zero-cost overhead check',
            'Macro compile-time scaling on 12-role choreographies',
          ],
          techStack: ['Rust', 'Tokio', 'syn / quote Proc Macros'],
          problemStatement:
            'Asynchronous microservices silently deadlock or panic when one peer sends messages out of protocol order across error recovery paths.',
        },
      },
    ],
  },
  {
    id: 'differentiable-physics',
    label: 'Differentiable Physics & Inverse Simulation',
    category: 'frontier',
    summary:
      'Adjoint analytical gradients through rigid-body contact and MPM soft bodies for real-time robotics and shape optimization.',
    leaves: [
      {
        id: 'adjoint-contact-mpm-sim',
        label: 'Smooth Adjoint Contact & Cloth Simulator',
        summary:
          'Implicit-differentiation LCP contact solver delivering smooth analytical gradients for dexterous grasping optimization.',
        hardwareRequirements: 'Single GPU + Warp / Taichi / Brax',
        targetVenue: 'SIGGRAPH / ICRA',
        blueprint: {
          title: 'Randomized-Smoothing Implicit Contact Differentiation for Soft-Rigid Manipulation',
          difficulty: 'High',
          prerequisites: ['Lagrangian Mechanics', 'Implicit Differentiation', 'GPU Kernels'],
          metrics: [
            'Gradient variance & policy optimization convergence episodes',
            'Forward + backward step latency at 50k particles (ms)',
            'Physical penetration error tolerance',
          ],
          techStack: ['NVIDIA Warp', 'Taichi', 'JAX', 'PyTorch'],
          problemStatement:
            'Discontinuous Coulomb friction and rigid-body collisions create spiky or zero gradients that trap gradient-based trajectory optimizers.',
        },
      },
      {
        id: 'inverse-acoustic-topology-opt',
        label: 'Differentiable Acoustic Metamaterial Solver',
        summary:
          'Adjoint finite-element Helmholtz solver optimizing 3D-printable acoustic wave-baffle geometries for target frequency damping.',
        hardwareRequirements: 'Workstation + JAX-FEM / FEniCS',
        targetVenue: 'SIGGRAPH Asia / CMAME',
        blueprint: {
          title: 'Adjoint Density-Topology Optimization of Manufacturable Acoustic Baffle Lattices',
          difficulty: 'High',
          prerequisites: ['Finite Element Method', 'Adjoint Gradients', 'CAD Meshing'],
          metrics: [
            'Target-band transmission loss improvement (dB)',
            'Printability overhang & minimum wall-thickness compliance',
            'Solver wall-clock time per 1M-DoF mesh',
          ],
          techStack: ['JAX', 'Python', 'Gmsh', 'ParaView'],
          problemStatement:
            'Exhaustive brute-force CFD/FEM sweeps over porous lattice parameters cannot explore high-dimensional geometric metamaterials.',
        },
      },
    ],
  },
  {
    id: 'computational-fabrication',
    label: 'Computational Fabrication & 3D Printing',
    category: 'hardware-codesign',
    summary:
      'Non-planar 5-axis toolpath slicing, anisotropy-aware infill optimization, and metamaterial compliant mechanisms.',
    leaves: [
      {
        id: 'nonplanar-stress-slicer',
        label: 'Principal-Stress Non-Planar 5-Axis Slicer',
        summary:
          'Curved geodesic slicing aligning polymer extrusion beads along FEA principal stress tensors to triple part strength.',
        hardwareRequirements: 'Workstation + PrusaSlicer / Custom G-code Viewer',
        targetVenue: 'SIGGRAPH / SCF',
        blueprint: {
          title: 'Collision-Free Non-Planar Geodesic Toolpath Generation Aligned to Principal Stress Fields',
          difficulty: 'High',
          prerequisites: ['Differential Geometry', 'Mesh Slicing', 'C++ / Rust'],
          metrics: [
            'Simulated interlayer shear strength gain (%)',
            'Nozzle-to-part collision violations = 0',
            'Slicing compute time on 200k-triangle STL meshes',
          ],
          techStack: ['Rust / C++', 'CGAL / libigl', 'Three.js G-code Preview'],
          problemStatement:
            'Flat 2.5D horizontal Z-layering leaves weak interlayer Z-bonds that snap cleanly along predictable shear planes under bending loads.',
        },
      },
      {
        id: 'compliant-metamaterial-gen',
        label: 'Bistable Compliant Mechanism Compiler',
        summary:
          'Inverse homogenization synthesis turning kinematic motion specs into monolithic flexure hinges with zero assembly.',
        hardwareRequirements: 'Workstation + Optional Desktop FDM Printer',
        targetVenue: 'UIST / TOG',
        blueprint: {
          title: 'Monolithic Compliant Bistable Latch Synthesis Under Fatigue Strain Bounds',
          difficulty: 'Moderate',
          prerequisites: ['Beam Mechanics', 'Spline Geometry', 'Python / C++'],
          metrics: [
            'Target force-displacement snap-through curve fit error',
            'Peak von-Mises strain within PLA/PETG yield limit',
            'Mesh export watertightness (100% manifold)',
          ],
          techStack: ['Python', 'JAX-FEM', 'OpenSCAD / manifold3d'],
          problemStatement:
            'Designing monolithic 3D-printed mechanisms that snap predictably without exceeding filament fatigue strain requires tedious trial-and-error.',
        },
      },
    ],
  },
  {
    id: 'spatial-audio-dsp',
    label: 'Spatial Audio & Real-Time DSP',
    category: 'mainstream',
    summary:
      'Neural room impulse responses, lock-free HRTF binaural convolution, and real-time SIMD stem separation.',
    leaves: [
      {
        id: 'lockfree-binaural-hrtf',
        label: 'Zero-Allocation Partitioned Binaural Engine',
        summary:
          'Uniformly partitioned overlap-save FFT convolution + head-tracked spherical-harmonic HRTF interpolation at < 3ms buffer.',
        hardwareRequirements: 'Standard Laptop + WebAudio / Rust CPAL',
        targetVenue: 'DAFx / JAES',
        blueprint: {
          title: 'Lock-Free Partitioned Neural-HRTF Spatializer with Zero-Zipper Head-Tracking Interpolation',
          difficulty: 'Moderate',
          prerequisites: ['FFT & Convolution', 'Lock-Free Ring Buffers', 'Rust / C++'],
          metrics: [
            'Audio callback worst-case execution time (< 40% of 128-sample budget)',
            'Zero audio-thread heap allocations or mutex locks',
            'Spectral distortion vs. dense reference HRTF (< 0.5dB)',
          ],
          techStack: ['Rust', 'SIMD / WebAssembly', 'cpal / AudioWorklet'],
          problemStatement:
            'Switching directional HRTF filters rapidly during VR head rotation causes audible zipper clicks and phase cancellation artifacts.',
        },
      },
      {
        id: 'neural-acoustic-field',
        label: '6-DoF Neural Acoustic Impulse Field',
        summary:
          'Continuous implicit neural representation predicting spatial room impulse responses across arbitrary listener positions.',
        hardwareRequirements: 'Single GPU + SoundSpaces / MeshRIR Dataset',
        targetVenue: 'ICASSP / SIGGRAPH',
        blueprint: {
          title: 'Wave-Equation-Guided Implicit Acoustic Fields for Real-Time 6-DoF VR Reverberation',
          difficulty: 'High',
          prerequisites: ['Room Acoustics', 'Implicit Neural Fields', 'PyTorch'],
          metrics: [
            'RT60 & Clarity C50 perceptual error across unseen poses',
            'Query inference speed for 6-DoF listener updates',
            'Memory footprint per complex multi-room scene (MB)',
          ],
          techStack: ['PyTorch', 'ONNX Runtime', 'Librosa', 'Python'],
          problemStatement:
            'Precomputing acoustic probe grids across large VR worlds consumes gigabytes, while coarse ray-tracing misses diffraction around corners.',
        },
      },
    ],
  },
  {
    id: 'realtime-path-tracing',
    label: 'Real-Time Ray Tracing & Path Guiding',
    category: 'mainstream',
    summary:
      'ReSTIR spatio-temporal reservoir resampling, neural radiance caching, and WebGPU/Vulkan wave-front path tracers.',
    leaves: [
      {
        id: 'webgpu-restir-path-tracer',
        label: 'WebGPU ReSTIR GI Wavefront Path Tracer',
        summary:
          'Screen-space + world-space reservoir resampling running interactive 1-SPP global illumination in browser compute shaders.',
        hardwareRequirements: 'Integrated/Discrete WebGPU GPU (Chrome/Dawn)',
        targetVenue: 'HPG / I3D',
        blueprint: {
          title: 'Temporal-Bias-Corrected ReSTIR GI in Pure WebGPU Compute Pipelines',
          difficulty: 'High',
          prerequisites: ['Monte Carlo Integration', 'WGSL Shaders', 'BVH Traversal'],
          metrics: [
            'Frame time at 1080p 1-SPP (< 16.6ms on mid-tier GPU)',
            'FLOP / FLIP perceptual error vs. 4096-SPP reference',
            'BVH build + refit overhead on animated meshes',
          ],
          techStack: ['WebGPU', 'WGSL', 'TypeScript', 'SVGF Denoiser'],
          problemStatement:
            'Single-sample-per-pixel path tracing under complex indirect lighting produces unusable firefly noise without biased blurring.',
        },
      },
      {
        id: 'tiny-neural-radiance-cache',
        label: 'On-GPU Cooperative Matrix Radiance Cache',
        summary:
          'Online self-training hash-grid MLP queried on secondary ray bounces to terminate long diffuse light paths early.',
        hardwareRequirements: 'RTX / Vulkan Cooperative Matrix GPU',
        targetVenue: 'SIGGRAPH / HPG',
        blueprint: {
          title: 'Hash-Encoded Online Radiance Caching for Bounded-Bounce Real-Time Indoor Path Tracing',
          difficulty: 'Research-Grade',
          prerequisites: ['Light Transport', 'Hash-Grid Encodings', 'Vulkan / CUDA'],
          metrics: [
            'Frame speedup vs. 8-bounce brute-force path tracing',
            'Online adaptation lag on sudden flashlight/door motion (frames)',
            'RMSE convergence on Bistro / Cornell Box',
          ],
          techStack: ['Vulkan / CUDA', 'Slang / GLSL', 'C++', 'TinyCUDA-NN'],
          problemStatement:
            'Deep multi-bounce diffuse paths in indoor architectural scenes stall GPU ray-tracing threads due to incoherent memory divergence.',
        },
      },
    ],
  },
  {
    id: 'human-ai-interaction',
    label: 'Human-AI Interaction & Mixed-Initiative UI',
    category: 'mainstream',
    summary:
      'Malleable generative interfaces, epistemic uncertainty visualization, and cognitive-load-preserving agent supervision.',
    leaves: [
      {
        id: 'epistemic-diff-reviewer',
        label: 'Uncertainty-Calibrated Agentic Diff Studio',
        summary:
          'Ast-semantic diff + token-entropy heatmap highlighting fragile agent edits to prevent human rubber-stamping fatigue.',
        hardwareRequirements: 'Standard Dev Workstation + Browser',
        targetVenue: 'CHI / UIST',
        blueprint: {
          title: 'Semantic Impact & Epistemic Uncertainty Highlighting for High-Trust AI Code Review',
          difficulty: 'Moderate',
          prerequisites: ['HCI Study Design', 'AST Diffing', 'TypeScript / React'],
          metrics: [
            'Controlled user-study bug detection rate (%)',
            'Review time per non-trivial PR without rubber-stamping',
            'Calibration correlation (ECE) of uncertainty overlays',
          ],
          techStack: ['TypeScript', 'React', 'Tree-sitter', 'Framer Motion'],
          problemStatement:
            'Fluent AI explanations induce automation bias, causing developers to overlook subtle security and edge-case bugs in large generated diffs.',
        },
      },
      {
        id: 'malleable-canvas-synthesizer',
        label: 'Direct-Manipulation Generative UI Canvas',
        summary:
          'Bidirectional UI-to-constraint compiler allowing users to drag, pin, and lock layout invariants during live LLM synthesis.',
        hardwareRequirements: 'Standard Workstation + Browser',
        targetVenue: 'UIST / CHI',
        blueprint: {
          title: 'Constraint-Locked Bidirectional UI Synthesis for Mixed-Initiative Workspace Design',
          difficulty: 'Moderate',
          prerequisites: ['Constraint Solvers (Cassowary)', 'React', 'Program Synthesis'],
          metrics: [
            'Constraint preservation rate across iterative AI edits (100%)',
            'Interactive re-layout frame latency (< 16ms)',
            'Task completion steps vs. prompt-only chat baseline',
          ],
          techStack: ['TypeScript', 'React', 'Kiwi.js (Cassowary)', 'Zod'],
          problemStatement:
            'Pure chat loops force users to describe spatial layouts in prose, losing manual tweaks whenever the LLM regenerates the component.',
        },
      },
    ],
  },
  {
    id: 'assistive-computing',
    label: 'Accessibility & Assistive Computing',
    category: 'mainstream',
    summary:
      'On-device multimodal screen understanding for blind users, real-time sign language translation, and tactile refreshables.',
    leaves: [
      {
        id: 'semantic-ui-tree-narrator',
        label: 'Zero-Alt-Text Multimodal UI Grounder',
        summary:
          'Lightweight VLM + DOM/accessibility tree repair engine turning unlabeled canvas apps and PDFs into navigable landmarks.',
        hardwareRequirements: 'Standard Laptop + Chrome Extension / Playwright',
        targetVenue: 'ASSETS / CHI',
        blueprint: {
          title: 'Local Vision-DOM Fusion Generating Real-Time Accessible Landmarks for Unlabeled Web Canvas Apps',
          difficulty: 'Moderate',
          prerequisites: ['ARIA Accessibility Trees', 'Small VLMs', 'TypeScript'],
          metrics: [
            'Control identification F1 on unlabeled web/PDF widgets',
            'Latency from focus jump to screen-reader utterance (< 180ms)',
            'Keyboard-only task completion improvement',
          ],
          techStack: ['TypeScript', 'WebGPU / ONNX Web', 'Playwright', 'ARIA'],
          problemStatement:
            'Canvas-heavy dashboards, math diagrams, and scanned PDFs remain completely opaque to NVDA/VoiceOver screen readers.',
        },
      },
      {
        id: 'low-latency-sign-captioner',
        label: 'Privacy-First On-Device Sign Spotting',
        summary:
          'Pose-graph spatiotemporal transformer spotting continuous ASL glosses locally on laptop webcams without cloud video.',
        hardwareRequirements: 'Laptop Webcam + CPU/iGPU + WLASL / How2Sign',
        targetVenue: 'ASSETS / WACV',
        blueprint: {
          title: 'Skeleton-Graph Continuous Sign Language Spotting with Zero Cloud Video Upload',
          difficulty: 'High',
          prerequisites: ['Pose Estimation', 'Temporal Graph Networks', 'PyTorch / ONNX'],
          metrics: [
            'Continuous gloss spotting F1 & boundary IoU',
            'End-to-end webcam pipeline latency (< 60ms)',
            'Zero raw RGB frames leaving device boundary',
          ],
          techStack: ['PyTorch', 'MediaPipe', 'ONNX Runtime', 'TypeScript'],
          problemStatement:
            'Continuous sign language combines co-articulation and non-manual facial grammar that break isolated word classifiers.',
        },
      },
    ],
  },
  {
    id: 'algorithmic-game-theory',
    label: 'Algorithmic Game Theory & Mechanism Design',
    category: 'mainstream',
    summary:
      'Incentive-compatible compute auctions, Fair-division resource allocators, and multi-agent equilibrium solvers.',
    leaves: [
      {
        id: 'gpu-spot-auction-allocator',
        label: 'Truthful Multi-Dimensional GPU Auction',
        summary:
          'Dominant-strategy incentive-compatible (DSIC) combinatorial allocator pricing heterogeneous VRAM + NVLink + CPU bundles.',
        hardwareRequirements: 'Workstation + Cloud Trace Replay',
        targetVenue: 'EC / SOSP',
        blueprint: {
          title: 'Incentive-Compatible Online Combinatorial Auctions for Multi-Resource GPU Clusters',
          difficulty: 'High',
          prerequisites: ['Mechanism Design', 'Linear Programming', 'Python / Rust'],
          metrics: [
            'Social welfare & cluster utilization vs. FIFO/DRF',
            'Incentive-compatibility (regret < 1e-4 under misreporting)',
            'Clearing auction solve time on 5k concurrent bids (ms)',
          ],
          techStack: ['Rust', 'HiGHS LP/MILP Solver', 'Python'],
          problemStatement:
            'Dominant Resource Fairness fails when AI jobs exhibit strict gang-scheduling and non-linear VRAM/NVLink valuation cliffs.',
        },
      },
      {
        id: 'differentiable-auction-net',
        label: 'Deep Revenue-Optimal Multi-Item Mechanism',
        summary:
          'RegretNet-style neural mechanism synthesizer discovering approximate DSIC auctions beyond Myerson analytic solutions.',
        hardwareRequirements: 'Single GPU + PyTorch',
        targetVenue: 'NeurIPS / EC',
        blueprint: {
          title: 'Certified-Low-Regret Neural Mechanism Design Under Correlated Buyer Valuations',
          difficulty: 'High',
          prerequisites: ['Microeconomic Theory', 'Bilevel Optimization', 'PyTorch'],
          metrics: [
            'Expected revenue improvement over item-wise Myerson',
            'Worst-case misreport regret verified via adversarial PGD',
            'Training convergence stability across bidder counts',
          ],
          techStack: ['PyTorch', 'JAX', 'SciPy Optimize'],
          problemStatement:
            'Optimal multi-item auction theory has no closed-form solution even for two buyers and two correlated digital goods.',
        },
      },
    ],
  },
  {
    id: 'streaming-sketching',
    label: 'Streaming Algorithms & Sublinear Sketching',
    category: 'mainstream',
    summary:
      'Differential heavy-hitter sketches, L_p norm estimators at 100Gbps, and learned Bloom/Count-Min structures.',
    leaves: [
      {
        id: 'p4-heavy-hitter-sketch',
        label: 'Sub-Kilobyte 100Gbps Heavy-Hitter Sketch',
        summary:
          'Switch-ALU-friendly Elastic Sketch variant tracking top-K burst flows and entropy in fixed P4 SRAM stages.',
        hardwareRequirements: 'Linux BMv2 P4 Software Switch / Rust Sim',
        targetVenue: 'SIGCOMM / NSDI',
        blueprint: {
          title: 'Hardware-Stage-Minimal Sketching for Joint Heavy-Hitter & Flow-Size Entropy at 100Gbps',
          difficulty: 'High',
          prerequisites: ['Randomized Algorithms', 'P4 / Data-Plane', 'C++ / Rust'],
          metrics: [
            'Average Relative Error (ARE) under 200KB SRAM budget',
            'P4 pipeline stage count & hash-unit utilization',
            'Top-K heavy-change F1 across CAIDA packet traces',
          ],
          techStack: ['P4_16', 'BMv2', 'Rust', 'Python'],
          problemStatement:
            'Programmable switch ASICs limit per-packet memory accesses and hash stages, rejecting complex multi-level telemetry sketches.',
        },
      },
      {
        id: 'adversarial-robust-sketch',
        label: 'Adversary-Resilient Streaming Quantile Sketch',
        summary:
          'Sketch-switching framework defending adaptive streaming telemetry against hash-collision and quantile-poisoning queries.',
        hardwareRequirements: 'Standard Workstation + Synthetic Adaptive Streams',
        targetVenue: 'PODS / STOC Track',
        blueprint: {
          title: 'Differential-Privacy-Wrapped Adaptive Sketching Against Oblivious-Assumption Attacks',
          difficulty: 'High',
          prerequisites: ['Randomized Streaming', 'Differential Privacy', 'Rust'],
          metrics: [
            'Error inflation under adaptive feedback attacker (< 1.5x)',
            'Space complexity overhead vs. KLL/HyperLogLog',
            'Update throughput (M ops/sec)',
          ],
          techStack: ['Rust', 'Criterion Bench', 'Python'],
          problemStatement:
            'Classic streaming sketches fail catastrophically when future inputs depend on prior sketch outputs leaked by dashboards.',
        },
      },
    ],
  },
  {
    id: 'timeseries-forecasting',
    label: 'Time-Series Foundation Models & Forecasting',
    category: 'mainstream',
    summary:
      'Patch-tokenized probabilistic forecasting, irregular clinical/telemetry sampling, and conformal prediction intervals.',
    leaves: [
      {
        id: 'conformal-multivariate-tsfm',
        label: 'Conformal Calibrated Telemetry Forecaster',
        summary:
          'Adaptive quantile-conformal wrapper guaranteeing finite-sample coverage under non-stationary cloud load shifts.',
        hardwareRequirements: 'Single GPU / CPU + Monash / Gift-Eval Benchmarks',
        targetVenue: 'ICML / KDD',
        blueprint: {
          title: 'Online Adaptive Conformal Intervals for Zero-Shot Time-Series Foundation Models',
          difficulty: 'Moderate',
          prerequisites: ['Conformal Prediction', 'Time-Series Modeling', 'PyTorch'],
          metrics: [
            'Empirical 90% interval coverage stability under regime shift',
            'Average interval width (sharpness) vs. DeepAR/Chronos',
            'Zero-shot CRPS on Gift-Eval',
          ],
          techStack: ['PyTorch', 'Chronos / TimesFM', 'Polars', 'Python'],
          problemStatement:
            'Zero-shot time-series models produce miscalibrated uncertainty cones when deployed on sudden distribution shifts.',
        },
      },
      {
        id: 'irregular-ode-telemetry',
        label: 'Irregularly Sampled Liquid State Telemetry',
        summary:
          'Closed-form continuous-time state-space encoder fusing asynchronous ICU/IoT channels without forward-fill imputation.',
        hardwareRequirements: 'Workstation + PhysioNet / Irregular Sensor Traces',
        targetVenue: 'NeurIPS / CHIL',
        blueprint: {
          title: 'Continuous-Time Selective State-Space Decoders for Missing-Not-At-Random Telemetry',
          difficulty: 'High',
          prerequisites: ['State-Space Models', 'Time-Series', 'PyTorch'],
          metrics: [
            'AUROC & AUPRC under 70% asynchronous channel missingness',
            'Inference speed vs. Neural-ODE RK45 solvers (> 50x)',
            'Calibration error under sampling-rate shift',
          ],
          techStack: ['PyTorch', 'JAX', 'Polars', 'Mamba-SSM'],
          problemStatement:
            'Resampling asynchronous clinical or satellite sensors onto fixed grids erases informative timing cues and fabricates stale values.',
        },
      },
    ],
  },
  {
    id: 'multi-agent-swarms',
    label: 'Multi-Agent Coordination & Swarm Intelligence',
    category: 'frontier',
    summary:
      'MAPF lifelong warehouse pathfinding, decentralized auction tasking, and communication-constrained swarm formations.',
    leaves: [
      {
        id: 'lifelong-mapf-lns',
        label: 'Lifelong Large-Neighborhood MAPF Solver',
        summary:
          'Deadlock-free anytime windowed-LNS path planner coordinating 2,000+ warehouse robots at 10Hz tick budgets.',
        hardwareRequirements: 'Multi-Core Workstation + League of Robot Runners Sim',
        targetVenue: 'AAMAS / ICAPS',
        blueprint: {
          title: 'Congestion-Aware Windowed LNS2 for 2,000-Agent Lifelong Multi-Agent Path Finding',
          difficulty: 'High',
          prerequisites: ['Heuristic Search (A*/CBS)', 'Concurrency', 'C++20'],
          metrics: [
            'Tasks completed per minute at 2,000 agents',
            'Tick deadline violation rate (< 0.1% over 100ms)',
            'Deadlock / kinematic collision incidents = 0',
          ],
          techStack: ['C++20', 'OpenMP', 'Python Visualizer'],
          problemStatement:
            'Exact Conflict-Based Search explodes exponentially beyond ~150 agents, failing real-time warehouse replanning.',
        },
      },
      {
        id: 'decentralized-cbf-swarm',
        label: 'Control-Barrier Decentralized Drone Swarm',
        summary:
          'Minimal-bandwidth neighbor broadcast + quadratic-program Control Barrier Functions preventing collisions in GPS-denied swarms.',
        hardwareRequirements: 'Workstation + Gazebo / Crazyflie Sim',
        targetVenue: 'ICRA / RSS',
        blueprint: {
          title: 'Communication-Delayed Control Barrier Functions for Safe Decentralized Aerial Swarms',
          difficulty: 'High',
          prerequisites: ['Convex QP', 'Control Theory', 'ROS 2 / C++'],
          metrics: [
            'Minimum inter-agent clearance under 80ms packet delay',
            'QP solve time per drone onboard (< 1.2ms)',
            'Goal-completion efficiency without livelock',
          ],
          techStack: ['C++', 'OSQP', 'ROS 2', 'Python'],
          problemStatement:
            'Stale neighbor positions over lossy ad-hoc radios invalidate naive collision cones, causing mid-air collisions or livelock freezes.',
        },
      },
    ],
  },
  {
    id: 'sim-to-real-manipulation',
    label: 'Embodied Sim-to-Real Manipulation',
    category: 'hardware-codesign',
    summary:
      'GPU-parallel Isaac Lab domain randomization, visuotactile GelSight simulation, and contact-rich humanoid dexterity.',
    leaves: [
      {
        id: 'dexterous-tactile-sim2real',
        label: 'Visuotactile In-Hand Dexterous Reorientation',
        summary:
          'RMA teacher-student privileged history adaptation transferring multi-finger tactile policies from 4096 parallel envs.',
        hardwareRequirements: '24GB GPU + Isaac Lab / MuJoCo MJX',
        targetVenue: 'RSS / IJRR',
        papers: [
          {
            title: 'Sim-to-Real Reinforcement Learning for Vision-Based Dexterous Manipulation on Humanoids',
            arxivId: '2502.20396',
            year: 2025,
          },
        ],
        blueprint: {
          title: 'Privileged-Friction History Adaptation for Tactile In-Hand Object Reorientation',
          difficulty: 'Research-Grade',
          prerequisites: ['Rigid-Body Contact', 'RL Policy Distillation', 'GPU Physics'],
          metrics: [
            'Consecutive object rotations without drop across unseen shapes',
            'Sim-to-sim (Isaac -> MuJoCo) zero-shot transfer gap (%)',
            'Policy inference latency (< 4ms)',
          ],
          techStack: ['PyTorch', 'Isaac Lab / MuJoCo MJX', 'Python'],
          problemStatement:
            'Unmodeled tendon backlash and surface friction mismatch cause open-loop dexterous hand policies to drop objects within seconds.',
        },
      },
      {
        id: 'tactile-elastomer-fem-proxy',
        label: 'Real-Time GelSight Elastomer Shear Proxy',
        summary:
          'GPU-batched surrogate predicting optical tactile shear maps at 1kHz inside rigid-body simulators.',
        hardwareRequirements: 'Single GPU + TacSL / MuJoCo',
        targetVenue: 'ICRA / RA-L',
        blueprint: {
          title: '1kHz Neural Elastomer Shear-Field Surrogate for Tactile Peg-in-Hole Insertion',
          difficulty: 'High',
          prerequisites: ['Optics & Contact', 'CNNs / GNNs', 'PyTorch'],
          metrics: [
            'Contact patch & shear-force R² against real/FEM elastomer',
            'Throughput across 1,024 parallel sim environments (FPS)',
            'Insertion success under 0.5mm clearance',
          ],
          techStack: ['PyTorch', 'NVIDIA Warp / MuJoCo', 'OpenCV'],
          problemStatement:
            'Full nonlinear FEM simulation of soft tactile fingertips runs 1000x too slowly for reinforcement learning policy training.',
        },
      },
    ],
  },
  {
    id: 'smart-grid-cps',
    label: 'Smart Grid & Cyber-Physical Control',
    category: 'hardware-codesign',
    summary:
      'Inverter-dominated microgrid stability, AC-OPF physics-informed solvers, and false-data-injection PMU defense.',
    leaves: [
      {
        id: 'physics-informed-acopf',
        label: 'Real-Time Differentiable AC-OPF Solver',
        summary:
          'Feasibility-restoring primal-dual neural optimizer solving 2000-bus AC optimal power flow in milliseconds.',
        hardwareRequirements: 'Workstation + PGLib-OPF / Pandapower',
        targetVenue: 'PSCC / ACM e-Energy',
        blueprint: {
          title: 'Constraint-Projecting Primal-Dual Neural Solvers for Real-Time AC Optimal Power Flow',
          difficulty: 'High',
          prerequisites: ['Nonlinear Optimization', 'Power Flow Equations', 'PyTorch / Julia'],
          metrics: [
            'Hard thermal & voltage constraint violation rate (0%)',
            'Optimality gap vs. IPOPT (< 0.3%)',
            'Solve speedup on IEEE 2000-bus grid (> 100x)',
          ],
          techStack: ['Julia / Python', 'PyTorch', 'Pandapower / PowerModels'],
          problemStatement:
            'Volatile solar/wind ramps require sub-second AC-OPF redispatch, whereas interior-point solvers take seconds to minutes.',
        },
      },
      {
        id: 'pmu-stealth-fdi-detector',
        label: 'PMU Graph-State Stealth FDI Detector',
        summary:
          'Dynamic phasor state-observer flagging physics-consistent cyber false-data-injection attacks on substations.',
        hardwareRequirements: 'Workstation + OpenDSS / GridPACK Sim',
        targetVenue: 'IEEE TSG / CPS-IoT Week',
        blueprint: {
          title: 'Admittance-Matrix Invariant Graph Attention for Stealthy PMU False-Data Injection Defense',
          difficulty: 'Moderate',
          prerequisites: ['Linear System Theory', 'Graph Signal Processing', 'Python'],
          metrics: [
            'Detection F1 on topology-spoofed stealth attacks (> 97%)',
            'False-alarm rate during normal line-trip transients (< 0.5%)',
            'Detection window latency (< 33ms / 2 AC cycles)',
          ],
          techStack: ['Python', 'PyTorch', 'Pandapower', 'Rust'],
          problemStatement:
            'Bad-data detectors using weighted least squares fail to catch stealthy FDI attacks crafted with partial knowledge of grid admittance.',
        },
      },
    ],
  },
  {
    id: 'spaceflight-radhard',
    label: 'Spaceflight Onboard & Radiation-Hardened Computing',
    category: 'hardware-codesign',
    summary:
      'Triple-modular-redundant RISC-V RTL, orbital SAR/cloud compression, and delay-tolerant CCSDS telemetry protocols.',
    leaves: [
      {
        id: 'tmr-riscv-fault-injector',
        label: 'Selective-TMR Radiation-Tolerant RISC-V',
        summary:
          'Criticality-guided triple-modular redundancy protecting PC, CSR, and ROB state against Single-Event Upsets at 1.7x area.',
        hardwareRequirements: 'Verilator + Yosys Fault-Injection Harness',
        targetVenue: 'DATE / IEEE TNS',
        blueprint: {
          title: 'Architectural Vulnerability Guided Selective TMR for Low-SWaP CubeSat RISC-V SoCs',
          difficulty: 'Research-Grade',
          prerequisites: ['RISC-V RTL', 'Fault Injection', 'SystemVerilog'],
          metrics: [
            'Silent Data Corruption (SDC) reduction under SEU campaign (> 99%)',
            'Flip-flop area & dynamic power savings vs. full-core TMR',
            'Scrubber recovery latency in clock cycles',
          ],
          techStack: ['SystemVerilog', 'Verilator', 'Yosys', 'Python'],
          problemStatement:
            'Full chip-wide triple-modular redundancy triples power and mass, breaking tight 3U/6U CubeSat solar power budgets.',
        },
      },
      {
        id: 'orbital-cloud-pruner',
        label: 'On-Orbit Hyperspectral Cloud-Tile Pruner',
        summary:
          'Integer-quantized onboard detector discarding 100% cloud-occluded SWIR tiles before scarce Ka-band downlink windows.',
        hardwareRequirements: 'Jetson / Coral / MyriadX Sim + Sentinel-2 Cube',
        targetVenue: 'IEEE JSTARS / SpaceOps',
        blueprint: {
          title: 'Low-SWaP Onboard Hyperspectral Cloud Masking Maximizing Effective Downlink Yield',
          difficulty: 'Moderate',
          prerequisites: ['Remote Sensing', 'Quantized CNNs', 'Embedded C++'],
          metrics: [
            'Clear-pixel recall (>= 99.2% zero lost science)',
            'Effective downlink bandwidth saved (%)',
            'Per-tile inference power-delay product (mJ)',
          ],
          techStack: ['C++', 'ONNX Runtime / TFLite', 'Rasterio', 'Python'],
          problemStatement:
            'Earth-observation satellites waste over 65% of scarce ground-station contact time transmitting useless thick cloud cover.',
        },
      },
    ],
  },
  {
    id: 'forensics-decompilation',
    label: 'Digital Forensics & Binary Decompilation',
    category: 'mainstream',
    summary:
      'Neural+SMT variable-type recovery in Ghidra/IDA, stripped malware call-graph matching, and memory forensics.',
    leaves: [
      {
        id: 'smt-decompiler-struct-recover',
        label: 'Constraint-Guided Binary Struct Recovery',
        summary:
          'Access-stride dataflow + LLM semantic naming reconstructing nested C++ vtables and structs from stripped ELF binaries.',
        hardwareRequirements: 'Linux Workstation + Ghidra / angr',
        targetVenue: 'USENIX Security / NDSS',
        blueprint: {
          title: 'Joint Pointer-Stride Unification & Semantic Naming for Stripped Binary Decompilation',
          difficulty: 'High',
          prerequisites: ['Binary Lifting (P-Code/VEX)', 'Type Inference', 'Python / Rust'],
          metrics: [
            'Struct field-layout exactness on -O2/-O3 Coreutils & Nginx',
            'Semantic variable recoverability score',
            'Decompilation pass time per MB binary',
          ],
          techStack: ['Python', 'angr / Ghidra Headless', 'Z3', 'Rust'],
          problemStatement:
            'Compiler optimizations fold struct offsets and inline constructors, turning decompiled C into unreadable raw pointer arithmetic.',
        },
      },
      {
        id: 'syscall-provenance-forensics',
        label: 'Compact Kernel Audit Provenance Graph',
        summary:
          'Semantic log-reduction + subgraph query engine keeping 90-day APT forensic provenance inside 5% raw auditd storage.',
        hardwareRequirements: 'Linux Workstation + DARPA Transparent Computing Traces',
        targetVenue: 'CCS / EuroSys',
        blueprint: {
          title: 'Semantics-Preserving Causal Provenance Compression for Long-Horizon APT Forensics',
          difficulty: 'Moderate',
          prerequisites: ['Information Flow Tracking', 'Graph Compression', 'Rust'],
          metrics: [
            'Log storage compression ratio (>= 18x)',
            'Exact ancestor/descendant forensic query fidelity (100%)',
            'Backward-trace attack investigation latency (ms)',
          ],
          techStack: ['Rust', 'Linux auditd / eBPF', 'RocksDB'],
          problemStatement:
            'Long-running enterprise servers emit billions of redundant read/write audit edges that drown APT forensic root-cause queries.',
        },
      },
    ],
  },
  {
    id: 'synthetic-data-eval',
    label: 'Synthetic Data & Privacy-Preserving Benchmarks',
    category: 'mainstream',
    summary:
      'Contamination-proof dynamic evaluation harnesses, DP-synthetic tabular generators, and hard-edge failure synthesis.',
    leaves: [
      {
        id: 'contamination-free-dynabench',
        label: 'Self-Mutating Anti-Contamination Benchmark',
        summary:
          'AST-isomorphic + entity-perturbation generator detecting memorization vs. genuine reasoning on static public benchmarks.',
        hardwareRequirements: 'Standard Workstation + Local/API LLM Runner',
        targetVenue: 'NeurIPS D&B / ACL',
        blueprint: {
          title: 'Semantic-Invariant Program & Logic Perturbations Measuring True Reasoning vs. Memorization',
          difficulty: 'Moderate',
          prerequisites: ['Program Transformation', 'Evaluation Methodology', 'TypeScript / Python'],
          metrics: [
            'Memorization gap delta across perturbed vs. canonical items',
            'Semantic equivalence verification rate (100%)',
            'Variance across 5 random seed generations',
          ],
          techStack: ['Python', 'Tree-sitter', 'Z3', 'HuggingFace Datasets'],
          problemStatement:
            'Static public benchmarks rapidly leak into pretraining scrapes, inflating leaderboard scores via verbatim pattern recall.',
        },
      },
      {
        id: 'dp-marginal-tabular-synth',
        label: 'DP-Consistent High-Dim Tabular Synthesizer',
        summary:
          'Adaptive marginal-selection graphical model synthesizing correlated healthcare/finance tables under strict (ε=1.0) privacy.',
        hardwareRequirements: 'Workstation + NIST DP / UCI Tabular Benchmarks',
        targetVenue: 'SIGMOD / PETS',
        blueprint: {
          title: 'Workload-Aware Marginal PGM Synthesis for Mixed Continuous-Categorical Tables Under DP',
          difficulty: 'High',
          prerequisites: ['Graphical Models', 'Differential Privacy', 'Python'],
          metrics: [
            '3-way marginal Wasserstein / TVD fidelity at ε=1.0',
            'Downstream XGBoost/MLP AUROC utility gap',
            'Membership & attribute inference empirical risk',
          ],
          techStack: ['Python', 'JAX / NumPy', 'Private-PGM', 'Scikit-learn'],
          problemStatement:
            'Deep diffusion/GAN tabular synthesizers burn huge privacy budgets and struggle to preserve hard cross-column algebraic constraints.',
        },
      },
    ],
  },
  {
    id: 'precision-ag-iot',
    label: 'Precision Agriculture & Environmental IoT',
    category: 'hardware-codesign',
    summary:
      'LoRaWAN mesh duty-cycle scheduling, soil-moisture edge sensor fusion, and solar-powered remote acoustic/biodiversity nodes.',
    leaves: [
      {
        id: 'lorawan-adaptive-mesh-mac',
        label: 'Collision-Resilient Long-Range LoRa Mesh',
        summary:
          'Spreading-factor + capture-effect-aware wake-up MAC stretching battery lifetimes past 5 years across dense sensor fields.',
        hardwareRequirements: 'Workstation + NS-3 LoRaWAN Module / SX1262 Kit',
        targetVenue: 'SenSys / IoTDI',
        blueprint: {
          title: 'SNR-Calibrated Spreading Factor Allocation & Wake-Up Scheduling for Dense LoRaWAN Meshes',
          difficulty: 'Moderate',
          prerequisites: ['Wireless PHY/MAC', 'Embedded C', 'Discrete-Event Sim'],
          metrics: [
            'Packet Delivery Ratio at 500 concurrent agricultural nodes (> 96%)',
            'Projected AA-battery lifetime (years)',
            'Airtime fairness under seasonal canopy attenuation',
          ],
          techStack: ['C++', 'ns-3', 'Zephyr RTOS', 'Python'],
          problemStatement:
            'Dense multi-acre agricultural sensors suffer severe co-channel collisions whenever naive LoRa ADR falls back to slow SF12 frames.',
        },
      },
      {
        id: 'solar-bioacoustic-edge-node',
        label: 'On-Edge Pollinator & Acoustic Species Tracker',
        summary:
          'Sub-millisecond spectral onset trigger waking quantized bioacoustic classifiers only during genuine avian/insect vocalizations.',
        hardwareRequirements: 'RP2040 / ESP32 Dev Kit + BirdSet / Audio Benchmarks',
        targetVenue: 'IPSN / Ecological Informatics',
        blueprint: {
          title: 'Ultra-Low-Power Hardware Onset Gating for Solar-Autonomous Multi-Species Bioacoustic Nodes',
          difficulty: 'Moderate',
          prerequisites: ['DSP Filterbanks', 'Embedded ML', 'C++ / Python'],
          metrics: [
            'Event-trigger false-wake rate under wind/rain noise (< 3%)',
            'Classification mAP across 50 endangered focal species',
            'Average duty-cycled system power (< 4mW)',
          ],
          techStack: ['C', 'PyTorch', 'TFLite Micro', 'Python'],
          problemStatement:
            'Continuous audio recording fills SD cards and drains remote batteries in days while wind buffeting triggers naive energy detectors.',
        },
      },
    ],
  },
  {
    id: 'medical-surgical-ai',
    label: 'Medical Imaging & Surgical Robotics Computing',
    category: 'frontier',
    summary:
      'Foundation volumetric 3D CT/MRI segmentation, real-time endoscopic depth & tissue tracking, and clinical uncertainty.',
    leaves: [
      {
        id: 'volumetric-ct-foundation-seg',
        label: 'Sub-Second 3D Volumetric CT/MRI Segmenter',
        summary:
          'Memory-efficient 3D axial-attention + promptable boundary refiner segmenting arbitrary multi-organ tumors in one pass.',
        hardwareRequirements: '24GB GPU + TotalSegmentator / MSD Public Datasets',
        targetVenue: 'MICCAI / IEEE TMI',
        blueprint: {
          title: 'Sliding-Window-Free Hierarchical 3D Axial Attention for Real-Time Volumetric Organ Segmentation',
          difficulty: 'High',
          prerequisites: ['Medical Image Formats (NIfTI)', '3D CNNs/Transformers', 'PyTorch'],
          metrics: [
            'Mean Dice Similarity & 95% Hausdorff Distance across 50 structures',
            'Inference time & peak VRAM on 512x512x512 CT scan (< 1.5s)',
            'Out-of-distribution scanner vendor robustness',
          ],
          techStack: ['PyTorch', 'MONAI', 'Triton', 'SimpleITK'],
          problemStatement:
            'Patch-based 3D sliding-window inference fragments global anatomical context and requires 30+ seconds per high-resolution CT volume.',
        },
      },
      {
        id: 'deformable-endoscopic-slam',
        label: 'Deformable Endoscopic Tissue SLAM',
        summary:
          'Dynamic Gaussian-splatting + optical-flow deformation graph reconstructing soft non-rigid surgical scenes in real time.',
        hardwareRequirements: '24GB GPU + EndoNeRF / StereoMIS Datasets',
        targetVenue: 'MICCAI / ICRA',
        blueprint: {
          title: 'Specular-Glare-Invariant Deformable 3D Gaussian Tracking for Stereo Endoscopic Surgery',
          difficulty: 'Research-Grade',
          prerequisites: ['3D Reconstruction', 'Non-Rigid Registration', 'CUDA / PyTorch'],
          metrics: [
            'Photometric PSNR & tool-occlusion tracking error (mm)',
            'Frame reconstruction update rate (>= 30 FPS)',
            'Specularity & smoke artifact robustness',
          ],
          techStack: ['PyTorch', 'CUDA', 'OpenCV', 'WebGPU / Viser'],
          problemStatement:
            'Rigid SLAM fails immediately in endoscopic surgery because breathing, heartbeat, and tool palpation continuously deform soft tissue.',
        },
      },
    ],
  },
];

export const EXPANDED_DOMAINS: CSNode[] = [];
export const EXPANDED_COMPARISON_META: Record<
  string,
  { hardwareRequirements: string; targetVenue: string }
> = {};

for (const domain of EXPANDED_DOMAIN_SPECS) {
  EXPANDED_DOMAINS.push({
    id: domain.id,
    parentId: 'cs-root',
    label: domain.label,
    category: domain.category,
    depth: 1,
    hasChildren: true,
    summary: domain.summary,
  });

  for (const leaf of domain.leaves) {
    EXPANDED_DOMAINS.push({
      id: leaf.id,
      parentId: domain.id,
      label: leaf.label,
      category: leaf.category ?? domain.category,
      depth: 2,
      hasChildren: false,
      summary: leaf.summary,
      capstoneBlueprint: leaf.blueprint,
      ...(leaf.papers ? { papers: leaf.papers } : {}),
    });

    EXPANDED_COMPARISON_META[leaf.id] = {
      hardwareRequirements: leaf.hardwareRequirements,
      targetVenue: leaf.targetVenue,
    };
  }
}

export const EXPANDED_DOMAIN_COUNT = EXPANDED_DOMAIN_SPECS.length;

