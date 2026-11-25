// Sesión firmada con HMAC-SHA256 (Web Crypto: funciona en middleware y en rutas).
export const COOKIE = 'ac_session';
const enc = new TextEncoder();

async function hmac(data: string): Promise<string> {
  const secret = process.env.AUTH_SECRET || '';
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function makeToken(user: string, days = 7): Promise<string> {
  const exp = Date.now() + days * 864e5;
  const payload = `${encodeURIComponent(user)}.${exp}`;
  return `${payload}.${await hmac(payload)}`;
}

export async function verifyToken(token?: string | null): Promise<string | null> {
  if (!token || !process.env.AUTH_SECRET) return null;
  const i = token.lastIndexOf('.');
  if (i < 0) return null;
  const payload = token.slice(0, i), sig = token.slice(i + 1);
  if ((await hmac(payload)) !== sig) return null;
  const [user, exp] = payload.split('.');
  if (!exp || Date.now() > Number(exp)) return null;
  return decodeURIComponent(user);
}
