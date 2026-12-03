import { z } from 'zod';
import type { CapstoneBlueprint, CSNode, NodeCategory } from '@/types/taxonomy';
import {
  CapstoneBlueprintSchema,
  LlmExpansionPayloadSchema,
  NodeCategorySchema,
  PaperReferenceSchema,
} from '@/lib/schemas';

export interface GroundedPaperInput {
  title: string;
  arxivId: string;
  year: number;
  abstractSnippet: string;
}

export interface SynthesizedChildNode {
  label: string;
  category: NodeCategory;
  summary: string;
  capstoneBlueprint: CapstoneBlueprint;
  papers: { title: string; arxivId: string; year: number }[];
}

export type SynthesisMode =
  | 'openai-structured'
  | 'gemini-structured'
  | 'arxiv-grounded-fallback'
  | 'openalex-grounded-fallback';

export interface SynthesisResult {
  children: SynthesizedChildNode[];
  mode: SynthesisMode;
}

export type RawLlmPayload = z.infer<typeof LlmExpansionPayloadSchema>;

export const SynthesizedChildNodeSchema = z.object({
  label: z.string().trim().min(2),
  category: NodeCategorySchema,
  summary: z.string().trim().min(8),
  capstoneBlueprint: CapstoneBlueprintSchema,
  papers: z.array(PaperReferenceSchema),
});

export const STRICT_OPENAI_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['children'],
  properties: {
    children: {
      type: 'array',
      minItems: 4,
      maxItems: 6,
      items: {
        type: 'object',
        additionalProperties: false,
        required: [
          'label',
          'category',
          'summary',
          'capstoneBlueprint',
          'paperArxivIds',
        ],
        properties: {
          label: { type: 'string' },
          category: {
            type: 'string',
            enum: ['mainstream', 'frontier', 'hardware-codesign'],
          },
          summary: { type: 'string' },
          capstoneBlueprint: {
            type: 'object',
            additionalProperties: false,
            required: [
              'title',
              'difficulty',
              'prerequisites',
              'metrics',
              'techStack',
              'problemStatement',
            ],
            properties: {
              title: { type: 'string' },
              difficulty: {
                type: 'string',
                enum: ['Moderate', 'High', 'Research-Grade'],
              },
              prerequisites: {
                type: 'array',
                minItems: 2,
                maxItems: 5,
                items: { type: 'string' },
              },
              metrics: {
                type: 'array',
                minItems: 2,
                maxItems: 4,
                items: { type: 'string' },
              },
              techStack: {
                type: 'array',
                minItems: 2,
                maxItems: 5,
                items: { type: 'string' },
              },
              problemStatement: { type: 'string' },
            },
          },
          paperArxivIds: {
            type: 'array',
            items: { type: 'string' },
          },
        },
      },
    },
  },
} as const;

export const GEMINI_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  required: ['children'],
  properties: {
    children: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: [
          'label',
          'category',
          'summary',
          'capstoneBlueprint',
          'paperArxivIds',
        ],
        properties: {
          label: { type: 'STRING' },
          category: {
            type: 'STRING',
            enum: ['mainstream', 'frontier', 'hardware-codesign'],
          },
          summary: { type: 'STRING' },
          capstoneBlueprint: {
            type: 'OBJECT',
            required: [
              'title',
              'difficulty',
              'prerequisites',
              'metrics',
              'techStack',
              'problemStatement',
            ],
            properties: {
              title: { type: 'STRING' },
              difficulty: {
                type: 'STRING',
                enum: ['Moderate', 'High', 'Research-Grade'],
              },
              prerequisites: { type: 'ARRAY', items: { type: 'STRING' } },
              metrics: { type: 'ARRAY', items: { type: 'STRING' } },
              techStack: { type: 'ARRAY', items: { type: 'STRING' } },
              problemStatement: { type: 'STRING' },
            },
          },
          paperArxivIds: { type: 'ARRAY', items: { type: 'STRING' } },
        },
      },
    },
  },
} as const;

export function buildExpansionPrompts(
  targetNode: CSNode,
  ancestors: CSNode[],
  papers: GroundedPaperInput[]
): { systemPrompt: string; userPrompt: string } {
  const pathStr = ancestors.map((a) => a.label).join(' > ');
  const papersBlock =
    papers.length > 0
      ? papers
          .map(
            (p, i) =>
              `[${i + 1}] ID: ${p.arxivId} (${p.year}) — ${p.title}\nAbstract: ${p.abstractSnippet}`
          )
          .join('\n\n')
      : 'No external literature returned for this query; synthesize strictly from domain principles and leave paperArxivIds empty.';

  const systemPrompt = [
    'You are a Principal Computer Science & Hardware Systems Researcher.',
    'Decompose the target research node into 4 to 6 mutually exclusive, deeply technical sub-components or unsolved research bottlenecks.',
    'Mix categories thoughtfully across mainstream, frontier, and hardware-codesign where appropriate.',
    'For paperArxivIds, ONLY cite exact IDs provided in the Retrieved Literature list below. Never invent or guess an ID.',
    'Each child must include a rigorous 2-year university capstone blueprint with concrete quantitative metrics and realistic tech stack.',
  ].join(' ');

  const userPrompt = [
    `Ancestor Breadcrumb Path: ${pathStr || targetNode.label}`,
    `Target Node Label: ${targetNode.label}`,
    `Target Category: ${targetNode.category}`,
    `Target Depth: ${targetNode.depth}`,
    `Target Summary: ${targetNode.summary}`,
    '',
    'Retrieved Literature:',
    papersBlock,
    '',
    'Return strict JSON with 4 to 6 mutually exclusive child sub-components/bottlenecks.',
  ].join('\n');

  return { systemPrompt, userPrompt };
}

function groundPapers(
  requestedIds: string[] | undefined,
  papers: GroundedPaperInput[],
  fallbackIndex: number
): { title: string; arxivId: string; year: number }[] {
  if (papers.length === 0) return [];

  const byId = new Map(papers.map((p) => [p.arxivId.toLowerCase(), p]));
  const matched: { title: string; arxivId: string; year: number }[] = [];

  for (const rawId of requestedIds ?? []) {
    const cleaned = rawId.replace(/^arXiv:/i, '').trim().toLowerCase();
    const found = byId.get(cleaned);
    if (found && !matched.some((m) => m.arxivId === found.arxivId)) {
      matched.push({
        title: found.title,
        arxivId: found.arxivId,
        year: found.year,
      });
    }
  }

  if (matched.length > 0) {
    return matched.slice(0, 3);
  }

  const primary = papers[fallbackIndex % papers.length];
  return [
    {
      title: primary.title,
      arxivId: primary.arxivId,
      year: primary.year,
    },
  ];
}

export function normalizeAndValidateChildren(
  payload: RawLlmPayload,
  papers: GroundedPaperInput[]
): SynthesizedChildNode[] {
  const seenLabels = new Set<string>();
  const validated: SynthesizedChildNode[] = [];

  for (let idx = 0; idx < payload.children.length; idx += 1) {
    const raw = payload.children[idx];
    let label = raw.label.trim();
    if (seenLabels.has(label.toLowerCase())) {
      label = `${label} (${idx + 1})`;
    }
    seenLabels.add(label.toLowerCase());

    const candidate: SynthesizedChildNode = {
      label,
      category: raw.category,
      summary: raw.summary.trim(),
      capstoneBlueprint: {
        title: raw.capstoneBlueprint.title.trim(),
        difficulty: raw.capstoneBlueprint.difficulty,
        prerequisites: raw.capstoneBlueprint.prerequisites.slice(0, 5),
        metrics: raw.capstoneBlueprint.metrics.slice(0, 4),
        techStack: raw.capstoneBlueprint.techStack.slice(0, 5),
        problemStatement: raw.capstoneBlueprint.problemStatement.trim(),
      },
      papers: groundPapers(raw.paperArxivIds, papers, idx),
    };

    validated.push(SynthesizedChildNodeSchema.parse(candidate));
  }

  return validated;
}

export function buildGroundedFallbackChildren(
  targetNode: CSNode,
  papers: GroundedPaperInput[]
): SynthesizedChildNode[] {
  const shortTopic = targetNode.label
    .replace(/\([^)]*\)/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 3)
    .join(' ');

  const lenses: {
    suffix: string;
    category: NodeCategory;
    difficulty: CapstoneBlueprint['difficulty'];
    focus: string;
    stack: string[];
  }[] = [
    {
      suffix: 'Runtime & Control Plane',
      category: 'mainstream',
      difficulty: 'High',
      focus: 'low-overhead runtime scheduling and tail-latency predictability',
      stack: ['Rust', 'Linux Perf / eBPF', 'Criterion Benchmarks'],
    },
    {
      suffix: 'Hardware-Aware Dataflow',
      category: 'hardware-codesign',
      difficulty: 'Research-Grade',
      focus: 'memory-hierarchy alignment, SRAM/cache reuse, and bus bandwidth bounds',
      stack: ['C++20 / CUDA', 'Verilator', 'Nsight / Hardware Counters'],
    },
    {
      suffix: 'Formal Invariant Verification',
      category: 'frontier',
      difficulty: 'Research-Grade',
      focus: 'machine-checked safety, fault resilience, and formal property bounds',
      stack: ['Rust', 'Z3 SMT Solver', 'Deterministic Fault Simulator'],
    },
    {
      suffix: 'Adaptive Compression & Encoding',
      category: 'frontier',
      difficulty: 'High',
      focus: 'information-theoretic density and noise-resilient representation',
      stack: ['Python', 'PyTorch / NumPy', 'Custom Rust Codec'],
    },
    {
      suffix: 'Telemetry & Closed-Loop Profiling',
      category: 'mainstream',
      difficulty: 'Moderate',
      focus: 'online anomaly instrumentation and reproducible evaluation harnesses',
      stack: ['TypeScript', 'Rust', 'OpenTelemetry'],
    },
  ];

  return lenses.map((lens, idx) => {
    const paper = papers[idx % Math.max(papers.length, 1)];
    const paperRef = paper ? `Grounded in ${paper.title} (${paper.year}).` : '';

    return SynthesizedChildNodeSchema.parse({
      label: `${shortTopic}: ${lens.suffix}`,
      category: lens.category,
      summary: `Decomposes ${targetNode.label} around ${lens.focus}. ${paperRef}`.trim(),
      capstoneBlueprint: {
        title: `${shortTopic} — ${lens.suffix} Prototype`,
        difficulty: lens.difficulty,
        prerequisites:
          targetNode.capstoneBlueprint?.prerequisites &&
          targetNode.capstoneBlueprint.prerequisites.length > 0
            ? targetNode.capstoneBlueprint.prerequisites
            : [
                'Systems Architecture',
                'Algorithmic Complexity',
                'Empirical Benchmarking',
              ],
        metrics: [
          `> 2x improvement on primary ${lens.suffix.toLowerCase()} bottleneck vs baseline`,
          'Reproducible artifact suite with variance < 3% across 10 runs',
        ],
        techStack: lens.stack,
        problemStatement: `Existing ${targetNode.label} pipelines treat ${lens.focus} as a static assumption rather than a first-class co-design constraint.`,
      },
      papers: paper
        ? [{ title: paper.title, arxivId: paper.arxivId, year: paper.year }]
        : [],
    });
  });
}

export async function callOpenAIStructuredEndpoint(params: {
  apiKey: string;
  baseUrl?: string;
  model?: string;
  systemPrompt: string;
  userPrompt: string;
  timeoutMs?: number;
}): Promise<RawLlmPayload> {
  const baseUrl = (
    params.baseUrl?.trim() || 'https://api.openai.com/v1'
  ).replace(/\/+$/, '');
  const model = params.model?.trim() || 'gpt-4o-mini';

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    params.timeoutMs ?? 22_000
  );

  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.apiKey.trim()}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.35,
        messages: [
          { role: 'system', content: params.systemPrompt },
          { role: 'user', content: params.userPrompt },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'cs_subnodes_expansion',
            strict: true,
            schema: STRICT_OPENAI_JSON_SCHEMA,
          },
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(
        `OpenAI API error (${res.status}): ${errText.slice(0, 240)}`
      );
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error('Empty OpenAI structured output');

    return LlmExpansionPayloadSchema.parse(JSON.parse(content));
  } finally {
    clearTimeout(timeout);
  }
}

export async function callGeminiStructuredEndpoint(params: {
  apiKey: string;
  model?: string;
  systemPrompt: string;
  userPrompt: string;
  timeoutMs?: number;
}): Promise<RawLlmPayload> {
  const model = params.model?.trim() || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(params.apiKey.trim())}`;

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    params.timeoutMs ?? 22_000
  );

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: params.systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: params.userPrompt }] }],
        generationConfig: {
          temperature: 0.35,
          responseMimeType: 'application/json',
          responseSchema: GEMINI_RESPONSE_SCHEMA,
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(
        `Gemini API error (${res.status}): ${errText.slice(0, 240)}`
      );
    }

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!content) throw new Error('Empty Gemini structured output');

    return LlmExpansionPayloadSchema.parse(JSON.parse(content));
  } finally {
    clearTimeout(timeout);
  }
}
