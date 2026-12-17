import type { CSNode } from '@/types/taxonomy';

export type NoveltyTier =
  | 'Emerging Frontier'
  | 'Active Growth'
  | 'Mature / Crowded'
  | 'Unverified / Sparse Corpus';

export interface YearBucket {
  label: string;
  count: number;
}

export interface NoveltyProfile {
  score: number;
  tier: NoveltyTier;
  signalBasis: 'corpus-derived' | 'structural-estimate';
  paperCount: number;
  yearsAnalyzed: number[];
  recentSharePct: number;
  yearBuckets: YearBucket[];
  rationale: string;
}

const DEFAULT_REFERENCE_YEAR = 2026;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function buildYearBuckets(years: number[], refYear: number): YearBucket[] {
  const b1 = years.filter((y) => y <= refYear - 7).length; // e.g. <= 2019
  const b2 = years.filter((y) => y >= refYear - 6 && y <= refYear - 4).length; // 2020-2022
  const b3 = years.filter((y) => y >= refYear - 3 && y <= refYear - 2).length; // 2023-2024
  const b4 = years.filter((y) => y >= refYear - 1).length; // 2025+

  return [
    { label: `≤${refYear - 7}`, count: b1 },
    { label: `${refYear - 6}–${refYear - 4}`, count: b2 },
    { label: `${refYear - 3}–${refYear - 2}`, count: b3 },
    { label: `${refYear - 1}+`, count: b4 },
  ];
}

/**
 * Computes a transparent, deterministic Frontier Novelty Score (0-100) from
 * attached paper publication years + structural taxonomy signals without
 * fabricating citation counts or fake corpus sizes.
 */
export function computeNoveltyProfile(
  node: CSNode,
  referenceYear = DEFAULT_REFERENCE_YEAR
): NoveltyProfile {
  const validPapers = (node.papers ?? []).filter(
    (p) => Boolean(p?.arxivId) && Number.isFinite(p?.year)
  );
  const yearsAnalyzed = validPapers
    .map((p) => p.year)
    .sort((a, b) => a - b);
  const yearBuckets = buildYearBuckets(yearsAnalyzed, referenceYear);

  // Structural-only branch when 0 papers are attached
  if (validPapers.length === 0) {
    const categoryBase =
      node.category === 'frontier'
        ? 66
        : node.category === 'hardware-codesign'
          ? 62
          : 44;
    const depthBonus = Math.min(node.depth * 3, 12);
    const aiBonus = node.isAiGenerated ? 6 : 0;
    const score = clamp(categoryBase + depthBonus + aiBonus, 0, 100);

    return {
      score,
      tier: 'Unverified / Sparse Corpus',
      signalBasis: 'structural-estimate',
      paperCount: 0,
      yearsAnalyzed: [],
      recentSharePct: 0,
      yearBuckets,
      rationale: `Sparse corpus (0 indexed papers); score ${score}/100 reflects structural category (${node.category}) and depth (${node.depth}) only.`,
    };
  }

  // Corpus-derived publication velocity
  let recencySum = 0;
  let recentCount = 0;

  for (const year of yearsAnalyzed) {
    const age = Math.max(0, referenceYear - year);
    if (age <= 3) recentCount += 1;

    if (age <= 1) recencySum += 94;
    else if (age <= 2) recencySum += 86;
    else if (age <= 3) recencySum += 76;
    else if (age <= 5) recencySum += 62;
    else if (age <= 7) recencySum += 46;
    else recencySum += 32;
  }

  const avgRecency = recencySum / yearsAnalyzed.length;
  const maxYear = yearsAnalyzed[yearsAnalyzed.length - 1];
  const latestAge = Math.max(0, referenceYear - maxYear);
  const latestMomentumBonus = latestAge <= 1 ? 8 : latestAge <= 3 ? 4 : 0;

  const categoryAdjustment =
    node.category === 'frontier'
      ? 7
      : node.category === 'hardware-codesign'
        ? 5
        : -4;
  const depthBonus = Math.min(node.depth * 1.5, 6);
  const aiBonus = node.isAiGenerated ? 4 : 0;

  const score = clamp(
    Math.round(
      avgRecency + latestMomentumBonus + categoryAdjustment + depthBonus + aiBonus
    ),
    0,
    100
  );

  const recentSharePct = Math.round((recentCount / yearsAnalyzed.length) * 100);

  let tier: NoveltyTier;
  if (score >= 76) tier = 'Emerging Frontier';
  else if (score >= 55) tier = 'Active Growth';
  else tier = 'Mature / Crowded';

  const corpusNote =
    yearsAnalyzed.length < 3
      ? `Small sample (${yearsAnalyzed.length} indexed ${yearsAnalyzed.length === 1 ? 'paper' : 'papers'}: ${yearsAnalyzed.join(', ')})`
      : `${yearsAnalyzed.length} indexed papers (${yearsAnalyzed[0]}–${maxYear})`;

  return {
    score,
    tier,
    signalBasis: 'corpus-derived',
    paperCount: yearsAnalyzed.length,
    yearsAnalyzed,
    recentSharePct,
    yearBuckets,
    rationale: `${corpusNote}; ${recentSharePct}% published within last 3 years (${referenceYear - 3}–${referenceYear}).`,
  };
}
