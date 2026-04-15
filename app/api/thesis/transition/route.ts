import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { thesisId, action } = await req.json();
  const thesis = await prisma.thesis.findUnique({ where: { id: thesisId }, include: { presentation: true } });
  if (!thesis) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (action === 'to_under_exam') {
    if (session.role !== 'PROFESSOR' && session.role !== 'SECRETARIAT') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    if (!thesis.presentation) return NextResponse.json({ error: 'Presentation required' }, { status: 400 });
    if (thesis.status !== 'ACTIVE') return NextResponse.json({ error: 'Invalid state' }, { status: 400 });
    await prisma.thesis.update({ where: { id: thesis.id }, data: { status: 'UNDER_EXAM' } });
  }
  return NextResponse.json({ ok: true });
}
