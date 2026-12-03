import { prisma } from '../src/lib/prisma';
import { mapDbRowToCSNode } from '../src/lib/nodeMapper';
import { CSNodeSchema } from '../src/lib/schemas';
import { synthesizeSubNodes } from '../src/lib/llmSynthesizer';
import { buildCapstoneProposalMarkdown } from '../src/lib/proposalMarkdown';
import {
  buildCapstoneCharterMarkdown,
  buildFourSemesterRoadmap,
  computeCompositeFitScore,
  computeDefaultFitRating,
  createInitialLockedCapstone,
} from '../src/lib/capstonePlanner';
import { computeSeededOrbitalPositions } from '../src/lib/orbitalLayout';
import { NextRequest } from 'next/server';
import { GET as expandGet, POST as expandPost } from '../src/app/api/expand/route';

async function assert(condition: boolean, message: string): Promise<void> {
  if (!condition) {
    throw new Error(`Verification failed: ${message}`);
  }
}

async function main() {
  console.log('1. Checking SQLite ontology seed across all 7 domains...');
  const allRows = await prisma.cSNode.findMany({
    orderBy: [{ depth: 'asc' }, { label: 'asc' }],
  });
  const nodes = allRows.map(mapDbRowToCSNode);
  const byId = new Map(nodes.map((n) => [n.id, n]));

  const depth1Domains = nodes.filter((n) => n.depth === 1);
  await assert(nodes.length >= 59, `Expected >= 59 nodes, found ${nodes.length}`);
  await assert(
    depth1Domains.length === 7,
    `Expected 7 top-level domains, found ${depth1Domains.length}`
  );

  let leafCount = 0;
  let minSiblingDist = Infinity;

  for (const node of nodes) {
    // Validate every node against strict Zod CSNodeSchema
    CSNodeSchema.parse(node);

    if (node.parentId) {
      const parent = byId.get(node.parentId);
      await assert(Boolean(parent), `Missing parent ${node.parentId} for ${node.id}`);
      await assert(
        node.depth === parent!.depth + 1,
        `Depth mismatch on ${node.id}: ${node.depth} !== ${parent!.depth + 1}`
      );
    }

    const kids = nodes.filter((n) => n.parentId === node.id);
    if (!node.hasChildren) {
      leafCount += 1;
      await assert(
        Boolean(node.capstoneBlueprint),
        `Leaf ${node.id} missing capstoneBlueprint`
      );
      const md = buildCapstoneProposalMarkdown(node, [node]);
      await assert(!md.includes('undefined'), `Markdown for ${node.id} contains "undefined"`);
      const fit = computeDefaultFitRating(node);
      const fitScore = computeCompositeFitScore(fit);
      await assert(fitScore >= 20 && fitScore <= 100, `Invalid fit score ${fitScore} for ${node.id}`);
      const roadmap = buildFourSemesterRoadmap(node);
      await assert(roadmap.length === 4, `Expected 4 semesters for ${node.id}`);
      const charter = buildCapstoneCharterMarkdown({
        node,
        ancestors: [node],
        lockedState: createInitialLockedCapstone(node),
        fitRating: fit,
      });
      await assert(!charter.includes('undefined'), `Charter MD for ${node.id} contains "undefined"`);
    }

    if (kids.length >= 2) {
      const pts = computeSeededOrbitalPositions(
        kids.map((k) => k.id),
        { width: 1280, height: 840 }
      );
      for (let i = 0; i < pts.length; i += 1) {
        for (let j = i + 1; j < pts.length; j += 1) {
          const dist = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          minSiblingDist = Math.min(minSiblingDist, dist);
        }
      }
    }
  }

  await assert(
    minSiblingDist >= 154,
    `Orbital sibling separation too small: ${minSiblingDist.toFixed(1)}px`
  );
  console.log(
    `   OK: ${nodes.length} nodes, ${depth1Domains.length} domains, ${leafCount} validated leaves, minSiblingDist=${minSiblingDist.toFixed(1)}px`
  );

  console.log('2. Checking GET /api/expand health endpoint...');
  const healthRes = await expandGet();
  const healthJson = (await healthRes.json()) as {
    ok: boolean;
    stats: { totalNodes: number; domainCount: number };
  };
  await assert(healthRes.status === 200 && healthJson.ok, 'GET /api/expand health failed');
  await assert(healthJson.stats.domainCount === 7, 'Health stats domainCount !== 7');
  console.log(`   OK: health status 200, stats=${JSON.stringify(healthJson.stats)}`);

  console.log('3. Checking cache-hit behavior on already-expanded branch (hw-display)...');
  const cacheHitReq = new NextRequest('http://localhost:3000/api/expand', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nodeId: 'hw-display' }),
  });
  const cacheHitRes = await expandPost(cacheHitReq);
  const cacheHitJson = (await cacheHitRes.json()) as {
    cached: boolean;
    children: unknown[];
  };
  await assert(cacheHitRes.status === 200, 'Cache-hit POST returned non-200');
  await assert(cacheHitJson.cached === true, 'Expected cached=true for hw-display');
  await assert(cacheHitJson.children.length >= 2, 'Expected >= 2 cached children');
  console.log(`   OK: cache hit returned ${cacheHitJson.children.length} children without external calls`);

  console.log('4. Checking cache-miss + Zod validation + concurrent idempotency on temp leaf...');
  const tempLeafId = 'verify-temp-leaf';
  await prisma.cSNode.deleteMany({ where: { parentId: tempLeafId } });
  await prisma.cSNode.deleteMany({ where: { id: tempLeafId } });
  await prisma.cSNode.create({
    data: {
      id: tempLeafId,
      parentId: 'hw-display',
      label: 'Verification Temp Sub-Component',
      category: 'frontier',
      depth: 5,
      hasChildren: false,
      summary: 'Temporary node for verifying cache-miss synthesis and race idempotency.',
      isAiGenerated: false,
    },
  });

  try {
    // Also check synthesizeSubNodes directly with mock arXiv data
    const syn = await synthesizeSubNodes(
      {
        id: tempLeafId,
        parentId: 'hw-display',
        label: 'Verification Temp Sub-Component',
        category: 'frontier',
        depth: 5,
        hasChildren: false,
        summary: 'Temporary test node',
      },
      [],
      [
        {
          title: 'Test Grounded arXiv Paper',
          arxivId: '2105.02100',
          year: 2021,
          abstractSnippet: 'Test abstract snippet.',
        },
      ]
    );
    await assert(syn.children.length >= 4, 'Expected >= 4 synthesized children');

    // Simulate two concurrent requests hitting POST /api/expand simultaneously
    const reqA = new NextRequest('http://localhost:3000/api/expand', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nodeId: tempLeafId }),
    });
    const reqB = new NextRequest('http://localhost:3000/api/expand', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nodeId: tempLeafId }),
    });

    const [resA, resB] = await Promise.all([expandPost(reqA), expandPost(reqB)]);
    const [jsonA, jsonB] = (await Promise.all([resA.json(), resB.json()])) as [
      { children: { id: string; depth: number; parentId: string | null }[] },
      { children: { id: string; depth: number; parentId: string | null }[] },
    ];

    await assert(resA.status === 200 && resB.status === 200, 'Concurrent POSTs failed');
    await assert(
      jsonA.children.length === jsonB.children.length,
      'Concurrent POSTs produced mismatched child counts'
    );

    const dbChildren = await prisma.cSNode.findMany({
      where: { parentId: tempLeafId },
    });
    await assert(
      dbChildren.length === jsonA.children.length,
      `Duplicate DB rows detected: expected ${jsonA.children.length}, found ${dbChildren.length}`
    );
    for (const c of dbChildren) {
      await assert(c.depth === 6, `Expected depth 6, got ${c.depth}`);
      await assert(c.isAiGenerated === true, 'Expected isAiGenerated=true');
    }

    // Subsequent call must now be cached=true
    const reqC = new NextRequest('http://localhost:3000/api/expand', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nodeId: tempLeafId }),
    });
    const resC = await expandPost(reqC);
    const jsonC = (await resC.json()) as { cached: boolean; children: unknown[] };
    await assert(jsonC.cached === true, 'Expected cached=true on subsequent request');
    console.log(
      `   OK: concurrent calls coalesced cleanly (${dbChildren.length} DB children created, subsequent call cached=true)`
    );
  } finally {
    // Clean up temporary verification records
    await prisma.cSNode.deleteMany({ where: { parentId: tempLeafId } });
    await prisma.cSNode.deleteMany({ where: { id: tempLeafId } });
  }

  console.log('ALL STACK VERIFICATION CHECKS PASSED.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
