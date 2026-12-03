import { z } from 'zod';
import type { CSNode } from '@/types/taxonomy';
import { getComparisonMeta } from '@/data/seedOntology';
import { CATEGORY_THEMES } from '@/lib/categoryStyles';
import { formatPaperReference } from '@/lib/paperLinks';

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

  lines.push('## Grounded Literature References', '');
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

  lines.push('');
  return lines.join('\n');
}
