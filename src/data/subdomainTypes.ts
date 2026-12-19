import type { CapstoneBlueprint, CSNode, NodeCategory } from '@/types/taxonomy';

export interface SubdomainItemSpec {
  id: string;
  label: string;
  category: NodeCategory;
  summary: string;
  title: string;
  difficulty: CapstoneBlueprint['difficulty'];
  prerequisites: string[];
  metrics: string[];
  techStack: string[];
  problemStatement: string;
  hardwareRequirements: string;
  targetVenue: string;
}

export interface SubdomainGroupSpec {
  parentId: string;
  items: SubdomainItemSpec[];
}

export function materializeSubdomainGroups(groups: SubdomainGroupSpec[]): {
  nodes: CSNode[];
  meta: Record<string, { hardwareRequirements: string; targetVenue: string }>;
} {
  const nodes: CSNode[] = [];
  const meta: Record<string, { hardwareRequirements: string; targetVenue: string }> = {};

  for (const group of groups) {
    for (const item of group.items) {
      nodes.push({
        id: item.id,
        parentId: group.parentId,
        label: item.label,
        category: item.category,
        depth: 2,
        hasChildren: false,
        summary: item.summary,
        capstoneBlueprint: {
          title: item.title,
          difficulty: item.difficulty,
          prerequisites: item.prerequisites,
          metrics: item.metrics,
          techStack: item.techStack,
          problemStatement: item.problemStatement,
        },
      });
      meta[item.id] = {
        hardwareRequirements: item.hardwareRequirements,
        targetVenue: item.targetVenue,
      };
    }
  }

  return { nodes, meta };
}
