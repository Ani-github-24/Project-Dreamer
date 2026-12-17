import type { CSNode } from '@/types/taxonomy';
import {
  callGeminiStructuredEndpoint,
  callOpenAIStructuredEndpoint,
} from '@/lib/expansionCore';
import type { ByokSettings } from '@/lib/browserGraphStore';
import { z } from 'zod';

export interface SemanticSearchResult {
  node: CSNode;
  similarityPct: number;
  matchedConcepts: string[];
  ancestors: CSNode[];
  matchKind: 'hybrid' | 'semantic' | 'exact';
}

interface IndexedDocument {
  node: CSNode;
  ancestors: CSNode[];
  rawSearchableLower: string;
  weights: Map<string, number>;
  norm: number;
}

export interface SemanticSearchIndex {
  docs: IndexedDocument[];
  idf: Map<string, number>;
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'into',
  'that',
  'this',
  'using',
  'over',
  'under',
  'via',
  'based',
  'across',
  'only',
  'more',
  'than',
  'are',
  'was',
  'were',
  'how',
  'what',
  'which',
  'when',
  'where',
  'plus',
]);

/**
 * Bidirectional CS concept bridges enabling zero-API cross-domain semantic retrieval
 * (e.g., "compilers + biology", "eBPF + satellite networking", "memory disaggregation + ML").
 */
const CONCEPT_CLUSTERS: string[][] = [
  [
    'biology',
    'bio',
    'biocomputing',
    'dna',
    'oligo',
    'nanopore',
    'sequencing',
    'indel',
    'primer',
    'molecular',
    'fountain',
  ],
  [
    'compiler',
    'compilers',
    'mlir',
    'llvm',
    'lowering',
    'ir',
    'dialect',
    'superoptimizer',
    'superoptimization',
    'peephole',
    'cegis',
    'dsl',
    'codegen',
    'codec',
    'synthesis',
    'encoding',
  ],
  [
    'ebpf',
    'bpf',
    'kernel',
    'linux',
    'os',
    'scheduler',
    'sched',
    'sched_ext',
    'io_uring',
    'thermal',
    'governor',
    'telemetry',
    'microkernel',
    'syscall',
  ],
  [
    'satellite',
    'space',
    'orbital',
    'leo',
    'non-terrestrial',
    'networking',
    'network',
    'multipath',
    'quic',
    'tcp',
    'handover',
    'transport',
    'congestion',
    'packet',
    'latency',
  ],
  [
    'memory',
    'disaggregation',
    'disaggregated',
    'dram',
    'cxl',
    'reram',
    'sram',
    'hbm',
    'paging',
    'pager',
    'cache',
    'storage',
    'nvm',
    'in-memory',
    'crossbar',
  ],
  [
    'ml',
    'ai',
    'neural',
    'deep',
    'learning',
    'tensor',
    'sparse',
    'spiking',
    'neuromorphic',
    'snn',
    'gaussian',
    'splatting',
    'inference',
    'vector',
    'hnsw',
    'crossbar',
  ],
  [
    'formal',
    'verification',
    'verify',
    'verified',
    'proof',
    'smt',
    'z3',
    'invariant',
    'safety',
    'capability',
    'sel4',
    'cheri',
    'reversible',
    'toffoli',
    'constant-time',
    'rust',
  ],
  [
    'crypto',
    'cryptography',
    'zk',
    'zk-snark',
    'snark',
    'fhe',
    'security',
    'fuzzing',
    'fuzzer',
    'libafl',
    'vulnerability',
    'attestation',
    'enclave',
    'privacy',
  ],
  [
    'graphics',
    'rendering',
    '3d',
    '3dgs',
    'webgpu',
    'shader',
    'display',
    'oled',
    'ltpo',
    'tcon',
    'topology',
    'topological',
    'homology',
    'geometry',
    'spatial',
  ],
  [
    'distributed',
    'consensus',
    'crdt',
    'delta-crdt',
    'local-first',
    'replication',
    'fault',
    'simulation',
    'deterministic',
    'partition',
  ],
];

const CONCEPT_NEIGHBORS = new Map<string, string[]>();
for (const cluster of CONCEPT_CLUSTERS) {
  for (const term of cluster) {
    const existing = CONCEPT_NEIGHBORS.get(term) ?? [];
    for (const neighbor of cluster) {
      if (neighbor !== term && !existing.includes(neighbor)) {
        existing.push(neighbor);
      }
    }
    CONCEPT_NEIGHBORS.set(term, existing);
  }
}

function lightStem(token: string): string {
  if (token.length <= 4) return token;
  if (token.endsWith('ies') && token.length > 5) return `${token.slice(0, -3)}y`;
  if (token.endsWith('ing') && token.length > 6) return token.slice(0, -3);
  if (token.endsWith('ed') && token.length > 5) return token.slice(0, -2);
  if (token.endsWith('es') && token.length > 5) return token.slice(0, -2);
  if (token.endsWith('s') && !token.endsWith('ss') && token.length > 4) {
    return token.slice(0, -1);
  }
  return token;
}

function tokenizeWords(text: string): string[] {
  const matches = text.toLowerCase().match(/[a-z0-9_+-]+/g) ?? [];
  const out: string[] = [];
  for (const raw of matches) {
    const cleaned = raw.replace(/^[_+-]+|[_+-]+$/g, '');
    if (cleaned.length < 2 || STOP_WORDS.has(cleaned)) continue;
    out.push(cleaned);
    const stemmed = lightStem(cleaned);
    if (stemmed !== cleaned && stemmed.length >= 2) {
      out.push(stemmed);
    }
    // Split compound tokens like delta-crdt or zk-snark
    if (cleaned.includes('-') || cleaned.includes('_')) {
      for (const part of cleaned.split(/[-_]+/)) {
        if (part.length >= 2 && !STOP_WORDS.has(part)) {
          out.push(part);
        }
      }
    }
  }
  return out;
}

function addWeightedTerms(
  target: Map<string, number>,
  text: string,
  weight: number,
  includeTrigrams = false
): void {
  const tokens = tokenizeWords(text);
  for (const tok of tokens) {
    target.set(tok, (target.get(tok) ?? 0) + weight);
    if (includeTrigrams && tok.length >= 4) {
      for (let i = 0; i <= tok.length - 3; i += 1) {
        const tri = `#${tok.slice(i, i + 3)}`;
        target.set(tri, (target.get(tri) ?? 0) + weight * 0.22);
      }
    }
  }
}

export function buildSemanticIndex(
  nodes: CSNode[],
  getAncestors: (nodeId: string) => CSNode[]
): SemanticSearchIndex {
  const df = new Map<string, number>();
  const rawDocs = nodes.map((node) => {
    const ancestors = getAncestors(node.id);
    const ancestorLabels = ancestors.map((a) => a.label).join(' ');
    const tf = new Map<string, number>();

    addWeightedTerms(tf, node.label, 3.0, true);
    addWeightedTerms(tf, node.category.replace('-', ' '), 1.1, false);
    addWeightedTerms(tf, ancestorLabels, 1.5, false);
    addWeightedTerms(tf, node.summary, 1.35, true);

    if (node.capstoneBlueprint) {
      addWeightedTerms(tf, node.capstoneBlueprint.title, 2.2, true);
      addWeightedTerms(tf, node.capstoneBlueprint.problemStatement, 1.3, false);
      addWeightedTerms(tf, node.capstoneBlueprint.techStack.join(' '), 2.0, true);
      addWeightedTerms(
        tf,
        node.capstoneBlueprint.prerequisites.join(' '),
        1.8,
        false
      );
      addWeightedTerms(tf, node.capstoneBlueprint.metrics.join(' '), 1.0, false);
    }

    if (node.papers) {
      for (const p of node.papers) {
        addWeightedTerms(tf, `${p.title} ${p.arxivId}`, 1.15, false);
      }
    }

    for (const term of tf.keys()) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }

    const rawSearchableLower = [
      node.label,
      ancestorLabels,
      node.summary,
      node.capstoneBlueprint?.title ?? '',
      node.capstoneBlueprint?.problemStatement ?? '',
      ...(node.capstoneBlueprint?.techStack ?? []),
      ...(node.capstoneBlueprint?.prerequisites ?? []),
      ...(node.papers?.map((p) => `${p.title} ${p.arxivId}`) ?? []),
    ]
      .join(' ')
      .toLowerCase();

    return { node, ancestors, tf, rawSearchableLower };
  });

  const totalDocs = Math.max(rawDocs.length, 1);
  const idf = new Map<string, number>();
  for (const [term, count] of df.entries()) {
    idf.set(term, Math.log(1 + totalDocs / (1 + count)) + 0.5);
  }

  const docs: IndexedDocument[] = rawDocs.map(({ node, ancestors, tf, rawSearchableLower }) => {
    const weights = new Map<string, number>();
    let sqSum = 0;

    for (const [term, freq] of tf.entries()) {
      const w = (1 + Math.log(freq)) * (idf.get(term) ?? 1);
      weights.set(term, w);
      sqSum += w * w;
    }

    return {
      node,
      ancestors,
      rawSearchableLower,
      weights,
      norm: Math.sqrt(sqSum) || 1,
    };
  });

  return { docs, idf };
}

function splitQueryClauses(query: string): string[] {
  const parts = query
    .split(/[+&,]|\band\b/i)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [query.trim()];
}

function buildClauseQueryVector(
  clause: string,
  idf: Map<string, number>
): { vec: Map<string, number>; norm: number; primaryTerms: string[] } {
  const rawTerms = tokenizeWords(clause);
  const vec = new Map<string, number>();

  for (const term of rawTerms) {
    const weight = (idf.get(term) ?? 1.8) * 1.0;
    vec.set(term, Math.max(vec.get(term) ?? 0, weight));

    if (term.length >= 4) {
      for (let i = 0; i <= term.length - 3; i += 1) {
        const tri = `#${term.slice(i, i + 3)}`;
        vec.set(tri, Math.max(vec.get(tri) ?? 0, (idf.get(tri) ?? 1.1) * 0.25));
      }
    }

    const neighbors = CONCEPT_NEIGHBORS.get(term) ?? [];
    for (const neighbor of neighbors) {
      const bridgedWeight = (idf.get(neighbor) ?? 1.3) * 0.58;
      vec.set(neighbor, Math.max(vec.get(neighbor) ?? 0, bridgedWeight));
    }
  }

  let sqSum = 0;
  for (const w of vec.values()) {
    sqSum += w * w;
  }

  return { vec, norm: Math.sqrt(sqSum) || 1, primaryTerms: rawTerms };
}

function cosineDot(
  queryVec: Map<string, number>,
  queryNorm: number,
  doc: IndexedDocument
): { cosine: number; matchedTerms: string[] } {
  let dot = 0;
  const matched: string[] = [];

  for (const [term, qWeight] of queryVec.entries()) {
    const dWeight = doc.weights.get(term);
    if (dWeight !== undefined) {
      dot += qWeight * dWeight;
      if (!term.startsWith('#') && !matched.includes(term)) {
        matched.push(term);
      }
    }
  }

  return {
    cosine: dot / (queryNorm * doc.norm),
    matchedTerms: matched,
  };
}

export function searchNodesSemantic(
  index: SemanticSearchIndex,
  query: string,
  options?: {
    categoryFilter?: CSNode['category'] | 'all';
    capstonesOnly?: boolean;
    limit?: number;
  }
): SemanticSearchResult[] {
  const categoryFilter = options?.categoryFilter ?? 'all';
  const capstonesOnly = options?.capstonesOnly ?? false;
  const limit = options?.limit ?? 18;
  const trimmed = query.trim();

  const filteredDocs = index.docs.filter((doc) => {
    if (categoryFilter !== 'all' && doc.node.category !== categoryFilter) {
      return false;
    }
    if (capstonesOnly && !doc.node.capstoneBlueprint) {
      return false;
    }
    return true;
  });

  if (!trimmed) {
    return filteredDocs.slice(0, limit).map((doc) => ({
      node: doc.node,
      similarityPct: 100,
      matchedConcepts: [],
      ancestors: doc.ancestors,
      matchKind: 'exact',
    }));
  }

  const lowerQuery = trimmed.toLowerCase();
  const clauses = splitQueryClauses(trimmed);
  const clauseVectors = clauses.map((c) => buildClauseQueryVector(c, index.idf));
  const combinedQuery = buildClauseQueryVector(trimmed, index.idf);

  const scored: {
    doc: IndexedDocument;
    rawScore: number;
    matchedConcepts: string[];
    matchKind: SemanticSearchResult['matchKind'];
  }[] = [];

  for (const doc of filteredDocs) {
    const exactLabelMatch = doc.node.label.toLowerCase().includes(lowerQuery);
    const exactBodyMatch = doc.rawSearchableLower.includes(lowerQuery);
    const { cosine: overallCosine, matchedTerms } = cosineDot(
      combinedQuery.vec,
      combinedQuery.norm,
      doc
    );

    // Cross-domain coverage: count how many separate clauses ("compilers" + "biology") hit this node
    let clausesMatched = 0;
    let clauseCosineSum = 0;
    for (const cv of clauseVectors) {
      const { cosine } = cosineDot(cv.vec, cv.norm, doc);
      clauseCosineSum += cosine;
      if (cosine > 0.035) {
        clausesMatched += 1;
      }
    }

    const avgClauseCosine =
      clauseVectors.length > 0 ? clauseCosineSum / clauseVectors.length : 0;
    const coverageRatio =
      clauseVectors.length > 1 ? clausesMatched / clauseVectors.length : 1;

    let rawScore =
      overallCosine * 0.55 +
      avgClauseCosine * 0.45 +
      (clauseVectors.length > 1 ? coverageRatio * 0.16 : 0);

    if (exactLabelMatch) rawScore += 0.45;
    else if (exactBodyMatch) rawScore += 0.22;

    if (rawScore <= 0.04 && !exactBodyMatch) {
      continue;
    }

    const matchKind: SemanticSearchResult['matchKind'] = exactLabelMatch
      ? 'exact'
      : exactBodyMatch
        ? 'hybrid'
        : 'semantic';

    scored.push({
      doc,
      rawScore,
      matchedConcepts: matchedTerms.slice(0, 4),
      matchKind,
    });
  }

  scored.sort((a, b) => b.rawScore - a.rawScore);

  const maxRaw = scored[0]?.rawScore ?? 1;
  return scored.slice(0, limit).map((item) => {
    // Map relative + absolute signal cleanly into 28%..99% range
    const normalized =
      maxRaw > 0
        ? Math.min(99, Math.max(28, Math.round((item.rawScore / Math.max(maxRaw, 0.35)) * 96)))
        : 50;

    return {
      node: item.doc.node,
      similarityPct: normalized,
      matchedConcepts: item.matchedConcepts,
      ancestors: item.doc.ancestors,
      matchKind: item.matchKind,
    };
  });
}

const RerankResponseSchema = z.object({
  children: z.array(
    z.object({
      label: z.string(),
      category: z.enum(['mainstream', 'frontier', 'hardware-codesign']),
      summary: z.string(),
      capstoneBlueprint: z.object({
        title: z.string(),
        difficulty: z.enum(['Moderate', 'High', 'Research-Grade']),
        prerequisites: z.array(z.string()),
        metrics: z.array(z.string()),
        techStack: z.array(z.string()),
        problemStatement: z.string(),
      }),
      paperArxivIds: z.array(z.string()).optional(),
    })
  ),
});

/**
 * Optional BYOK LLM reranking over the top local semantic candidates.
 * Falls back cleanly to the local vector ranking on any error or missing key.
 */
export async function rerankSemanticResultsWithByok(
  query: string,
  candidates: SemanticSearchResult[],
  byok: ByokSettings
): Promise<SemanticSearchResult[]> {
  const apiKey = byok.apiKey.trim();
  if (!apiKey || candidates.length <= 1) return candidates;

  const topSlice = candidates.slice(0, 10);
  const candidateLines = topSlice
    .map(
      (c, i) =>
        `[${i}] id="${c.node.id}" label="${c.node.label}" path="${c.ancestors
          .map((a) => a.label)
          .join(' > ')}" summary="${c.node.summary}"`
    )
    .join('\n');

  const systemPrompt =
    'You are a CS research search reranker. Reorder the provided candidate node IDs by semantic relevance to the user query. Return strict JSON using the schema: place the ranked node IDs in `children[0].paperArxivIds` (as exact node id strings in descending relevance) and fill minimal placeholder strings for required fields.';
  const userPrompt = `Query: "${query}"\n\nCandidates:\n${candidateLines}`;

  try {
    const provider =
      byok.provider === 'auto'
        ? apiKey.startsWith('AIza')
          ? 'gemini'
          : 'openai'
        : byok.provider;

    const rawPayload =
      provider === 'gemini'
        ? await callGeminiStructuredEndpoint({
            apiKey,
            model: byok.model || undefined,
            systemPrompt,
            userPrompt,
            timeoutMs: 8000,
          })
        : await callOpenAIStructuredEndpoint({
            apiKey,
            baseUrl: byok.baseUrl || undefined,
            model: byok.model || undefined,
            systemPrompt,
            userPrompt,
            timeoutMs: 8000,
          });

    const parsed = RerankResponseSchema.safeParse(rawPayload);
    if (!parsed.success) return candidates;

    const rankedIds = parsed.data.children[0]?.paperArxivIds ?? [];
    if (rankedIds.length === 0) return candidates;

    const byId = new Map(candidates.map((c) => [c.node.id, c]));
    const reordered: SemanticSearchResult[] = [];
    const seen = new Set<string>();

    for (const id of rankedIds) {
      const hit = byId.get(id.trim());
      if (hit && !seen.has(hit.node.id)) {
        seen.add(hit.node.id);
        reordered.push(hit);
      }
    }
    for (const item of candidates) {
      if (!seen.has(item.node.id)) {
        reordered.push(item);
      }
    }

    return reordered;
  } catch {
    return candidates;
  }
}
