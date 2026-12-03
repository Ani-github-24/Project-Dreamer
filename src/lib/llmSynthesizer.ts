import type { CSNode } from '@/types/taxonomy';
import type { ArxivPaper } from '@/lib/arxivClient';
import {
  buildExpansionPrompts,
  buildGroundedFallbackChildren,
  callGeminiStructuredEndpoint,
  callOpenAIStructuredEndpoint,
  normalizeAndValidateChildren,
  type SynthesisMode,
  type SynthesisResult,
} from '@/lib/expansionCore';

export type { SynthesizedChildNode, SynthesisMode, SynthesisResult } from '@/lib/expansionCore';

export function getActiveSynthesisMode(): SynthesisMode {
  if (process.env.OPENAI_API_KEY?.trim()) return 'openai-structured';
  if (process.env.GEMINI_API_KEY?.trim()) return 'gemini-structured';
  return 'arxiv-grounded-fallback';
}

export async function synthesizeSubNodes(
  targetNode: CSNode,
  ancestors: CSNode[],
  arxivPapers: ArxivPaper[]
): Promise<SynthesisResult> {
  const { systemPrompt, userPrompt } = buildExpansionPrompts(
    targetNode,
    ancestors,
    arxivPapers
  );

  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  if (openAiKey) {
    const payload = await callOpenAIStructuredEndpoint({
      apiKey: openAiKey,
      baseUrl: process.env.OPENAI_BASE_URL,
      model: process.env.OPENAI_MODEL,
      systemPrompt,
      userPrompt,
    });
    return {
      children: normalizeAndValidateChildren(payload, arxivPapers),
      mode: 'openai-structured',
    };
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    const payload = await callGeminiStructuredEndpoint({
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL,
      systemPrompt,
      userPrompt,
    });
    return {
      children: normalizeAndValidateChildren(payload, arxivPapers),
      mode: 'gemini-structured',
    };
  }

  return {
    children: buildGroundedFallbackChildren(targetNode, arxivPapers),
    mode: 'arxiv-grounded-fallback',
  };
}
