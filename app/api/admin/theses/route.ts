import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ThesisStatus } from '@prisma/client';

const isThesisStatus = (value: unknown): value is ThesisStatus =>
	Object.values(ThesisStatus).includes(value as ThesisStatus);

export async function GET(req: NextRequest) {
	const s = await getSession(req);
  if (!s || s.role !== 'SECRETARIAT') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

	const url = new URL(req.url);
	const status = url.searchParams.get('status');
	const where: any = {};

	if (status && status !== 'ALL') where.status = status;

	const items = await prisma.thesis.findMany({
		where,
		include: { topic: true, student: true, supervisor: true, presentation: true },
		orderBy: { createdAt: 'desc' },
	});

	return NextResponse.json({ items });
}

export async function PATCH(req: NextRequest) {
	const s = await getSession(req);
  if (!s || s.role !== 'SECRETARIAT') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

	const b = (await req.json().catch(() => null)) as {
		thesisId?: string;
		status?: string;
		minutes?: string;
	};

	if (!b?.thesisId || !b?.status) {
		return NextResponse.json({ error: 'Missing thesisId/status' }, { status: 400 });
	}

	if (!isThesisStatus(b.status)) {
		return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
	}

	await prisma.thesis.update({ where: { id: b.thesisId }, data: { status: b.status } });

	if (b.minutes && b.minutes.trim()) {
		await prisma.importLog.create({
			data: {
				type: 'GS_MINUTES',
				payload: JSON.stringify({
					thesisId: b.thesisId,
					minutes: b.minutes,
					at: new Date().toISOString(),
				}),
			},
		});
	}

	return NextResponse.json({ ok: true });
}
