// Pages Function: POST /api/contacto — recebe o formulário de contacto e envia email para a Pongu.
// Envio: usa o binding `EMAIL` (send_email) se existir; caso contrário, a REST API do
// Cloudflare Email Service com os secrets CF_ACCOUNT_ID e CF_EMAIL_TOKEN.

interface Env {
  RESEND_API_KEY?: string; // chave da Resend (domínio pongu.pt já verificado lá)
  EMAIL?: { send(m: Record<string, unknown>): Promise<{ messageId: string }> };
  CF_ACCOUNT_ID?: string;
  CF_EMAIL_TOKEN?: string;
  EMAIL_FROM?: string; // remetente num domínio verificado; por omissão site@pongu.pt
}

const DESTINO = 'ola@pongu.pt';
const TEMPO_MINIMO_MS = 3000;
const LIMITES: Record<string, number> = { nome: 120, empresa: 160, contacto: 160, area: 120, mensagem: 4000 };

const resposta = (ok: boolean, status: number, erro?: string) =>
  new Response(JSON.stringify(ok ? { ok } : { ok, erro }), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const origem = request.headers.get('origin');
  if (origem && new URL(origem).host !== new URL(request.url).host) return resposta(false, 403, 'origem');

  let d: FormData;
  try { d = await request.formData(); } catch { return resposta(false, 400, 'formato'); }
  const v = (k: string) => String(d.get(k) ?? '').trim();

  // Anti-spam: honeypot preenchido ou envio demasiado rápido → fingir sucesso, não enviar.
  const t = Number(v('t'));
  if (v('website') || !t || Date.now() - t < TEMPO_MINIMO_MS) return resposta(true, 200);

  const campos = { nome: v('nome'), empresa: v('empresa'), contacto: v('contacto'), area: v('area'), mensagem: v('mensagem') };
  for (const k of ['nome', 'empresa', 'contacto'] as const) if (!campos[k]) return resposta(false, 422, `falta:${k}`);
  for (const [k, max] of Object.entries(LIMITES)) if (campos[k as keyof typeof campos].length > max) return resposta(false, 422, `longo:${k}`);
  if (!/@|\d{6,}/.test(campos.contacto.replace(/\s/g, ''))) return resposta(false, 422, 'contacto');

  const linha = (s: string) => s.replace(/[\r\n]+/g, ' ');
  const assunto = `Conversa: ${linha(campos.empresa)} (${linha(campos.nome)})`;
  const texto = `Nome: ${campos.nome}\nEmpresa: ${campos.empresa}\nContacto: ${campos.contacto}\nÁrea: ${campos.area || '-'}\n\n${campos.mensagem || '(sem mensagem)'}\n`;
  const from = env.EMAIL_FROM || 'site@pongu.pt';
  const replyTo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campos.contacto) ? campos.contacto : undefined;

  try {
    if (env.RESEND_API_KEY) {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from: `Site Pongu <${from}>`, to: [DESTINO], subject: assunto, text: texto, ...(replyTo && { reply_to: replyTo }) }),
      });
      if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 300)}`);
    } else if (env.EMAIL) {
      await env.EMAIL.send({ to: DESTINO, from, subject: assunto, text: texto, ...(replyTo && { replyTo }) });
    } else if (env.CF_ACCOUNT_ID && env.CF_EMAIL_TOKEN) {
      const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`, {
        method: 'POST',
        headers: { authorization: `Bearer ${env.CF_EMAIL_TOKEN}`, 'content-type': 'application/json' },
        body: JSON.stringify({ to: DESTINO, from, subject: assunto, text: texto, ...(replyTo && { reply_to: replyTo }) }),
      });
      if (!r.ok) throw new Error(`REST ${r.status}: ${(await r.text()).slice(0, 300)}`);
    } else {
      throw new Error('Sem binding EMAIL nem CF_ACCOUNT_ID/CF_EMAIL_TOKEN configurados');
    }
  } catch (e) {
    console.error('contacto: falha no envio', (e as { code?: string }).code, (e as Error).message);
    return resposta(false, 502, 'envio');
  }
  return resposta(true, 200);
};
