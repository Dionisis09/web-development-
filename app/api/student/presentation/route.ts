import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session || session.role !== 'STUDENT') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { date, room, title } = await req.json();
  const student = await prisma.student.findFirst({ where: { userId: session.sub } });
  if (!student) return NextResponse.json({ error: 'Profile missing' }, { status: 400 });
  const thesis = await prisma.thesis.findFirst({ where: { studentId: student.id } });
  if (!thesis) return NextResponse.json({ error: 'Thesis missing' }, { status: 400 });
  const pd = await prisma.presentationDetails.upsert({ where: { thesisId: thesis.id }, update: { date: new Date(date), room, title }, create: { thesisId: thesis.id, date: new Date(date), room, title } });
  return NextResponse.json({ id: pd.id });
}
