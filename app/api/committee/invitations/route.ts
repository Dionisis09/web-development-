import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (session.role === 'PROFESSOR') {
    const prof = await prisma.professor.findFirst({ where: { userId: session.sub } });
    if (!prof) return NextResponse.json({ items: [] });
    const items = await prisma.committeeInvitation.findMany({ where: { professorId: prof.id, status: 'PENDING' }, orderBy: { createdAt: 'desc' } });
    return NextResponse.json({ items });
  }
  if (session.role === 'STUDENT') {
    const student = await prisma.student.findFirst({ where: { userId: session.sub } });
    if (!student) return NextResponse.json({ items: [] });
    const thesis = await prisma.thesis.findFirst({ where: { studentId: student.id } });
    if (!thesis) return NextResponse.json({ items: [] });
    const items = await prisma.committeeInvitation.findMany({ where: { thesisId: thesis.id }, include: { professor: true } });
    return NextResponse.json({ items });
  }
  return NextResponse.json({ items: [] });
}

export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session || session.role !== 'STUDENT') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { professorCodes } = await req.json();
  const normalizedCodes = Array.isArray(professorCodes)
    ? professorCodes.map((code: string) => String(code).trim().toUpperCase()).filter(Boolean)
    : [];
  const expandedCodes = Array.from(
    new Set(
      normalizedCodes.flatMap((code) => {
        const match = code.match(/^([A-Z]+)0+(\d+)$/);
        if (!match) return [code];
        return [code, `${match[1]}${match[2]}`];
      }),
    ),
  );
  const student = await prisma.student.findFirst({ where: { userId: session.sub } });
  if (!student) return NextResponse.json({ error: 'Profile missing' }, { status: 400 });
  const thesis = await prisma.thesis.findFirst({ where: { studentId: student.id } });
  if (!thesis) return NextResponse.json({ error: 'Δεν υπάρχει διπλωματική για τον φοιτητή.' }, { status: 400 });
  const profs = await prisma.professor.findMany({ where: { code: { in: expandedCodes } } });
  const created = [];
  for (const p of profs) {
    const inv = await prisma.committeeInvitation.upsert({
      where: { thesisId_professorId: { thesisId: thesis.id, professorId: p.id } },
      update: { status: 'PENDING' },
      create: { thesisId: thesis.id, professorId: p.id, status: 'PENDING' },
    });
    created.push(inv);
  }
  return NextResponse.json({ created, matchedCodes: profs.map((p) => p.code) });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession(req);
  if (!session || session.role !== 'PROFESSOR') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id, action } = await req.json();
  const inv = await prisma.committeeInvitation.findUnique({ where: { id } });
  if (!inv) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const prof = await prisma.professor.findFirst({ where: { userId: session.sub } });
  if (!prof || inv.professorId !== prof.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const newStatus = action === 'accept' ? 'ACCEPTED' : 'DECLINED';
  await prisma.committeeInvitation.update({ where: { id }, data: { status: newStatus } });
  if (newStatus === 'ACCEPTED') {
    const count = await prisma.committeeMember.count({ where: { thesisId: inv.thesisId } });
    if (count < 2) {
      await prisma.committeeMember.create({ data: { thesisId: inv.thesisId, professorId: prof.id, role: count === 0 ? 'MEMBER1' : 'MEMBER2' } });
    }
    const afterCount = await prisma.committeeMember.count({ where: { thesisId: inv.thesisId } });
    if (afterCount >= 2) { await prisma.thesis.update({ where: { id: inv.thesisId }, data: { status: 'ACTIVE' } }); }
  }
  return NextResponse.json({ ok: true });
}
