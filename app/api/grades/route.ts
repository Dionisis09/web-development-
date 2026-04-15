import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session || session.role !== 'PROFESSOR') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { thesisId, value, comments } = await req.json();
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue) || numericValue < 0 || numericValue > 10) {
    return NextResponse.json({ error: 'Ο βαθμός πρέπει να είναι από 0 έως 10.' }, { status: 400 });
  }
  const prof = await prisma.professor.findFirst({ where: { userId: session.sub } });
  if (!prof) return NextResponse.json({ error: 'Profile missing' }, { status: 400 });
  const isMember = await prisma.committeeMember.findFirst({ where: { thesisId, professorId: prof.id } });
  const isSupervisor = !!(await prisma.thesis.findFirst({ where: { id: thesisId, supervisorId: prof.id } }));
  if (!isMember && !isSupervisor) return NextResponse.json({ error: 'Not permitted' }, { status: 403 });
  await prisma.grade.upsert({ where: { thesisId_professorId: { thesisId, professorId: prof.id } }, update: { value: numericValue, comments }, create: { thesisId, professorId: prof.id, value: numericValue, comments } });
  const grades = await prisma.grade.findMany({ where: { thesisId } });
  if (grades.length >= 3) { await prisma.thesis.update({ where: { id: thesisId }, data: { status: 'COMPLETED' } }); }
  return NextResponse.json({ ok: true });
}
