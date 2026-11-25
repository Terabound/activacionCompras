import { COOKIE, makeToken } from '@/lib/auth';
import { fail, json } from '@/lib/http';

export async function POST(req: Request) {
  const { APP_USER, APP_PASSWORD, AUTH_SECRET } = process.env;
  if (!APP_USER || !APP_PASSWORD || !AUTH_SECRET) return fail('Faltan APP_USER, APP_PASSWORD o AUTH_SECRET en el servidor', 500);
  const b = await req.json().catch(() => ({}));
  if (b.user !== APP_USER || b.pass !== APP_PASSWORD) return fail('Usuario o clave incorrectos', 401);
  const res = json({ ok: true });
  res.headers.append('set-cookie', `${COOKIE}=${await makeToken(b.user)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${7 * 86400}`);
  return res;
}
