import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

function validatePeople(body: any) {
  const errors: string[] = [];
  const warnings: string[] = [];
  const students = Array.isArray(body?.students) ? body.students : [];
  const professors = Array.isArray(body?.professors) ? body.professors : [];
  for (const s of students) {
    if (!s.am || !s.firstName || !s.lastName || !s.email) errors.push(`Invalid student: ${JSON.stringify(s)}`);
  }
  for (const p of professors) {
    if (!p.code || !p.firstName || !p.lastName || !p.email) errors.push(`Invalid professor: ${JSON.stringify(p)}`);
  }
  return { errors, warnings, students, professors };
}

export async function POST(req: NextRequest) {
  const dry = req.nextUrl.searchParams.get('dryRun') === '1';
  const body = await req.json();
  const { errors, warnings, students, professors } = validatePeople(body);
  if (errors.length) return NextResponse.json({ error: 'Validation failed', report: { students: { errors }, professors: { errors }, warnings } }, { status: 400 });

  if (dry) {
    const studentAms = students.map((s: any) => s.am);
    const professorCodes = professors.map((p: any) => p.code);

    const [existingStudents, existingProfessors] = await Promise.all([
      studentAms.length
        ? prisma.student.findMany({ where: { am: { in: studentAms } }, select: { am: true } })
        : Promise.resolve([]),
      professorCodes.length
        ? prisma.professor.findMany({ where: { code: { in: professorCodes } }, select: { code: true } })
        : Promise.resolve([]),
    ]);

    const existingStudentSet = new Set(existingStudents.map((s) => s.am));
    const existingProfessorSet = new Set(existingProfessors.map((p) => p.code));

    const sUpdated = students.filter((s: any) => existingStudentSet.has(s.am)).length;
    const sInserted = students.length - sUpdated;
    const pUpdated = professors.filter((p: any) => existingProfessorSet.has(p.code)).length;
    const pInserted = professors.length - pUpdated;

    return NextResponse.json({
      report: {
        students: { inserted: sInserted, updated: sUpdated, warnings, errors: [] },
        professors: { inserted: pInserted, updated: pUpdated, warnings, errors: [] },
      },
    });
  }

  const pwd = await bcrypt.hash('password', 10);
  let sInserted = 0, sUpdated = 0, pInserted = 0, pUpdated = 0;

  for (const s of students) {
    const user = await prisma.user.upsert({ where: { email: s.email }, update: { role: 'STUDENT' }, create: { email: s.email, passwordHash: pwd, role: 'STUDENT' } });
    const prev = await prisma.student.findUnique({ where: { am: s.am } });
    if (prev) sUpdated++; else sInserted++;
    await prisma.student.upsert({ where: { am: s.am }, update: { firstName: s.firstName, lastName: s.lastName, userId: user.id }, create: { am: s.am, firstName: s.firstName, lastName: s.lastName, userId: user.id } });
  }

  for (const p of professors) {
    const user = await prisma.user.upsert({ where: { email: p.email }, update: { role: 'PROFESSOR' }, create: { email: p.email, passwordHash: pwd, role: 'PROFESSOR' } });
    const prev = await prisma.professor.findUnique({ where: { code: p.code } });
    if (prev) pUpdated++; else pInserted++;
    await prisma.professor.upsert({ where: { code: p.code }, update: { firstName: p.firstName, lastName: p.lastName, userId: user.id }, create: { code: p.code, firstName: p.firstName, lastName: p.lastName, userId: user.id } });
  }

  await prisma.importLog.create({ data: { type: 'people', payload: JSON.stringify(body) } });
  return NextResponse.json({ report: { students: { inserted: sInserted, updated: sUpdated, warnings: [], errors: [] }, professors: { inserted: pInserted, updated: pUpdated, warnings: [], errors: [] } } });
}
