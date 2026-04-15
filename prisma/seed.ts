import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function pad3(value: number) {
  return String(value).padStart(3, '0');
}

async function main() {
  const passwordHash = await bcrypt.hash('password', 10);

  await prisma.user.upsert({
    where: { email: 'sec@uni.local' },
    update: { role: 'SECRETARIAT', passwordHash },
    create: {
      email: 'sec@uni.local',
      role: 'SECRETARIAT',
      passwordHash,
    },
  });

  const professors: { id: string; code: string; email: string }[] = [];
  for (let i = 1; i <= 10; i++) {
    const n = pad3(i);
    const email = `prof${n}@uni.local`;
    const code = `P${n}`;
    const firstName = `Professor${n}`;
    const lastName = 'Demo';

    const user = await prisma.user.upsert({
      where: { email },
      update: { role: 'PROFESSOR', passwordHash },
      create: { email, role: 'PROFESSOR', passwordHash },
    });

    const professor = await prisma.professor.upsert({
      where: { code },
      update: { firstName, lastName, userId: user.id },
      create: { code, firstName, lastName, userId: user.id },
    });

    professors.push({ id: professor.id, code, email });
  }

  const students: { id: string; am: string; email: string }[] = [];
  for (let i = 1; i <= 10; i++) {
    const n = pad3(i);
    const email = `student${n}@uni.local`;
    const am = `S${n}`;
    const firstName = `Student${n}`;
    const lastName = 'Demo';

    const user = await prisma.user.upsert({
      where: { email },
      update: { role: 'STUDENT', passwordHash },
      create: { email, role: 'STUDENT', passwordHash },
    });

    const student = await prisma.student.upsert({
      where: { am },
      update: { firstName, lastName, userId: user.id, academicStatus: 'active' },
      create: {
        am,
        firstName,
        lastName,
        userId: user.id,
        address: 'Athens',
        academicStatus: 'active',
      },
    });

    students.push({ id: student.id, am, email });
  }

  const primaryProfessor = professors[0];
  const primaryStudent = students[0];

  const topic = await prisma.topic.upsert({
    where: { id: 'seed-topic-1' },
    update: {
      title: 'Thesis Workflow Demo Topic',
      summary: 'Seed topic used for local development',
      status: 'AVAILABLE',
      supervisorId: primaryProfessor.id,
    },
    create: {
      id: 'seed-topic-1',
      title: 'Thesis Workflow Demo Topic',
      summary: 'Seed topic used for local development',
      status: 'AVAILABLE',
      supervisorId: primaryProfessor.id,
    },
  });

  const thesisOnSeedTopic = await prisma.thesis.findFirst({
    where: { topicId: topic.id },
    select: { id: true, studentId: true },
  });

  if (thesisOnSeedTopic && thesisOnSeedTopic.studentId !== primaryStudent.id) {
    await prisma.thesis.delete({ where: { id: thesisOnSeedTopic.id } });
  }

  const thesis = await prisma.thesis.upsert({
    where: { studentId: primaryStudent.id },
    update: {
      supervisorId: primaryProfessor.id,
      topicId: topic.id,
      status: 'UNDER_ASSIGNMENT',
    },
    create: {
      studentId: primaryStudent.id,
      supervisorId: primaryProfessor.id,
      topicId: topic.id,
      status: 'UNDER_ASSIGNMENT',
    },
  });

  await prisma.$transaction([
    prisma.committeeInvitation.deleteMany({ where: { thesisId: thesis.id } }),
    prisma.committeeMember.deleteMany({ where: { thesisId: thesis.id } }),
    prisma.grade.deleteMany({ where: { thesisId: thesis.id } }),
    prisma.presentationDetails.deleteMany({ where: { thesisId: thesis.id } }),
    prisma.thesis.update({
      where: { id: thesis.id },
      data: { status: 'UNDER_ASSIGNMENT' },
    }),
  ]);

  await prisma.importLog.create({
    data: {
      type: 'seed',
      payload: JSON.stringify({
        users: {
          secretariat: 'sec@uni.local',
          professors: professors.map((p) => ({ code: p.code, email: p.email })),
          students: students.map((s) => ({ am: s.am, email: s.email })),
        },
        thesisId: thesis.id,
      }),
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
