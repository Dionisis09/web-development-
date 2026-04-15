import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session || session.role !== 'PROFESSOR') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const prof = await prisma.professor.findFirst({ where: { userId: session.sub } });
  if (!prof) return NextResponse.json({ items: [] });
  const asSupervisor = await prisma.thesis.findMany({ where: { supervisorId: prof.id }, include: { topic: true, student: true, presentation: true } });
  const asMember = await prisma.committeeMember.findMany({ where: { professorId: prof.id }, include: { thesis: { include: { topic: true, student: true, presentation: true } } } });
  const items = [...asSupervisor, ...asMember.map(m => m.thesis)];
  const uniq = new Map(items.map(i => [i.id, i]));
  return NextResponse.json({ items: Array.from(uniq.values()) });
}
