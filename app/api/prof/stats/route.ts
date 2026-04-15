import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

function avg(a: number[]) {
	const b = a.filter((n) => Number.isFinite(n));
	return b.length ? b.reduce((s, n) => s + n, 0) / b.length : null;
}

export async function GET(req: NextRequest) {
	const s = await getSession(req);
	if (!s || s.role !== 'PROFESSOR') {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	const me = await prisma.professor.findFirst({ where: { userId: s.sub } });
	if (!me) return NextResponse.json({ error: 'Not found' }, { status: 404 });

	const supervised = await prisma.thesis.findMany({
		where: { supervisorId: me.id },
		include: { grades: true, presentation: true },
	});

	const memberships = await prisma.committeeMember.findMany({
		where: { professorId: me.id },
		include: {
			thesis: {
				include: { grades: true, presentation: true },
			},
		},
	});

	const thesisMap = new Map<string, (typeof supervised)[number]>();
	for (const t of supervised) thesisMap.set(t.id, t);
	for (const m of memberships) thesisMap.set(m.thesis.id, m.thesis);
	const theses = Array.from(thesisMap.values());

	const counts: any = {};
	for (const t of theses) {
		counts[t.status] = (counts[t.status] || 0) + 1;
	}

	const ownGrades = await prisma.grade.findMany({
		where: { professorId: me.id },
		select: { value: true },
	});
	const avgGrade = avg(ownGrades.map((g) => g.value));

	const times: number[] = [];
	for (const t of theses) {
		if (t.presentation?.date) {
			const d = (t.presentation.date.getTime() - t.createdAt.getTime()) / (1000 * 60 * 60 * 24);
			if (Number.isFinite(d) && d >= 0) times.push(d);
		}
	}

	const avgTimeToPresentationDays = avg(times);

	const perYear: any = {};
	for (const t of theses) {
		const y = String(t.createdAt.getFullYear());
		perYear[y] = (perYear[y] || 0) + 1;
	}

	return NextResponse.json({ counts, avgGrade, avgTimeToPresentationDays, perYear });
}
