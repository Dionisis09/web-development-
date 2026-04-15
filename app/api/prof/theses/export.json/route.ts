import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
	const s = await getSession(req);
	if (!s || s.role !== 'PROFESSOR') {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	const me = await prisma.professor.findFirst({ where: { userId: s.sub } });
	if (!me) return NextResponse.json({ error: 'Not found' }, { status: 404 });

	const sup = await prisma.thesis.findMany({
		where: { supervisorId: me.id },
		include: { topic: true, student: true, presentation: true, grades: true },
	});

	const mem = await prisma.committeeMember.findMany({
		where: { professorId: me.id },
		include: { thesis: { include: { topic: true, student: true, presentation: true, grades: true } } },
	});

	const map = new Map<string, any>();
	for (const t of sup) map.set(t.id, t);
	for (const m of mem) map.set(m.thesis.id, m.thesis);

	return NextResponse.json({ items: Array.from(map.values()) });
}