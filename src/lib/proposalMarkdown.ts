import type { CSNode } from '@/types/taxonomy';
import { getComparisonMeta } from '@/data/seedOntology';
import { CATEGORY_THEMES } from '@/lib/categoryStyles';
import { formatPaperReference } from '@/lib/paperLinks';
import { computeNoveltyProfile } from '@/lib/noveltyScore';

/**
 * Generates a structured 1-page university capstone proposal Markdown document
 * from a CSNode's blueprint, ancestry path, and grounded arXiv references.
 * Defensive against empty or partial fields so no "undefined" ever leaks into output.
 */
export function buildCapstoneProposalMarkdown(
  node: CSNode,
  ancestors: CSNode[]
): string {
  const blueprint = node.capstoneBlueprint;
  if (!blueprint) {
    return `# ${node.label || 'Research Topic'}\n\n${node.summary || ''}\n`;
  }

  const theme = CATEGORY_THEMES[node.category] ?? CATEGORY_THEMES.frontier;
  const meta = getComparisonMeta(node);
  const novelty = computeNoveltyProfile(node);
  const cleanAncestors = ancestors.filter((a) => Boolean(a?.label));
  const pathStr =
    cleanAncestors.length > 0
      ? cleanAncestors.map((a) => a.label).join(' > ')
      : node.label;
  const dateStr = new Date().toISOString().slice(0, 10);

  const prerequisites = (blueprint.prerequisites ?? []).filter(Boolean);
  const techStack = (blueprint.techStack ?? []).filter(Boolean);
  const metrics = (blueprint.metrics ?? []).filter(Boolean);
  const papers = (node.papers ?? []).filter(
    (p) => Boolean(p?.title) && Boolean(p?.arxivId)
  );
  const stackSummary =
    techStack.slice(0, 2).join(' / ') || 'proposed system architecture';

  const lines: string[] = [
    `# Capstone Research Proposal: ${blueprint.title || node.label}`,
    '',
    `**Topic Domain:** ${node.label}  `,
    `**Ontology Path:** ${pathStr}  `,
    `**Research Track:** ${theme.label}  `,
    `**Difficulty Level:** ${blueprint.difficulty || 'High'}  `,
    `**Target Publication Venue:** ${meta.targetVenue}  `,
    `**Hardware / Lab Requirements:** ${meta.hardwareRequirements}  `,
    `**Frontier Novelty Signal:** ${novelty.score}/100 (${novelty.tier} — ${novelty.signalBasis})  `,
    `**Generated:** ${dateStr}`,
    '',
    '---',
    '',
    '## 1. Abstract & Core Research Bottleneck',
    '',
    `${node.summary || blueprint.problemStatement}`,
    '',
    `**Problem Statement:** ${blueprint.problemStatement || node.summary}`,
    '',
    `**Publication Velocity Context:** ${novelty.rationale}`,
    '',
    '## 2. Theoretical Prerequisites & Methodology Outline',
    '',
    '### Foundational Prerequisites',
    ...(prerequisites.length > 0
      ? prerequisites.map((req) => `- ${req}`)
      : ['- Core Computer Science & Systems Foundations']),
    '',
    '### Proposed 4-Phase Execution Plan (2-Year Capstone)',
    '1. **Literature Grounding & Baseline Reproduction:** Implement and profile the reference baseline architecture from the grounded arXiv citations below.',
    `2. **Bottleneck Instrumentation:** Quantify the primary failure mode (${node.label}) using reproducible microbenchmarks under controlled fault/scale conditions.`,
    `3. **Core System Synthesis:** Engineer the proposed ${stackSummary} prototype targeting the specified quantitative evaluation thresholds.`,
    '4. **Ablation & Artifact Evaluation:** Validate against baseline systems, document trade-offs, and prepare reproducibility artifacts for peer review.',
    '',
    '## 3. Recommended Implementation Stack',
    '',
    ...(techStack.length > 0
      ? techStack.map((tech) => `- \`${tech}\``)
      : ['- `TypeScript` / `Rust` / `Python`']),
    '',
    '## 4. Quantitative Evaluation & Success Metrics',
    '',
    ...(metrics.length > 0
      ? metrics.map((metric) => `- [ ] ${metric}`)
      : ['- [ ] Reproducible empirical validation against state-of-the-art baseline']),
    '',
    '## 5. Grounded Academic Literature (arXiv)',
    '',
  ];

  if (papers.length > 0) {
    for (const paper of papers) {
      const yearLabel = Number.isFinite(paper.year) ? paper.year : 'Preprint';
      const formatted = formatPaperReference(paper.arxivId);
      lines.push(
        `- **${paper.title}** (${yearLabel}) — [${formatted.badgeText}](${formatted.href})`
      );
    }
  } else {
    lines.push('- *No arXiv preprints attached to this node yet.*');
  }

  lines.push(
    '',
    '---',
    '',
    '*Citation & Metadata Attribution: Bibliographic references (titles, years, and canonical identifiers) are indexed via the [arXiv API](https://arxiv.org/), [OpenAlex (CC0)](https://openalex.org/), and [CrossRef](https://www.crossref.org/). All intellectual property rights in the cited works remain with their respective authors and publishers.*'
  );
  lines.push('');
  return lines.join('\n');
}
