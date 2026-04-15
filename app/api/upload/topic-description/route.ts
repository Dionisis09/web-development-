import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { randomUUID } from 'crypto';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session || session.role !== 'PROFESSOR') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const form = await req.formData();
  const file = form.get('file') as File | null;
  const topicId = form.get('topicId') as string | null;
  if (!file || !topicId) return NextResponse.json({ error: 'Missing data' }, { status: 400 });
  const buffer = Buffer.from(await file.arrayBuffer());
  const name = `${randomUUID()}.pdf`;
  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  await mkdir(uploadDir, { recursive: true });
  const dest = path.join(uploadDir, name);
  await writeFile(dest, buffer);
  const url = `/uploads/${name}`;
  const topic = await prisma.topic.findUnique({ where: { id: topicId } });
  const prof = await prisma.professor.findFirst({ where: { userId: session.sub } });
  if (!topic || !prof || topic.supervisorId !== prof.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  await prisma.topic.update({ where: { id: topicId }, data: { descriptionUrl: url } });
  return NextResponse.json({ url });
}
