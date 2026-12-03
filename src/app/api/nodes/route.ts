import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { mapDbRowToCSNode } from '@/lib/nodeMapper';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const rows = await prisma.cSNode.findMany({
      orderBy: [{ depth: 'asc' }, { label: 'asc' }],
    });

    return NextResponse.json({
      nodes: rows.map(mapDbRowToCSNode),
    });
  } catch (error) {
    console.error('GET /api/nodes failed:', error);
    return NextResponse.json(
      { error: 'Failed to load ontology graph from database.' },
      { status: 500 }
    );
  }
}
