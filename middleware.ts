import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

const PUBLIC_PATHS: string[] = [
  '/',                     // homepage
  '/auth/login',
  '/api/auth/login',
  '/api/auth/logout',
  '/api/public/presentations',
  '/_next',                // next assets
  '/favicon.ico',
  '/uploads',              // static uploads
];

function isPublic(pathname: string) {
  // root ή οτιδήποτε ξεκινάει με κάποιο public prefix
  return pathname === '/' || PUBLIC_PATHS.some((p) => pathname.startsWith(p));
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (isPublic(pathname)) return NextResponse.next();

  const session = await getSession(req);
  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = '/auth/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  // απλοί έλεγχοι ρόλων
  if (pathname.startsWith('/admin') && session.role !== 'SECRETARIAT') {
    return NextResponse.redirect(new URL('/', req.url));
  }
  if (pathname.startsWith('/prof') && session.role !== 'PROFESSOR') {
    return NextResponse.redirect(new URL('/', req.url));
  }
  if (pathname.startsWith('/student') && session.role !== 'STUDENT') {
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
