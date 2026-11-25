import { COOKIE } from '@/lib/auth';
export function GET(req: Request) {
  return new Response(null, { status: 302, headers: { location: new URL('/login', req.url).toString(), 'set-cookie': `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` } });
}
