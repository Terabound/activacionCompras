import { fail, json } from '@/lib/http';

const DEFAULT_MODEL = 'claude-sonnet-5-5';

export async function POST(req: Request) {
  try { return await handle(req); } catch (e) { return fail(`No se pudo conectar con Anthropic: ${(e as Error).message}`, 502, 'network'); }
}
async function handle(req: Request) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return fail('Falta ANTHROPIC_API_KEY en el servidor', 500, 'config');
  const b = await req.json().catch(() => null);
  if (!b || typeof b.prompt !== 'string' || b.prompt.length > 60000) return fail('Pedido inválido', 400, 'bad_request');
  const call = (model: string) => fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model,
      max_tokens: 2000,
      system: 'Respondé únicamente con un objeto JSON válido, sin texto antes ni después y sin bloques de código.',
      messages: [{ role: 'user', content: b.prompt }],
    }),
  });
  const wanted = process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;
  let r = await call(wanted);
  let j = await r.json().catch(() => ({}));
  // Si el modelo configurado fue retirado o no existe, reintenta con el modelo por defecto.
  if (!r.ok && wanted !== DEFAULT_MODEL && j?.error?.type === 'not_found_error') {
    r = await call(DEFAULT_MODEL);
    j = await r.json().catch(() => ({}));
  }
  if (!r.ok) return fail(`Anthropic: ${j?.error?.message || r.statusText}`, 502, 'anthropic');
  const text: string = (j.content || []).filter((c: { type: string }) => c.type === 'text').map((c: { text: string }) => c.text).join('');
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return fail('La respuesta del modelo no es JSON', 502, 'parse');
  try { return json({ json: JSON.parse(m[0]), model: j.model }); } catch { return fail('La respuesta del modelo no es JSON válido', 502, 'parse'); }
}
