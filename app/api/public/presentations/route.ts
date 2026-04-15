import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
export async function GET(req: NextRequest) {
  const from = req.nextUrl.searchParams.get('from');
  const to = req.nextUrl.searchParams.get('to');
  const fmt = (req.nextUrl.searchParams.get('format') || 'json').toLowerCase();
  const where: any = {};
  if (from || to) {
    where.date = {};
    if (from) where.date.gte = new Date(from);
    if (to) where.date.lte = new Date(to);
  }
  const items = await prisma.presentationDetails.findMany({ where, include: { thesis: { include: { student: true, topic: true, supervisor: true } } }, orderBy: { date: 'asc' } });
  if (fmt === 'xml') {
    const xmlItems = items.map(i => `
      <presentation>
        <date>${i.date.toISOString()}</date>
        <room>${i.room}</room>
        <title>${i.title || ''}</title>
        <student>${i.thesis.student.firstName} ${i.thesis.student.lastName}</student>
        <topic>${i.thesis.topic.title}</topic>
        <supervisor>${i.thesis.supervisor.firstName} ${i.thesis.supervisor.lastName}</supervisor>
      </presentation>`).join('\n');
    const xml = `<?xml version="1.0" encoding="UTF-8"?><presentations>${xmlItems}</presentations>`;
    return new NextResponse(xml, { headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'public, max-age=60' } });
  }
  return NextResponse.json({ items }, { headers: { 'Cache-Control': 'public, max-age=60' } });
}
