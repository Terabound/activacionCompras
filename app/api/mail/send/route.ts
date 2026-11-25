import { fail, json } from '@/lib/http';

export async function POST(req: Request) {
  try { return await handle(req); } catch (e) { return fail(`No se pudo conectar con Resend: ${(e as Error).message}`, 502, 'network'); }
}
async function handle(req: Request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return fail('Falta RESEND_API_KEY en el servidor', 500, 'config');
  const b = await req.json().catch(() => null);
  if (!b || !Array.isArray(b.to) || !b.to.length || !b.subject || !b.text) return fail('Faltan destinatario, asunto o texto', 400, 'bad_request');
  const replyTo = b.replyTo || process.env.MAIL_REPLY_TO;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json', ...(b.idempotencyKey ? { 'Idempotency-Key': String(b.idempotencyKey).slice(0, 256) } : {}) },
    body: JSON.stringify({
      from: b.from || process.env.MAIL_FROM || 'Activación de Compras <activacion@terabound.com>',
      to: b.to.slice(0, 50), subject: String(b.subject).slice(0, 300), text: b.text, html: b.html,
      ...(replyTo ? { reply_to: String(replyTo).split(/[,;]/).map((s: string) => s.trim()).filter(Boolean) } : {}),
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return fail(`Resend: ${j.message || j.name || r.statusText}`, 502, 'resend');
  return json({ id: j.id });
}
