import { neon } from '@neondatabase/serverless';

let ready: Promise<void> | null = null;

export function hasDb() { return !!process.env.DATABASE_URL; }

export function db() {
  const sql = neon(process.env.DATABASE_URL!);
  if (!ready) {
    ready = (async () => {
      await sql`create table if not exists acp_app_states (id_app_state text primary key, data text not null, updated_at timestamptz not null default now())`;
      await sql`create table if not exists acp_inbound_emails (id_inbound_email text primary key, data jsonb not null, received_at timestamptz not null default now())`;
    })().catch(e => { ready = null; throw e; });
  }
  return { sql, ready };
}
