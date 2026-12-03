import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { mapDbRowToCSNode } from '@/lib/nodeMapper';
import { fetchArxivPapers, type ArxivPaper } from '@/lib/arxivClient';
import {
  getActiveSynthesisMode,
  synthesizeSubNodes,
  type SynthesisMode,
} from '@/lib/llmSynthesizer';
import { CSNodeSchema, ExpandRequestSchema } from '@/lib/schemas';
import type { CSNode } from '@/types/taxonomy';

interface ExpandSuccessPayload {
  cached: boolean;
  synthesisMode?: SynthesisMode;
  parent: CSNode;
  children: CSNode[];
  arxivPapersUsed: ArxivPaper[];
}

// Global in-process single-flight map to coalesce concurrent /api/expand calls for the same nodeId
const globalForExpand = globalThis as unknown as {
  __projectDreamerExpandLocks?: Map<string, Promise<ExpandSuccessPayload>>;
};

const inFlightExpansions =
  globalForExpand.__projectDreamerExpandLocks ??
  new Map<string, Promise<ExpandSuccessPayload>>();

if (!globalForExpand.__projectDreamerExpandLocks) {
  globalForExpand.__projectDreamerExpandLocks = inFlightExpansions;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

async function getDbAncestors(nodeId: string): Promise<CSNode[]> {
  const trail: CSNode[] = [];
  const visited = new Set<string>();
  let cursorId: string | null = nodeId;

  while (cursorId && !visited.has(cursorId)) {
    visited.add(cursorId);
    const row: Awaited<ReturnType<typeof prisma.cSNode.findUnique>> =
      await prisma.cSNode.findUnique({ where: { id: cursorId } });
    if (!row) break;
    trail.unshift(mapDbRowToCSNode(row));
    cursorId = row.parentId;
  }

  return trail;
}

class HttpRouteError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function performExpandWithCacheAndLock(
  nodeId: string,
  force: boolean
): Promise<ExpandSuccessPayload> {
  // 1. Cache-first lookup before hitting arXiv or LLM
  const initialRow = await prisma.cSNode.findUnique({
    where: { id: nodeId },
    include: { children: { orderBy: { label: 'asc' } } },
  });

  if (!initialRow) {
    throw new HttpRouteError(404, `Node "${nodeId}" not found in graph database.`);
  }

  if (initialRow.children.length > 0 && !force) {
    return {
      cached: true,
      parent: mapDbRowToCSNode(initialRow),
      children: initialRow.children.map(mapDbRowToCSNode),
      arxivPapersUsed: [],
    };
  }

  const parentNode = mapDbRowToCSNode(initialRow);
  const ancestors = await getDbAncestors(initialRow.id);
  const immediateParent =
    ancestors.length >= 2 ? ancestors[ancestors.length - 2] : null;

  // 2. Live arXiv grounding (6000ms timeout + retry + graceful [] fallback)
  const arxivPapers = await fetchArxivPapers(
    parentNode.label,
    immediateParent?.label ?? null,
    5
  );

  // 3. Structured LLM synthesis + strict Zod schema validation
  const synthesis = await synthesizeSubNodes(parentNode, ancestors, arxivPapers);

  // 4. Transactional write with double-checked idempotency guard
  const txResult = await prisma.$transaction(async (tx) => {
    const existingChildren = await tx.cSNode.findMany({
      where: { parentId: initialRow.id },
      orderBy: { label: 'asc' },
    });

    if (existingChildren.length > 0 && !force) {
      const latestParent = await tx.cSNode.findUniqueOrThrow({
        where: { id: initialRow.id },
      });
      return {
        wasCachedInsideTx: true,
        parentRow: latestParent,
        childRows: existingChildren,
      };
    }

    if (force && existingChildren.length > 0) {
      await tx.cSNode.deleteMany({ where: { parentId: initialRow.id } });
    }

    const existingIds = new Set(
      (await tx.cSNode.findMany({ select: { id: true } })).map((r) => r.id)
    );

    const inserted = [];
    for (let i = 0; i < synthesis.children.length; i += 1) {
      const child = synthesis.children[i];
      const baseSlug = `${initialRow.id}--${slugify(child.label) || `sub-${i + 1}`}`;
      let candidateId = baseSlug;
      let suffix = 2;
      while (existingIds.has(candidateId)) {
        candidateId = `${baseSlug}-${suffix}`;
        suffix += 1;
      }
      existingIds.add(candidateId);

      // Validate full CSNode contract before writing to DB
      const validatedNode = CSNodeSchema.parse({
        id: candidateId,
        parentId: initialRow.id,
        label: child.label,
        category: child.category,
        depth: initialRow.depth + 1,
        hasChildren: false,
        summary: child.summary,
        capstoneBlueprint: child.capstoneBlueprint,
        papers: child.papers,
        isAiGenerated: true,
      });

      const row = await tx.cSNode.create({
        data: {
          id: validatedNode.id,
          parentId: validatedNode.parentId,
          label: validatedNode.label,
          category: validatedNode.category,
          depth: validatedNode.depth,
          hasChildren: validatedNode.hasChildren,
          summary: validatedNode.summary,
          blueprintJson: validatedNode.capstoneBlueprint
            ? JSON.stringify(validatedNode.capstoneBlueprint)
            : null,
          papersJson: validatedNode.papers
            ? JSON.stringify(validatedNode.papers)
            : null,
          isAiGenerated: true,
        },
      });
      inserted.push(row);
    }

    const updatedParent = await tx.cSNode.update({
      where: { id: initialRow.id },
      data: { hasChildren: true },
    });

    return {
      wasCachedInsideTx: false,
      parentRow: updatedParent,
      childRows: inserted,
    };
  });

  if (txResult.wasCachedInsideTx) {
    return {
      cached: true,
      parent: mapDbRowToCSNode(txResult.parentRow),
      children: txResult.childRows.map(mapDbRowToCSNode),
      arxivPapersUsed: [],
    };
  }

  return {
    cached: false,
    synthesisMode: synthesis.mode,
    parent: mapDbRowToCSNode(txResult.parentRow),
    children: txResult.childRows.map(mapDbRowToCSNode),
    arxivPapersUsed: arxivPapers,
  };
}

export async function GET() {
  try {
    const [totalNodes, domainCount, aiGeneratedCount, leafCount] =
      await Promise.all([
        prisma.cSNode.count(),
        prisma.cSNode.count({ where: { depth: 1 } }),
        prisma.cSNode.count({ where: { isAiGenerated: true } }),
        prisma.cSNode.count({ where: { hasChildren: false } }),
      ]);

    return NextResponse.json({
      ok: true,
      synthesisMode: getActiveSynthesisMode(),
      stats: {
        totalNodes,
        domainCount,
        aiGeneratedCount,
        leafCount,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : 'Database health check failed.',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json().catch(() => null);
    const parsedRequest = ExpandRequestSchema.safeParse(rawBody);

    if (!parsedRequest.success) {
      return NextResponse.json(
        {
          error:
            parsedRequest.error.issues[0]?.message ??
            'Invalid request payload.',
        },
        { status: 400 }
      );
    }

    const { nodeId, force } = parsedRequest.data;
    const lockKey = force ? `${nodeId}:force` : nodeId;

    let pendingPromise = inFlightExpansions.get(lockKey);
    if (!pendingPromise) {
      pendingPromise = performExpandWithCacheAndLock(nodeId, force).finally(
        () => {
          inFlightExpansions.delete(lockKey);
        }
      );
      inFlightExpansions.set(lockKey, pendingPromise);
    }

    const payload = await pendingPromise;
    return NextResponse.json(payload);
  } catch (error) {
    if (error instanceof HttpRouteError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    console.error('POST /api/expand failed:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Unexpected expansion failure.',
      },
      { status: 500 }
    );
  }
}
