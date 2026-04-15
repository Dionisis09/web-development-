import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getSession(req);
  if (!session || session.role !== 'STUDENT') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const student = await prisma.student.findFirst({ where: { userId: session.sub } });
  if (!student) return NextResponse.json({ error: 'Profile missing' }, { status: 400 });

  const thesis = await prisma.thesis.findFirst({
    where: { studentId: student.id },
    include: {
      topic: true,
      supervisor: true,
      presentation: true,
      members: { include: { professor: true } },
      grades: true,
    },
  });

  return NextResponse.json({ student, thesis });
}
