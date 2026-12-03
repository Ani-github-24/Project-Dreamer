import type { CSNode as PrismaCSNode } from '@prisma/client';
import type { CSNode, CapstoneBlueprint, NodeCategory } from '@/types/taxonomy';

const VALID_CATEGORIES = new Set<NodeCategory>([
  'mainstream',
  'frontier',
  'hardware-codesign',
]);

export function normalizeCategory(value: string): NodeCategory {
  if (VALID_CATEGORIES.has(value as NodeCategory)) {
    return value as NodeCategory;
  }
  return 'frontier';
}

export function mapDbRowToCSNode(row: PrismaCSNode): CSNode {
  let capstoneBlueprint: CapstoneBlueprint | undefined;
  if (row.blueprintJson) {
    try {
      capstoneBlueprint = JSON.parse(row.blueprintJson) as CapstoneBlueprint;
    } catch {
      capstoneBlueprint = undefined;
    }
  }

  let papers: CSNode['papers'] | undefined;
  if (row.papersJson) {
    try {
      const parsed: unknown = JSON.parse(row.papersJson);
      if (Array.isArray(parsed)) {
        papers = parsed as CSNode['papers'];
      }
    } catch {
      papers = undefined;
    }
  }

  return {
    id: row.id,
    parentId: row.parentId,
    label: row.label,
    category: normalizeCategory(row.category),
    depth: row.depth,
    hasChildren: row.hasChildren,
    summary: row.summary,
    ...(capstoneBlueprint ? { capstoneBlueprint } : {}),
    ...(papers ? { papers } : {}),
    isAiGenerated: row.isAiGenerated,
  };
}
