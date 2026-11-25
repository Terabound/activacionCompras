import { db, hasDb } from '@/lib/db';
import { fail, json } from '@/lib/http';
export const dynamic = 'force-dynamic';

type Em = { id: string; from: string; subject: string; date: string; text: string };
const API = 'https://api.resend.com';

function htmlToText(h: string) {
  return h.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|tr|li|h\d)>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n').trim();
}
const fromTxt = (f: unknown) => typeof f === 'string' ? f : f && typeof f === 'object' ? String((f as { email?: string }).email || '') : '';

export async function GET() {
  try { return await handle(); } catch (e) { return fail(`No se pudo conectar con Resend: ${(e as Error).message}`, 502, 'network'); }
}
async function handle() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return fail('Falta RESEND_API_KEY en el servidor', 500, 'config');
  const H = { authorization: `Bearer ${key}` };
  const since = new Date(Date.now() - 7 * 864e5).toISOString();
  const lr = await fetch(`${API}/emails/receiving?limit=50&start_date=${encodeURIComponent(since)}`, { headers: H, cache: 'no-store' });
  const list = await lr.json().catch(() => ({}));
  if (!lr.ok) return fail(`Resend: ${list.message || lr.statusText}`, 502, 'resend');
  const items: { id: string; from: unknown; subject?: string; created_at?: string }[] = Array.isArray(list.data) ? list.data : [];

  const store = hasDb() ? db() : null;
  if (store) await store.ready;
  const cached = new Map<string, Em>();
  if (store && items.length) {
    const rows = await store.sql`select id_inbound_email, data from acp_inbound_emails where id_inbound_email = any(${items.map(i => i.id)})`;
    rows.forEach(r => cached.set(r.id_inbound_email as string, r.data as Em));
  }

  const out: Em[] = [];
  for (const it of items) {
    let em = cached.get(it.id);
    if (!em) {
      const dr = await fetch(`${API}/emails/receiving/${it.id}`, { headers: H, cache: 'no-store' });
      const d = await dr.json().catch(() => ({}));
      if (!dr.ok) continue;
      em = { id: it.id, from: fromTxt(d.from ?? it.from), subject: String(d.subject ?? it.subject ?? ''), date: String(d.created_at ?? it.created_at ?? ''),
        text: String(d.text || (d.html ? htmlToText(String(d.html)) : '')) };
      if (store) await store.sql`insert into acp_inbound_emails (id_inbound_email, data) values (${em.id}, ${JSON.stringify(em)}::jsonb) on conflict do nothing`;
    }
    out.push(em);
  }
  return json({ emails: out });
}
