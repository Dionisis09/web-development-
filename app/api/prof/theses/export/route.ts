import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
	const s = await getSession(req);
	if (!s || s.role !== 'PROFESSOR') {
		return new NextResponse('Unauthorized', { status: 401 });
	}

	const me = await prisma.professor.findFirst({ where: { userId: s.sub } });
	if (!me) return new NextResponse('Not found', { status: 404 });

	const sup = await prisma.thesis.findMany({
		where: { supervisorId: me.id },
		include: { topic: true, student: true },
	});

	const mem = await prisma.committeeMember.findMany({
		where: { professorId: me.id },
		include: { thesis: { include: { topic: true, student: true } } },
	});

	const map = new Map<string, any>();
	for (const t of sup) map.set(t.id, t);
	for (const m of mem) map.set(m.thesis.id, m.thesis);

	const rows = Array.from(map.values());
	const header = ['id', 'status', 'student_am', 'student_name', 'topic_title'];
	const lines = [header.join(',')];

	for (const r of rows) {
		const sname = `${r.student?.firstName || ''} ${r.student?.lastName || ''}`.trim();
		lines.push([r.id, r.status, r.student?.am || '', `"${sname}"`, `"${r.topic?.title || ''}"`].join(','));
	}

	return new NextResponse(lines.join('\n'), {
		status: 200,
		headers: {
			'Content-Type': 'text/csv; charset=utf-8',
			'Content-Disposition': 'attachment; filename="theses.csv"',
		},
	});
}