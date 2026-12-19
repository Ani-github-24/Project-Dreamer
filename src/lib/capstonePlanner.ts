import { z } from 'zod';
import type { CSNode } from '@/types/taxonomy';
import { getComparisonMeta } from '@/data/seedOntology';
import { CATEGORY_THEMES } from '@/lib/categoryStyles';
import { formatPaperReference } from '@/lib/paperLinks';
import { computeNoveltyProfile } from '@/lib/noveltyScore';

export const LabReadinessSchema = z.enum([
  'simulation-laptop',
  'cloud-gpu',
  'fpga-custom-hw',
]);

export type LabReadinessLevel = z.infer<typeof LabReadinessSchema>;

export const CandidateFitRatingSchema = z.object({
  labReadiness: LabReadinessSchema,
  skillAlignment: z.number().int().min(1).max(5),
  noveltySignal: z.number().int().min(1).max(5),
});

export type CandidateFitRating = z.infer<typeof CandidateFitRatingSchema>;

export const LockedCapstoneStateSchema = z.object({
  nodeId: z.string().trim().min(1),
  lockedAt: z.string().trim().min(1),
  teamSize: z.string(),
  availableHardware: z.string(),
  targetVenue: z.string(),
  advisorNotes: z.string(),
});

export type LockedCapstoneState = z.infer<typeof LockedCapstoneStateSchema>;

export interface SemesterMilestone {
  semester: string;
  phaseTitle: string;
  objective: string;
  tasks: string[];
  exitGate: string;
}

export interface FeasibilityAudit {
  verdict: 'HIGH RISK' | 'ELEVATED RISK' | 'FEASIBLE';
  verdictSummary: string;
  riskFlags: string[];
  killCriteria: string[];
}

export const LAB_READINESS_OPTIONS: {
  value: LabReadinessLevel;
  label: string;
  shortLabel: string;
  score: number;
}[] = [
  {
    value: 'simulation-laptop',
    label: 'Sim / Commodity Laptop',
    shortLabel: 'Sim / Laptop',
    score: 5,
  },
  {
    value: 'cloud-gpu',
    label: 'Cloud GPU / Lab Server',
    shortLabel: 'Cloud GPU',
    score: 4,
  },
  {
    value: 'fpga-custom-hw',
    label: 'FPGA / Custom Hardware',
    shortLabel: 'FPGA / HW',
    score: 3,
  },
];

export function computeDefaultFitRating(node: CSNode): CandidateFitRating {
  if (node.category === 'hardware-codesign') {
    return {
      labReadiness: 'fpga-custom-hw',
      skillAlignment: 3,
      noveltySignal: 5,
    };
  }
  if (node.category === 'frontier') {
    return {
      labReadiness: 'cloud-gpu',
      skillAlignment: 3,
      noveltySignal: 5,
    };
  }
  return {
    labReadiness: 'simulation-laptop',
    skillAlignment: 4,
    noveltySignal: 4,
  };
}

export function computeCompositeFitScore(rating: CandidateFitRating): number {
  const labScore =
    LAB_READINESS_OPTIONS.find((opt) => opt.value === rating.labReadiness)
      ?.score ?? 3;
  // Weighted score on 1..5 scale: Skill Alignment 40%, Novelty Signal 30%, Lab Readiness 30%
  const weighted =
    rating.skillAlignment * 0.4 +
    rating.noveltySignal * 0.3 +
    labScore * 0.3;
  return Math.round((weighted / 5) * 100);
}

export function createInitialLockedCapstone(node: CSNode): LockedCapstoneState {
  const meta = getComparisonMeta(node);
  return {
    nodeId: node.id,
    lockedAt: new Date().toISOString(),
    teamSize: '2–3 Students',
    availableHardware: meta.hardwareRequirements,
    targetVenue: meta.targetVenue,
    advisorNotes: '',
  };
}

export function buildFourSemesterRoadmap(
  node: CSNode,
  customTargetVenue?: string
): SemesterMilestone[] {
  const blueprint = node.capstoneBlueprint;
  const meta = getComparisonMeta(node);
  const venue = customTargetVenue?.trim() || meta.targetVenue;

  const techList =
    blueprint?.techStack && blueprint.techStack.length > 0
      ? blueprint.techStack
      : ['Rust / TypeScript', 'Benchmark Harness'];
  const primaryTech = techList.slice(0, 2).join(' + ');
  const prereqs =
    blueprint?.prerequisites && blueprint.prerequisites.length > 0
      ? blueprint.prerequisites
      : ['Systems Architecture', 'Empirical Benchmarking'];
  const metrics =
    blueprint?.metrics && blueprint.metrics.length > 0
      ? blueprint.metrics
      : ['Quantitative latency/throughput or accuracy improvement over baseline'];
  const papers = (node.papers ?? []).filter(
    (p) => Boolean(p?.title) && Boolean(p?.arxivId)
  );

  const paperChecklist =
    papers.length > 0
      ? papers.map((p) => {
          const ref = formatPaperReference(p.arxivId);
          return `Annotate "${p.title}" (${p.year}, ${ref.badgeText}) and map its core assumptions against ${node.label}.`;
        })
      : [
          `Compile a 5-paper seminal reading matrix covering ${node.label} bottlenecks.`,
        ];

  return [
    {
      semester: 'Semester 1',
      phaseTitle: 'Literature Grounding & Baseline Reproduction',
      objective:
        'Validate the core research gap empirically by reproducing a reference baseline and instrumenting the target bottleneck.',
      tasks: [
        ...paperChecklist,
        `Discharge foundational theory in ${prereqs.join(', ')} with weekly advisor reading notes.`,
        `Build a deterministic benchmarking harness in ${primaryTech} to measure the baseline on: ${metrics[0]}.`,
      ],
      exitGate:
        'Reproducible baseline repository + quantified bottleneck profile matching published numbers.',
    },
    {
      semester: 'Semester 2',
      phaseTitle: 'Core Prototype v1 & Correctness',
      objective: `Engineer the first end-to-end working prototype of "${blueprint?.title ?? node.label}" resolving the core failure mode.`,
      tasks: [
        `Implement core architecture across ${techList.join(', ')} addressing: ${blueprint?.problemStatement ?? node.summary}`,
        'Establish automated unit, invariant, and regression test suites ensuring functional equivalence against the Semester 1 baseline.',
        'Deliver an internal mid-year design review comparing v1 prototype latency/overhead against theoretical bounds.',
      ],
      exitGate:
        'End-to-end v1 prototype passing all functional correctness and invariant checks.',
    },
    {
      semester: 'Semester 3',
      phaseTitle: 'Optimization, Ablations & Stress Testing',
      objective:
        'Drive quantitative improvements across all target metrics and characterize edge-case failure behavior.',
      tasks: [
        ...metrics.map((m) => `Benchmark and tune system to satisfy target metric: ${m}`),
        'Run systematic ablation studies isolating each architectural contribution vs. baseline variants.',
        `Execute adversarial stress tests (${meta.hardwareRequirements}) across scale, fault, and tail-load regimes.`,
      ],
      exitGate:
        'Complete evaluation dataset with statistically bounded variance across all target metrics.',
    },
    {
      semester: 'Semester 4',
      phaseTitle: 'Artifact Packaging & Publication',
      objective: `Finalize reproducible open-source artifacts and submit the manuscript targeting ${venue}.`,
      tasks: [
        'Package one-command reproduction scripts, pinned environments, and raw benchmark trace logs.',
        `Draft full paper (Abstract, Motivation, Design, Implementation, Evaluation, Related Work) formatted for ${venue}.`,
        'Conduct dry-run defense presentation and publish open-source repository with artifact badge checklist.',
      ],
      exitGate: `Camera-ready capstone thesis + reproducible artifact submitted to ${venue}.`,
    },
  ];
}

export function buildFeasibilityAudit(params: {
  node: CSNode;
  lockedState: LockedCapstoneState;
  fitRating?: CandidateFitRating;
}): FeasibilityAudit {
  const { node, lockedState, fitRating } = params;
  const rating = fitRating ?? computeDefaultFitRating(node);
  const blueprint = node.capstoneBlueprint;
  const difficulty = blueprint?.difficulty ?? 'High';
  const prereqs = blueprint?.prerequisites ?? [];
  const meta = getComparisonMeta(node);
  const hwText = (lockedState.availableHardware || '').toLowerCase();
  const venue = lockedState.targetVenue.trim() || meta.targetVenue;

  const riskFlags: string[] = [];

  // 1. Hardware / Lab Readiness Mismatch
  const mentionsCommodityOnly =
    /\b(laptop|commodity|cpu only|macbook|none|browser|sim only|simulation only)\b/i.test(
      hwText
    ) &&
    !/\b(fpga|asic|xilinx|lattice|morello|rtx|a100|h100|gpu|oscilloscope|logic analyzer|cluster|bare-metal|nvme)\b/i.test(
      hwText
    );

  if (
    (rating.labReadiness === 'fpga-custom-hw' ||
      node.category === 'hardware-codesign') &&
    mentionsCommodityOnly
  ) {
    riskFlags.push(
      `Lab Mismatch (CRITICAL): Topic expects "${meta.hardwareRequirements}" / FPGA or silicon instrumentation, but available hardware is listed as "${lockedState.availableHardware || 'commodity laptop/simulation'}". Without physical board or cycle-accurate simulator access by Semester 1 Week 4, physical claims will fail verification.`
    );
  } else if (
    rating.labReadiness === 'simulation-laptop' &&
    (node.category === 'hardware-codesign' || difficulty === 'Research-Grade')
  ) {
    riskFlags.push(
      'Simulation-Only Boundary: Execution relies on commodity laptop / software simulation; thesis claims must be strictly scoped to cycle-accurate models or emulated traces rather than physical silicon/cluster wall-clock numbers.'
    );
  }

  // 2. Difficulty vs. 4-Semester Timeline Compression
  if (difficulty === 'Research-Grade') {
    riskFlags.push(
      'Timeline Compression (Research-Grade): Achieving reproducible baselines + novel deltas + full artifact packaging in 4 semesters leaves zero buffer for custom dataset curation or tool-chain bring-up slips.'
    );
  } else if (difficulty === 'High') {
    riskFlags.push(
      'Execution Risk (High): Systems integration and debugging typically consume 2x planned hours; lock baseline freeze before Semester 1 finals.'
    );
  }

  // 3. Team Skill Alignment & Prerequisite Load
  if (rating.skillAlignment <= 2) {
    riskFlags.push(
      `Critical Skill Deficit (${rating.skillAlignment}/5): Team lacks core background in ${prereqs.join(', ') || node.label}. Budget 4–6 weeks of structured Semester 1 bootcamps before writing prototype code.`
    );
  } else if (rating.skillAlignment === 3 && prereqs.length >= 3) {
    riskFlags.push(
      `Prerequisite Ramp-Up (Skill ${rating.skillAlignment}/5): ${prereqs.length} distinct theory pillars (${prereqs.join(', ')}) must be mastered concurrently during Semester 1.`
    );
  }

  // 4. Novelty / Venue Ambition Check
  if (rating.noveltySignal <= 2) {
    riskFlags.push(
      `Low Novelty Signal (${rating.noveltySignal}/5): Current framing risks incrementalism for ${venue}; sharpen into a rigorous negative-result characterization or open systems artifact.`
    );
  }

  // 5. Literature Grounding Check
  if (!node.papers || node.papers.length === 0) {
    riskFlags.push(
      'Unanchored Literature: Zero preprints attached; Semester 1 Week 1–2 must establish >= 5 peer-reviewed baseline references before locking scope.'
    );
  }

  const killCriteria: string[] = [
    `Semester 1 Go/No-Go (Week 10): If the reference baseline cannot be reproduced end-to-end or required lab hardware ("${meta.hardwareRequirements}") is unavailable, pivot immediately to the pure simulation / analytical sub-scope.`,
    `Semester 2 Go/No-Go (Mid-Point): If Core Prototype v1 fails basic correctness/invariant tests or incurs >3x unmitigable overhead vs. baseline, strip secondary features and freeze minimal viable kernel.`,
    `Semester 3 Go/No-Go (Evaluation): If ablations fail to beat the baseline on "${blueprint?.metrics?.[0] ?? 'primary metric'}", reframe the manuscript around root-cause bottleneck characterization targeting ${venue}.`,
  ];

  const hasCritical = riskFlags.some((f) => f.includes('CRITICAL'));
  const verdict: FeasibilityAudit['verdict'] =
    hasCritical || riskFlags.length >= 3
      ? 'HIGH RISK'
      : riskFlags.length >= 1
        ? 'ELEVATED RISK'
        : 'FEASIBLE';

  const verdictSummary =
    verdict === 'HIGH RISK'
      ? 'Scope reduction or lab access remediation required before Semester 1 commitment.'
      : verdict === 'ELEVATED RISK'
        ? 'Achievable in 4 semesters only with strict Semester 1 baseline freeze and milestone gates.'
        : 'Well-matched to team skills, lab readiness, and 4-semester timeline.';

  return {
    verdict,
    verdictSummary,
    riskFlags,
    killCriteria,
  };
}

export function buildCapstoneCharterMarkdown(params: {
  node: CSNode;
  ancestors: CSNode[];
  lockedState: LockedCapstoneState;
  fitRating?: CandidateFitRating;
}): string {
  const { node, ancestors, lockedState, fitRating } = params;
  const blueprint = node.capstoneBlueprint;
  const theme = CATEGORY_THEMES[node.category] ?? CATEGORY_THEMES.frontier;
  const meta = getComparisonMeta(node);
  const pathStr =
    ancestors.filter((a) => Boolean(a?.label)).map((a) => a.label).join(' > ') ||
    node.label;
  const venue = lockedState.targetVenue.trim() || meta.targetVenue;
  const hardware = lockedState.availableHardware.trim() || meta.hardwareRequirements;
  const roadmap = buildFourSemesterRoadmap(node, venue);

  const rating = fitRating ?? computeDefaultFitRating(node);
  const compositeScore = computeCompositeFitScore(rating);
  const audit = buildFeasibilityAudit({ node, lockedState, fitRating: rating });
  const novelty = computeNoveltyProfile(node);
  const labLabel =
    LAB_READINESS_OPTIONS.find((opt) => opt.value === rating.labReadiness)
      ?.label ?? rating.labReadiness;

  const lines: string[] = [
    `# 2-Year Capstone Research Charter: ${blueprint?.title ?? node.label}`,
    '',
    `**Locked Topic Node:** ${node.label}  `,
    `**Ontology Path:** ${pathStr}  `,
    `**Domain Category:** ${theme.label} (\`${node.category}\`)  `,
    `**Difficulty:** ${blueprint?.difficulty ?? 'High'}  `,
    `**Team Size:** ${lockedState.teamSize || '2–3 Students'}  `,
    `**Available Hardware / Lab:** ${hardware}  `,
    `**Target Publication Venue:** ${venue}  `,
    `**Composite Fit Score:** ${compositeScore}/100 (Lab: ${labLabel}, Skill: ${rating.skillAlignment}/5, Novelty: ${rating.noveltySignal}/5)  `,
    `**Frontier Novelty & Velocity:** ${novelty.score}/100 (${novelty.tier} — ${novelty.rationale})  `,
    `**Locked Date:** ${lockedState.lockedAt.slice(0, 10)}`,
    '',
  ];

  if (lockedState.advisorNotes.trim()) {
    lines.push(
      '## Advisor & Team Notes',
      '',
      lockedState.advisorNotes.trim(),
      ''
    );
  }

  lines.push(
    '---',
    '',
    '## Core Research Bottleneck',
    '',
    node.summary,
    '',
    `**Problem Statement:** ${blueprint?.problemStatement ?? node.summary}`,
    '',
    '## Quantitative Success Metrics',
    '',
    ...(blueprint?.metrics ?? ['Reproducible empirical improvement over baseline']).map(
      (m) => `- [ ] ${m}`
    ),
    '',
    '## 4-Semester Capstone Execution Plan',
    ''
  );

  for (const sem of roadmap) {
    lines.push(
      `### ${sem.semester}: ${sem.phaseTitle}`,
      '',
      `*Objective:* ${sem.objective}`,
      '',
      ...sem.tasks.map((t) => `- [ ] ${t}`),
      '',
      `**Exit Gate:** ${sem.exitGate}`,
      ''
    );
  }

  lines.push(
    '## Risks, Kill Criteria & Feasibility Check',
    '',
    `**Feasibility Verdict:** \`${audit.verdict}\` — ${audit.verdictSummary}`,
    '',
    '### Identified Feasibility Risks'
  );

  if (audit.riskFlags.length > 0) {
    for (const flag of audit.riskFlags) {
      lines.push(`- ${flag}`);
    }
  } else {
    lines.push('- No critical hardware or skill mismatches flagged under current team profile.');
  }

  lines.push(
    '',
    '### Mandatory Go / No-Go Kill Criteria',
    ...audit.killCriteria.map((criterion) => `- [ ] ${criterion}`),
    '',
    '## Grounded Literature References',
    ''
  );
  const papers = (node.papers ?? []).filter(
    (p) => Boolean(p?.title) && Boolean(p?.arxivId)
  );
  if (papers.length > 0) {
    for (const p of papers) {
      const ref = formatPaperReference(p.arxivId);
      lines.push(`- **${p.title}** (${p.year}) — [${ref.badgeText}](${ref.href})`);
    }
  } else {
    lines.push('- *No external preprints attached yet.*');
  }

  lines.push(
    '',
    '---',
    '',
    '*Citation & Metadata Attribution: Bibliographic records (titles, publication years, and arXiv/DOI/OpenAlex links) are sourced via [arXiv API](https://arxiv.org/), [OpenAlex (CC0)](https://openalex.org/), and [CrossRef](https://www.crossref.org/). Rights remain with original authors and publishers.*'
  );
  lines.push('');
  return lines.join('\n');
}
