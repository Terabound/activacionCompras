import { db, hasDb } from '@/lib/db';
import { fail } from '@/lib/http';
export const dynamic = 'force-dynamic';
const ID = 'principal';

export async function GET() {
  if (!hasDb()) return fail('Sin base de datos', 404);
  const { sql, ready } = db(); await ready;
  const rows = await sql`select data from acp_app_states where id_app_state = ${ID}`;
  return new Response(rows.length ? (rows[0].data as string) : 'null', { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}

export async function PUT(req: Request) {
  if (!hasDb()) return fail('Sin base de datos', 501);
  const body = await req.text();
  try { JSON.parse(body); } catch { return fail('JSON inválido', 400); }
  if (body.length > 20_000_000) return fail('Estado demasiado grande', 413);
  const { sql, ready } = db(); await ready;
  await sql`insert into acp_app_states (id_app_state, data, updated_at) values (${ID}, ${body}, now())
            on conflict (id_app_state) do update set data = excluded.data, updated_at = now()`;
  return new Response(null, { status: 204 });
}
