import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession(req);
  if (!session || session.role !== 'PROFESSOR') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const prof = await prisma.professor.findFirst({ where: { userId: session.sub } });
  if (!prof) return NextResponse.json({ error: 'Profile missing' }, { status: 400 });
  const { id } = await params;
  const topic = await prisma.topic.findUnique({ where: { id } });
  if (!topic || topic.supervisorId !== prof.id) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const body = await req.json();
  if (body.toggle) {
    const newStatus = topic.status === 'AVAILABLE' ? 'HIDDEN' : 'AVAILABLE';
    await prisma.topic.update({ where: { id: topic.id }, data: { status: newStatus } });
  }
  return NextResponse.json({ ok: true });
}
