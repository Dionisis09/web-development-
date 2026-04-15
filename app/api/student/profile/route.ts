import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
	const s = await getSession(req);
	if (!s || s.role !== 'STUDENT') {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	const me = await prisma.student.findFirst({
		where: { userId: s.sub },
		include: { user: true },
	});

	if (!me) return NextResponse.json({ error: 'Not found' }, { status: 404 });

	return NextResponse.json({ address: me.address ?? '', email: me.user.email });
}

export async function PATCH(req: NextRequest) {
	const s = await getSession(req);
	if (!s || s.role !== 'STUDENT') {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	const me = await prisma.student.findFirst({
		where: { userId: s.sub },
		include: { user: true },
	});

	if (!me) return NextResponse.json({ error: 'Not found' }, { status: 404 });

	const b = (await req.json().catch(() => null)) as { address?: string; email?: string };

	if (typeof b?.address === 'string') {
		await prisma.student.update({ where: { id: me.id }, data: { address: b.address } });
	}

	if (typeof b?.email === 'string' && b.email.includes('@')) {
		await prisma.user.update({ where: { id: me.userId }, data: { email: b.email } });
	}

	return NextResponse.json({ ok: true });
}
