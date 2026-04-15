import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session || session.role !== 'SECRETARIAT') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const items = await prisma.presentationDetails.findMany({ include: { thesis: { include: { student: true, topic: true, supervisor: true } } }, orderBy: { date: 'asc' } });
  return NextResponse.json({ items });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession(req);
  if (!session || session.role !== 'SECRETARIAT') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id, date, room } = await req.json();
  const data: any = {};
  if (date) data.date = new Date(date);
  if (room !== undefined) data.room = room;
  await prisma.presentationDetails.update({ where: { id }, data });
  return NextResponse.json({ ok: true });
}
