import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, verifyToken } from './lib/auth';

const PUBLIC = ['/login', '/api/login', '/favicon.svg', '/login.mp4', '/login.css'];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC.some(p => pathname === p) || pathname.startsWith('/_next')) return NextResponse.next();
  const user = await verifyToken(req.cookies.get(COOKIE)?.value);
  if (user) return NextResponse.next();
  if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
  const url = req.nextUrl.clone(); url.pathname = '/login'; url.search = '';
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/((?!_next/static|_next/image).*)'] };
