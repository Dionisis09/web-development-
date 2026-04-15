import { NextResponse } from 'next/server';
import { clearSession } from '@/lib/auth';
export async function GET() {
  clearSession();
  return NextResponse.redirect(new URL('/auth/login', process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'));
}
