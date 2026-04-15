import { NextRequest, NextResponse } from 'next/server';
import { clearSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
	clearSession();
	return NextResponse.redirect(new URL('/auth/login', req.url));
}