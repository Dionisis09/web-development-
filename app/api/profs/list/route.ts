import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const items = await prisma.professor.findMany({
    select: {
      code: true,
      firstName: true,
      lastName: true,
    },
    orderBy: { code: 'asc' },
  });

  return NextResponse.json({ items });
}
