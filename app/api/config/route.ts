import { hasDb } from '@/lib/db';
import { json } from '@/lib/http';
export const dynamic = 'force-dynamic';
export function GET() {
  const e = process.env;
  return json({
    server: true,
    mail: !!e.RESEND_API_KEY,
    inbound: !!e.RESEND_API_KEY && !!e.MAIL_REPLY_TO,
    ia: !!e.ANTHROPIC_API_KEY,
    db: hasDb(),
    from: e.MAIL_FROM || 'Activación de Compras <activacion@terabound.com>',
    replyTo: e.MAIL_REPLY_TO || '',
  });
}
