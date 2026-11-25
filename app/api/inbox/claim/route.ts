import { db, hasDb } from '@/lib/db';
import { fail, json } from '@/lib/http';
export const dynamic = 'force-dynamic';

// Marca una respuesta recibida como procesada. Si otro navegador ya la tomó, devuelve 409
// para que no se procese (ni se manden mails) dos veces.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b.id !== 'string' || !b.id) return fail('Falta el id', 400, 'bad_request');
  if (!hasDb()) return json({ ok: true, db: false });
  try {
    const { sql, ready } = db(); await ready;
    await sql`create table if not exists acp_processed_emails (id_processed_email text primary key, processed_at timestamptz not null default now())`;
    const rows = await sql`insert into acp_processed_emails (id_processed_email) values (${b.id}) on conflict do nothing returning id_processed_email`;
    return rows.length ? json({ ok: true }) : fail('Ya procesada', 409, 'duplicate');
  } catch (e) { return fail(`Base de datos: ${(e as Error).message}`, 500, 'db'); }
}
