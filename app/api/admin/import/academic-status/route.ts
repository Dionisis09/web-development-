import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const rows: any[] = Array.isArray(body?.academic_status) ? body.academic_status : [];
  const errors: string[] = [];
  let updated = 0, notFound: string[] = [];
  for (const r of rows) {
    if (!r.am) { errors.push('Missing am'); continue; }
    const s = await prisma.student.findUnique({ where: { am: r.am } });
    if (!s) { notFound.push(r.am); continue; }
    updated++;
  }
  await prisma.importLog.create({ data: { type: 'academic-status', payload: JSON.stringify(body) } });
  return NextResponse.json({ updated, notFound, errors });
}
