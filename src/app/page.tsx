import { OrbitalCanvas } from '@/components/OrbitalCanvas';
import { prisma } from '@/lib/prisma';
import { mapDbRowToCSNode } from '@/lib/nodeMapper';
import { SEED_ONTOLOGY } from '@/data/seedOntology';
import type { CSNode } from '@/types/taxonomy';

export const dynamic = 'force-dynamic';

async function loadInitialGraph(): Promise<CSNode[]> {
  try {
    let rows = await prisma.cSNode.findMany({
      orderBy: [{ depth: 'asc' }, { label: 'asc' }],
    });

    if (rows.length === 0) {
      const orderedSeed = [...SEED_ONTOLOGY].sort((a, b) => a.depth - b.depth);
      for (const node of orderedSeed) {
        await prisma.cSNode.upsert({
          where: { id: node.id },
          update: {},
          create: {
            id: node.id,
            parentId: node.parentId,
            label: node.label,
            category: node.category,
            depth: node.depth,
            hasChildren: node.hasChildren,
            summary: node.summary,
            blueprintJson: node.capstoneBlueprint
              ? JSON.stringify(node.capstoneBlueprint)
              : null,
            papersJson: node.papers ? JSON.stringify(node.papers) : null,
            isAiGenerated: false,
          },
        });
      }

      rows = await prisma.cSNode.findMany({
        orderBy: [{ depth: 'asc' }, { label: 'asc' }],
      });
    }

    return rows.map(mapDbRowToCSNode);
  } catch (error) {
    console.warn('Database unavailable during render, falling back to SEED_ONTOLOGY:', error);
    return SEED_ONTOLOGY;
  }
}

export default async function Home() {
  const initialNodes = await loadInitialGraph();
  return <OrbitalCanvas initialNodes={initialNodes} />;
}
