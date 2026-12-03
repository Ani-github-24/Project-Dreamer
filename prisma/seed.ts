import { PrismaClient } from '@prisma/client';
import { SEED_ONTOLOGY } from '../src/data/seedOntology';

const prisma = new PrismaClient();

export async function seedOntologyDatabase(client: PrismaClient = prisma) {
  // Insert parents before children (ordered by depth ascending)
  const ordered = [...SEED_ONTOLOGY].sort((a, b) => a.depth - b.depth);

  for (const node of ordered) {
    await client.cSNode.upsert({
      where: { id: node.id },
      update: {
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
}

async function main() {
  await seedOntologyDatabase(prisma);
  const total = await prisma.cSNode.count();
  console.log(`Seeded Project Dreamer ontology (${total} total nodes in SQLite).`);
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
