export type NodeCategory = 'mainstream' | 'frontier' | 'hardware-codesign';

export interface CapstoneBlueprint {
  title: string;
  difficulty: 'Moderate' | 'High' | 'Research-Grade';
  prerequisites: string[];
  metrics: string[];
  techStack: string[];
  problemStatement: string;
}

export interface CSNode {
  id: string;
  parentId: string | null;
  label: string;
  category: NodeCategory;
  depth: number;
  hasChildren: boolean;
  summary: string;
  capstoneBlueprint?: CapstoneBlueprint;
  papers?: { title: string; arxivId: string; year: number }[];
  isAiGenerated?: boolean;
}
