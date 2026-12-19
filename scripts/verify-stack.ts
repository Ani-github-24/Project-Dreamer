import { prisma } from '../src/lib/prisma';
import { mapDbRowToCSNode } from '../src/lib/nodeMapper';
import { CSNodeSchema } from '../src/lib/schemas';
import { synthesizeSubNodes } from '../src/lib/llmSynthesizer';
import { buildCapstoneProposalMarkdown } from '../src/lib/proposalMarkdown';
import {
  buildCapstoneCharterMarkdown,
  buildFeasibilityAudit,
  buildFourSemesterRoadmap,
  computeCompositeFitScore,
  computeDefaultFitRating,
  createInitialLockedCapstone,
} from '../src/lib/capstonePlanner';
import {
  computeFitZoom,
  computeOrbitalLayout,
  computeSeededOrbitalPositions,
} from '../src/lib/orbitalLayout';
import {
  DOMAIN_CLUSTERS,
  getClusterForDomain,
} from '../src/data/domainClusters';
import {
  buildSemanticIndex,
  searchNodesSemantic,
} from '../src/lib/semanticSearch';
import { computeNoveltyProfile } from '../src/lib/noveltyScore';
import type { CSNode } from '../src/types/taxonomy';
import { NextRequest } from 'next/server';
import { GET as expandGet, POST as expandPost } from '../src/app/api/expand/route';

async function assert(condition: boolean, message: string): Promise<void> {
  if (!condition) {
    throw new Error(`Verification failed: ${message}`);
  }
}

async function main() {
  console.log('1. Checking SQLite ontology seed across all 57 domains...');
  const allRows = await prisma.cSNode.findMany({
    orderBy: [{ depth: 'asc' }, { label: 'asc' }],
  });
  const nodes = allRows.map(mapDbRowToCSNode);
  const byId = new Map(nodes.map((n) => [n.id, n]));

  const depth1Domains = nodes.filter((n) => n.depth === 1);
  await assert(nodes.length >= 663, `Expected >= 663 nodes, found ${nodes.length}`);
  await assert(
    depth1Domains.length === 57,
    `Expected 57 top-level domains, found ${depth1Domains.length}`
  );

  // Verify clustered colored-cloud root orbital layout, fit-zoom math, and >= 10 sub-domains per domain
  for (const d of depth1Domains) {
    await assert(
      Boolean(getClusterForDomain(d.id)),
      `Domain ${d.id} missing cluster assignment`
    );
    const domainChildren = nodes.filter((n) => n.parentId === d.id);
    await assert(
      domainChildren.length >= 10,
      `Expected >= 10 sub-domains under ${d.id}, found ${domainChildren.length}`
    );
  }
  const rootLayout = computeOrbitalLayout(
    depth1Domains.map((d) => d.id),
    { width: 1280, height: 760 },
    getClusterForDomain
  );
  await assert(
    rootLayout.clusterClouds.length === DOMAIN_CLUSTERS.length,
    `Expected ${DOMAIN_CLUSTERS.length} cluster clouds, got ${rootLayout.clusterClouds.length}`
  );
  for (let i = 0; i < rootLayout.points.length; i += 1) {
    for (let j = i + 1; j < rootLayout.points.length; j += 1) {
      const dist = Math.hypot(
        rootLayout.points[i].x - rootLayout.points[j].x,
        rootLayout.points[i].y - rootLayout.points[j].y
      );
      await assert(
        dist >= 154,
        `Clustered root sibling overlap (${dist.toFixed(1)}px) between ${rootLayout.points[i].id} and ${rootLayout.points[j].id}`
      );
    }
  }
  const rootFitZoom = computeFitZoom(rootLayout.maxRadius, {
    width: 1280,
    height: 760,
  });
  await assert(
    rootFitZoom >= 0.24 && rootFitZoom <= 1,
    `Invalid root fitZoom: ${rootFitZoom}`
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
      await assert(
        md.includes('Frontier Novelty Signal'),
        `Proposal MD for ${node.id} missing Frontier Novelty Signal`
      );
      await assert(
        Array.isArray(node.papers) && node.papers.length >= 3,
        `Leaf ${node.id} expected >= 3 verified papers, got ${node.papers?.length ?? 0}`
      );
      const novelty = computeNoveltyProfile(node, 2026);
      await assert(
        novelty.score >= 0 && novelty.score <= 100,
        `Novelty score out of bounds (${novelty.score}) for ${node.id}`
      );
      await assert(
        novelty.signalBasis === 'corpus-derived',
        `Leaf ${node.id} expected corpus-derived novelty signal, got ${novelty.signalBasis}`
      );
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
      await assert(
        charter.includes('## Risks, Kill Criteria & Feasibility Check'),
        `Charter MD for ${node.id} missing Feasibility Check section`
      );
      await assert(
        charter.includes('Frontier Novelty & Velocity'),
        `Charter MD for ${node.id} missing Frontier Novelty & Velocity`
      );

      if (node.id === 'oled-backplane-tcon') {
        const mismatchAudit = buildFeasibilityAudit({
          node,
          lockedState: {
            ...createInitialLockedCapstone(node),
            availableHardware: 'Commodity Laptop only (simulation only)',
          },
          fitRating: {
            labReadiness: 'fpga-custom-hw',
            skillAlignment: 2,
            noveltySignal: 4,
          },
        });
        await assert(
          mismatchAudit.verdict === 'HIGH RISK',
          `Expected HIGH RISK verdict on hardware mismatch, got ${mismatchAudit.verdict}`
        );
      }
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
  await assert(healthJson.stats.domainCount === 57, 'Health stats domainCount !== 57');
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

  console.log('5. Checking Phase 4 semantic cross-domain search & novelty scoring...');
  const getAncestors = (nodeId: string): CSNode[] => {
    const chain: CSNode[] = [];
    let cur = byId.get(nodeId);
    const guard = new Set<string>();
    while (cur && !guard.has(cur.id)) {
      guard.add(cur.id);
      chain.unshift(cur);
      cur = cur.parentId ? byId.get(cur.parentId) : undefined;
    }
    return chain;
  };
  const semanticIdx = buildSemanticIndex(nodes, getAncestors);

  const crossQueries = [
    { q: 'compilers + biology', expectKeywords: ['dna', 'fountain', 'codec', 'compiler', 'bio'] },
    { q: 'eBPF + satellite networking', expectKeywords: ['ebpf', 'quic', 'leo', 'satellite', 'sched_ext'] },
    { q: 'memory disaggregation + ML', expectKeywords: ['cxl', 'reram', 'memory', 'tensor', 'sparse'] },
    { q: 'formal verification + kernel', expectKeywords: ['sel4', 'cheri', 'smt', 'superoptimizer', 'ebpf'] },
  ];

  for (const probe of crossQueries) {
    const hits = searchNodesSemantic(semanticIdx, probe.q, { limit: 8 });
    await assert(hits.length > 0, `Semantic query "${probe.q}" returned 0 hits`);
    await assert(
      hits[0].similarityPct >= 28 && hits[0].similarityPct <= 99,
      `Similarity out of range on "${probe.q}": ${hits[0].similarityPct}`
    );
    const topText = hits
      .slice(0, 5)
      .map((h) => `${h.node.id} ${h.node.label} ${h.node.summary}`.toLowerCase())
      .join(' ');
    const matched = probe.expectKeywords.some((kw) => topText.includes(kw));
    await assert(
      matched,
      `Cross-domain query "${probe.q}" top-5 did not surface expected domains (${probe.expectKeywords.join('/')})`
    );
  }

  // Exact arXiv ID & DNA fountain node lookup checks
  const dnaHits = searchNodesSemantic(semanticIdx, 'fountain code dna storage', {
    capstonesOnly: true,
    limit: 5,
  });
  await assert(
    dnaHits.length > 0 && dnaHits[0].node.id === 'dna-fountain-indel-ecc',
    `Expected dna-fountain-indel-ecc at top for "fountain code dna storage" (capstonesOnly), got ${dnaHits[0]?.node.id}`
  );
  const arxivHits = searchNodesSemantic(semanticIdx, '2605.10919', { limit: 3 });
  await assert(
    arxivHits.length > 0 && arxivHits[0].node.id === 'dna-fountain-indel-ecc',
    `Expected exact arXiv ID lookup "2605.10919" to hit dna-fountain-indel-ecc, got ${arxivHits[0]?.node.id}`
  );

  // Novelty determinism & recency sensitivity checks
  const sparseNode: CSNode = {
    id: 'verify-sparse',
    parentId: null,
    label: 'Sparse Test Node',
    category: 'mainstream',
    depth: 2,
    hasChildren: false,
    summary: 'Node with no papers.',
    papers: [],
  };
  const sparseProfile = computeNoveltyProfile(sparseNode, 2026);
  await assert(
    sparseProfile.tier === 'Unverified / Sparse Corpus' &&
      sparseProfile.signalBasis === 'structural-estimate',
    `Expected sparse structural estimate, got ${sparseProfile.tier} / ${sparseProfile.signalBasis}`
  );

  const staleNode: CSNode = {
    id: 'verify-stale',
    parentId: null,
    label: 'Mature Legacy Node',
    category: 'mainstream',
    depth: 2,
    hasChildren: false,
    summary: 'Older papers.',
    papers: [
      { title: 'Legacy Paper 1', arxivId: '1501.00001', year: 2015 },
      { title: 'Legacy Paper 2', arxivId: '1602.00002', year: 2016 },
      { title: 'Legacy Paper 3', arxivId: '1703.00003', year: 2017 },
    ],
  };
  const hotNode: CSNode = {
    id: 'verify-hot',
    parentId: null,
    label: 'Frontier Node',
    category: 'frontier',
    depth: 4,
    hasChildren: false,
    summary: 'Very recent papers.',
    isAiGenerated: true,
    papers: [
      { title: 'Fresh Paper 1', arxivId: '2501.00001', year: 2025 },
      { title: 'Fresh Paper 2', arxivId: '2506.00002', year: 2025 },
      { title: 'Fresh Paper 3', arxivId: '2601.00003', year: 2026 },
    ],
  };
  const staleA = computeNoveltyProfile(staleNode, 2026);
  const staleB = computeNoveltyProfile(staleNode, 2026);
  const hotProfile = computeNoveltyProfile(hotNode, 2026);
  await assert(staleA.score === staleB.score, 'Novelty scoring is non-deterministic');
  await assert(
    hotProfile.score > staleA.score &&
      hotProfile.signalBasis === 'corpus-derived' &&
      hotProfile.paperCount === 3,
    `Expected hot frontier score (${hotProfile.score}) > stale score (${staleA.score})`
  );
  console.log(
    `   OK: 4 cross-domain semantic queries verified; novelty scores hot=${hotProfile.score} (${hotProfile.tier}) vs stale=${staleA.score} (${staleA.tier}) vs sparse=${sparseProfile.score} (${sparseProfile.tier})`
  );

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
