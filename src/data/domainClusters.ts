export type DomainClusterId =
  | 'ai-frontier'
  | 'silicon-hardware'
  | 'systems-compilers'
  | 'security-crypto'
  | 'robotics-cps'
  | 'networks-theory'
  | 'spatial-bio-hci';

export interface DomainClusterMeta {
  id: DomainClusterId;
  label: string;
  shortLabel: string;
  accentHex: string;
  cloudTintCore: string;
  cloudTintMid: string;
  cloudBorder: string;
  connectorStroke: string;
  badgeClass: string;
}

export const DOMAIN_CLUSTERS: DomainClusterMeta[] = [
  {
    id: 'ai-frontier',
    label: 'AI, Safety & Foundation Models',
    shortLabel: 'AI & Safety',
    accentHex: '#10B981',
    cloudTintCore: 'rgba(16, 185, 129, 0.20)',
    cloudTintMid: 'rgba(16, 185, 129, 0.08)',
    cloudBorder: 'rgba(16, 185, 129, 0.32)',
    connectorStroke: 'rgba(16, 185, 129, 0.34)',
    badgeClass: 'border-emerald-300/90 bg-emerald-50/95 text-emerald-900 dark:border-emerald-600/70 dark:bg-emerald-950/85 dark:text-emerald-200',
  },
  {
    id: 'silicon-hardware',
    label: 'Silicon, Hardware & Post-Silicon',
    shortLabel: 'Silicon & HW',
    accentHex: '#D97706',
    cloudTintCore: 'rgba(245, 158, 11, 0.20)',
    cloudTintMid: 'rgba(245, 158, 11, 0.08)',
    cloudBorder: 'rgba(217, 119, 6, 0.30)',
    connectorStroke: 'rgba(217, 119, 6, 0.32)',
    badgeClass: 'border-amber-300/90 bg-amber-50/95 text-amber-900 dark:border-amber-600/70 dark:bg-amber-950/85 dark:text-amber-200',
  },
  {
    id: 'systems-compilers',
    label: 'Systems, Compilers & Verification',
    shortLabel: 'Systems & PL',
    accentHex: '#2563EB',
    cloudTintCore: 'rgba(59, 130, 246, 0.19)',
    cloudTintMid: 'rgba(59, 130, 246, 0.08)',
    cloudBorder: 'rgba(37, 99, 235, 0.30)',
    connectorStroke: 'rgba(37, 99, 235, 0.32)',
    badgeClass: 'border-blue-300/90 bg-blue-50/95 text-blue-900 dark:border-blue-600/70 dark:bg-blue-950/85 dark:text-blue-200',
  },
  {
    id: 'security-crypto',
    label: 'Security, Cryptography & Trust',
    shortLabel: 'Security & ZK',
    accentHex: '#7C3AED',
    cloudTintCore: 'rgba(139, 92, 246, 0.19)',
    cloudTintMid: 'rgba(139, 92, 246, 0.08)',
    cloudBorder: 'rgba(124, 58, 237, 0.30)',
    connectorStroke: 'rgba(124, 58, 237, 0.32)',
    badgeClass: 'border-violet-300/90 bg-violet-50/95 text-violet-900 dark:border-violet-600/70 dark:bg-violet-950/85 dark:text-violet-200',
  },
  {
    id: 'robotics-cps',
    label: 'Robotics, Embodied AI & Space',
    shortLabel: 'Robotics & CPS',
    accentHex: '#EA580C',
    cloudTintCore: 'rgba(249, 115, 22, 0.19)',
    cloudTintMid: 'rgba(249, 115, 22, 0.08)',
    cloudBorder: 'rgba(234, 88, 12, 0.30)',
    connectorStroke: 'rgba(234, 88, 12, 0.32)',
    badgeClass: 'border-orange-300/90 bg-orange-50/95 text-orange-900 dark:border-orange-600/70 dark:bg-orange-950/85 dark:text-orange-200',
  },
  {
    id: 'networks-theory',
    label: 'Networks, Science & Theory',
    shortLabel: 'Networks & Theory',
    accentHex: '#0891B2',
    cloudTintCore: 'rgba(6, 182, 212, 0.20)',
    cloudTintMid: 'rgba(6, 182, 212, 0.08)',
    cloudBorder: 'rgba(8, 145, 178, 0.30)',
    connectorStroke: 'rgba(8, 145, 178, 0.32)',
    badgeClass: 'border-cyan-300/90 bg-cyan-50/95 text-cyan-900 dark:border-cyan-600/70 dark:bg-cyan-950/85 dark:text-cyan-200',
  },
  {
    id: 'spatial-bio-hci',
    label: 'Graphics, Bio & Human Computing',
    shortLabel: 'Bio, 3D & HCI',
    accentHex: '#DB2777',
    cloudTintCore: 'rgba(236, 72, 153, 0.18)',
    cloudTintMid: 'rgba(236, 72, 153, 0.07)',
    cloudBorder: 'rgba(219, 39, 119, 0.28)',
    connectorStroke: 'rgba(219, 39, 119, 0.30)',
    badgeClass: 'border-pink-300/90 bg-pink-50/95 text-pink-900 dark:border-pink-600/70 dark:bg-pink-950/85 dark:text-pink-200',
  },
];

export const CLUSTER_META_BY_ID: ReadonlyMap<DomainClusterId, DomainClusterMeta> =
  new Map(DOMAIN_CLUSTERS.map((c) => [c.id, c]));

export const DOMAIN_CLUSTER_ASSIGNMENTS: Record<string, DomainClusterId> = {
  // 1. AI, Safety & Foundation Models (7)
  'mechanistic-interpretability': 'ai-frontier',
  'llm-inference-systems': 'ai-frontier',
  'multimodal-foundation-systems': 'ai-frontier',
  'rl-world-models': 'ai-frontier',
  'rag-vector-search': 'ai-frontier',
  'timeseries-forecasting': 'ai-frontier',
  'synthetic-data-eval': 'ai-frontier',

  // 2. Silicon, Hardware & Post-Silicon (9)
  'hardware-physical': 'silicon-hardware',
  'unconventional-computing': 'silicon-hardware',
  'quantum-error-correction': 'silicon-hardware',
  'silicon-photonics': 'silicon-hardware',
  'edge-tinyml': 'silicon-hardware',
  'cryogenic-superconducting': 'silicon-hardware',
  'spintronics-memory': 'silicon-hardware',
  'chiplet-ucie': 'silicon-hardware',
  'computational-storage': 'silicon-hardware',

  // 3. Systems, Compilers & Verification (10)
  'systems-os-storage': 'systems-compilers',
  'compilers-pl-verification': 'systems-compilers',
  'ultra-low-latency-systems': 'systems-compilers',
  'wasm-runtimes': 'systems-compilers',
  'serverless-microvms': 'systems-compilers',
  'observability-profiling': 'systems-compilers',
  'program-synthesis': 'systems-compilers',
  'formal-hardware-verification': 'systems-compilers',
  'theorem-proving': 'systems-compilers',
  'type-systems-effects': 'systems-compilers',

  // 4. Security, Cryptography & Trust (7)
  'security-applied-crypto': 'security-crypto',
  'confidential-computing': 'security-crypto',
  'post-quantum-crypto': 'security-crypto',
  'federated-privacy': 'security-crypto',
  'consensus-zk-rollups': 'security-crypto',
  'supply-chain-security': 'security-crypto',
  'forensics-decompilation': 'security-crypto',

  // 5. Robotics, Embodied AI & Space (8)
  'vla-robotics': 'robotics-cps',
  'autonomous-sensor-fusion': 'robotics-cps',
  'neuromorphic-vision': 'robotics-cps',
  'multi-agent-swarms': 'robotics-cps',
  'sim-to-real-manipulation': 'robotics-cps',
  'smart-grid-cps': 'robotics-cps',
  'spaceflight-radhard': 'robotics-cps',
  'precision-ag-iot': 'robotics-cps',

  // 6. Networks, Science & Theory (7)
  'distributed-networking': 'networks-theory',
  'geometric-deep-learning': 'networks-theory',
  'causal-scientific-ml': 'networks-theory',
  'climate-earth-twins': 'networks-theory',
  'differentiable-physics': 'networks-theory',
  'algorithmic-game-theory': 'networks-theory',
  'streaming-sketching': 'networks-theory',

  // 7. Graphics, Bio & Human Computing (9)
  'geometry-graphics-spatial': 'spatial-bio-hci',
  'bci-neural-decoding': 'spatial-bio-hci',
  'computational-protein-design': 'spatial-bio-hci',
  'computational-fabrication': 'spatial-bio-hci',
  'spatial-audio-dsp': 'spatial-bio-hci',
  'realtime-path-tracing': 'spatial-bio-hci',
  'human-ai-interaction': 'spatial-bio-hci',
  'assistive-computing': 'spatial-bio-hci',
  'medical-surgical-ai': 'spatial-bio-hci',
};

export function getClusterForDomain(nodeId: string): DomainClusterMeta | undefined {
  const clusterId = DOMAIN_CLUSTER_ASSIGNMENTS[nodeId];
  return clusterId ? CLUSTER_META_BY_ID.get(clusterId) : undefined;
}
