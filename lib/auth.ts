import { NextRequest, NextResponse } from 'next/server';
import { SignJWT, jwtVerify, JWTPayload } from 'jose';
import { cookies } from 'next/headers';

const COOKIE_NAME = 'thesis_token';
type Role = 'STUDENT' | 'PROFESSOR' | 'SECRETARIAT';
export type JwtPayload = { sub: string; role: Role; email: string };

function getSecret() {
  return new TextEncoder().encode(process.env.JWT_SECRET || 'devsecret');
}

export async function createSession(payload: JwtPayload) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(getSecret());
  (await cookies()).set(COOKIE_NAME, token, { httpOnly: true, path: '/', sameSite: 'lax' });
}

export async function clearSession() {
  (await cookies()).set(COOKIE_NAME, '', { httpOnly: true, path: '/', maxAge: 0 });
}

export async function getSession(req: NextRequest): Promise<JwtPayload | null> {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload as unknown as JwtPayload;
  } catch {
    return null;
  }
}

export function requireRole(s: JwtPayload | null, roles: Role[]) {
  return !!s && roles.includes(s.role);
}
