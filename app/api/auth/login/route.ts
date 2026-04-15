import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { createSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  let body: any = null;
  try { body = await req.json(); } catch { body = null; }
  const email = body?.email?.trim();
  const password = body?.password || '';
  if (!email || !password) return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  await createSession({ sub: user.id, role: user.role as any, email: user.email });
  let redirect = '/';
  if (user.role === 'SECRETARIAT') redirect = '/admin';
  if (user.role === 'PROFESSOR') redirect = '/prof';
  if (user.role === 'STUDENT') redirect = '/student';
  return NextResponse.json({ redirect });
}
