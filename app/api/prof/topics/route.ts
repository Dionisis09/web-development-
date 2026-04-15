import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session || session.role !== 'PROFESSOR') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const prof = await prisma.professor.findFirst({ where: { userId: session.sub } });
  if (!prof) return NextResponse.json({ items: [] });
  const items = await prisma.topic.findMany({ where: { supervisorId: prof.id }, orderBy: { createdAt: 'desc' } });
  return NextResponse.json({ items });
}
export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session || session.role !== 'PROFESSOR') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const prof = await prisma.professor.findFirst({ where: { userId: session.sub } });
  if (!prof) return NextResponse.json({ error: 'Profile missing' }, { status: 400 });
  const { title, summary } = await req.json();
  const t = await prisma.topic.create({ data: { title, summary, supervisorId: prof.id } });
  return NextResponse.json({ id: t.id });
}
