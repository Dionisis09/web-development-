import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { randomUUID } from 'crypto';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session || session.role !== 'STUDENT') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const form = await req.formData();
  const file = form.get('file') as File | null;
  if (!file) return NextResponse.json({ error: 'Missing file' }, { status: 400 });
  const buffer = Buffer.from(await file.arrayBuffer());
  const name = `${randomUUID()}.pdf`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  await mkdir(uploadDir, { recursive: true });
  const dest = path.join(uploadDir, name);
  await writeFile(dest, buffer);
  const url = `/uploads/${name}`;
  const student = await prisma.student.findFirst({ where: { userId: session.sub } });
  if (!student) return NextResponse.json({ error: 'Profile missing' }, { status: 400 });
  const thesis = await prisma.thesis.findFirst({ where: { studentId: student.id } });
  if (!thesis) return NextResponse.json({ error: 'Thesis missing' }, { status: 400 });
  await prisma.thesis.update({ where: { id: thesis.id }, data: { draftUrl: url } });
  return NextResponse.json({ url });
}
