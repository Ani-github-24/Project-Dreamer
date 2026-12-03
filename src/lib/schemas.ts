import { z } from 'zod';

export const NodeCategorySchema = z.enum([
  'mainstream',
  'frontier',
  'hardware-codesign',
]);

export const PaperReferenceSchema = z.object({
  title: z.string().trim().min(1),
  arxivId: z.string().trim().min(1),
  year: z.number().int().min(1990).max(2100),
});

export const CapstoneBlueprintSchema = z.object({
  title: z.string().trim().min(3),
  difficulty: z.enum(['Moderate', 'High', 'Research-Grade']),
  prerequisites: z.array(z.string().trim().min(1)).min(1).max(8),
  metrics: z.array(z.string().trim().min(1)).min(1).max(6),
  techStack: z.array(z.string().trim().min(1)).min(1).max(8),
  problemStatement: z.string().trim().min(5),
});

export const CSNodeSchema = z.object({
  id: z.string().trim().min(1),
  parentId: z.string().trim().min(1).nullable(),
  label: z.string().trim().min(1),
  category: NodeCategorySchema,
  depth: z.number().int().min(0),
  hasChildren: z.boolean(),
  summary: z.string().trim().min(1),
  capstoneBlueprint: CapstoneBlueprintSchema.optional(),
  papers: z.array(PaperReferenceSchema).optional(),
  isAiGenerated: z.boolean().optional(),
});

export const RawLlmChildSchema = z.object({
  label: z.string().trim().min(2),
  category: NodeCategorySchema,
  summary: z.string().trim().min(8),
  capstoneBlueprint: CapstoneBlueprintSchema,
  paperArxivIds: z.array(z.string().trim()).optional().default([]),
});

export const LlmExpansionPayloadSchema = z.object({
  children: z.array(RawLlmChildSchema).min(4).max(6),
});

export const ExpandRequestSchema = z.object({
  nodeId: z.string().trim().min(1, 'nodeId must be a non-empty string'),
  force: z.boolean().optional().default(false),
});
