import type { CSNode } from '@/types/taxonomy';
import {
  buildExpansionPrompts,
  buildGroundedFallbackChildren,
  callGeminiStructuredEndpoint,
  callOpenAIStructuredEndpoint,
  normalizeAndValidateChildren,
  type GroundedPaperInput,
  type SynthesisMode,
} from '@/lib/expansionCore';
import { fetchBrowserAcademicPapers } from '@/lib/clientOpenAlex';
import { CSNodeSchema } from '@/lib/schemas';
import {
  saveBrowserExpandedNodes,
  type ByokSettings,
} from '@/lib/browserGraphStore';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export interface ClientExpandResult {
  parent: CSNode;
  children: CSNode[];
  papersUsed: GroundedPaperInput[];
  mode: SynthesisMode;
}

/**
 * Pure client-side expansion engine for static GitHub Pages deployments:
 * 1. Fetches CORS-friendly academic papers from OpenAlex / CrossRef
 * 2. Calls user's BYOK Gemini / OpenAI key (if provided) or OpenAlex-grounded fallback
 * 3. Validates every node with Zod and persists to IndexedDB / localStorage
 */
export async function expandNodeInBrowser(params: {
  targetNode: CSNode;
  ancestors: CSNode[];
  existingIds: Set<string>;
  byok: ByokSettings;
}): Promise<ClientExpandResult> {
  const { targetNode, ancestors, existingIds, byok } = params;
  const immediateParent =
    ancestors.length >= 2 ? ancestors[ancestors.length - 2] : null;

  const papersUsed = await fetchBrowserAcademicPapers(
    targetNode.label,
    immediateParent?.label ?? null,
    5
  );

  const { systemPrompt, userPrompt } = buildExpansionPrompts(
    targetNode,
    ancestors,
    papersUsed
  );

  let synthesizedChildren;
  let mode: SynthesisMode = 'openalex-grounded-fallback';

  const trimmedKey = byok.apiKey.trim();
  if (trimmedKey) {
    const effectiveProvider =
      byok.provider === 'auto'
        ? trimmedKey.startsWith('AIza')
          ? 'gemini'
          : 'openai'
        : byok.provider;

    if (effectiveProvider === 'gemini') {
      const payload = await callGeminiStructuredEndpoint({
        apiKey: trimmedKey,
        model: byok.model || undefined,
        systemPrompt,
        userPrompt,
      });
      synthesizedChildren = normalizeAndValidateChildren(payload, papersUsed);
      mode = 'gemini-structured';
    } else {
      const payload = await callOpenAIStructuredEndpoint({
        apiKey: trimmedKey,
        baseUrl: byok.baseUrl || undefined,
        model: byok.model || undefined,
        systemPrompt,
        userPrompt,
      });
      synthesizedChildren = normalizeAndValidateChildren(payload, papersUsed);
      mode = 'openai-structured';
    }
  } else {
    synthesizedChildren = buildGroundedFallbackChildren(targetNode, papersUsed);
    mode = 'openalex-grounded-fallback';
  }

  const usedIds = new Set(existingIds);
  const createdChildren: CSNode[] = [];

  for (let i = 0; i < synthesizedChildren.length; i += 1) {
    const child = synthesizedChildren[i];
    const baseSlug = `${targetNode.id}--${slugify(child.label) || `sub-${i + 1}`}`;
    let candidateId = baseSlug;
    let suffix = 2;
    while (usedIds.has(candidateId)) {
      candidateId = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(candidateId);

    const validatedChild = CSNodeSchema.parse({
      id: candidateId,
      parentId: targetNode.id,
      label: child.label,
      category: child.category,
      depth: targetNode.depth + 1,
      hasChildren: false,
      summary: child.summary,
      capstoneBlueprint: child.capstoneBlueprint,
      papers: child.papers,
      isAiGenerated: true,
    });

    createdChildren.push(validatedChild);
  }

  const updatedParent: CSNode = CSNodeSchema.parse({
    ...targetNode,
    hasChildren: true,
  });

  await saveBrowserExpandedNodes([updatedParent, ...createdChildren]);

  return {
    parent: updatedParent,
    children: createdChildren,
    papersUsed,
    mode,
  };
}
