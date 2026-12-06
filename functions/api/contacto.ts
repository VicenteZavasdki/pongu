// Pages Function: POST /api/contacto — recebe o formulário de contacto e envia email para a PONGU.
// Contrato: design/formulario-contrato.md. Aceita JSON (formulário com JS) e
// application/x-www-form-urlencoded / multipart (fallback sem JS; `areas` pode repetir-se).
// Envio: Resend (RESEND_API_KEY); alternativas: binding `EMAIL` ou REST do Cloudflare Email Service.

interface Env {
  RESEND_API_KEY?: string;
  EMAIL?: { send(m: Record<string, unknown>): Promise<{ messageId: string }> };
  CF_ACCOUNT_ID?: string;
  CF_EMAIL_TOKEN?: string;
  EMAIL_FROM?: string; // remetente num domínio verificado; por omissão site@pongu.pt
}

const DESTINO = 'ola@pongu.pt';
const TEMPO_MINIMO_MS = 3000;

const NEGOCIOS: Record<string, string> = {
  restauracao: 'Restauração (Restaurantes, cafés, bares e similares)',
  comercio: 'Comércio (Lojas e retalho)',
  servicos: 'Serviços (Empresas e profissionais)',
  outro: 'Outro (Outras atividades)',
};
const NEGOCIO_CURTO: Record<string, string> = {
  restauracao: 'Restauração', comercio: 'Comércio', servicos: 'Serviços', outro: 'Outro',
};
const AREAS: Record<string, string> = {
  presenca: 'Presença online e website',
  comunicacao: 'Comunicação com clientes',
  reservas: 'Reservas e encomendas',
  organizacao: 'Organização do negócio',
  processos: 'Processos e automação',
  'nao-sei': 'Ainda não sei. Preciso de ajuda a identificar.',
};
const MEIOS: Record<string, string> = { email: 'Email', telefone: 'Telefone' };

const RE_EMAIL = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/;
const RE_TELEFONE = /^\+?[\d ]+$/;

// Limite simples por IP, em memória do isolate (melhor esforço: não é partilhado entre isolates/regiões).
const JANELA_MS = 10 * 60 * 1000;
const MAX_POR_JANELA = 5;
const pedidosPorIp = new Map<string, number[]>();
function excedeLimite(ip: string, agora: number): boolean {
  const recentes = (pedidosPorIp.get(ip) ?? []).filter((t) => agora - t < JANELA_MS);
  if (pedidosPorIp.size > 5000) pedidosPorIp.clear();
  recentes.push(agora);
  pedidosPorIp.set(ip, recentes);
  return recentes.length > MAX_POR_JANELA;
}

type Erro = 'validacao' | 'envio' | 'origem' | 'metodo' | 'limite';
const json = (status: number, corpo: Record<string, unknown>) =>
  new Response(JSON.stringify(corpo), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
const ok = () => json(200, { ok: true });
const falha = (status: number, erro: Erro, campo?: string) =>
  json(status, campo ? { ok: false, erro, campo } : { ok: false, erro });

interface Bruto {
  nome: unknown; negocio: unknown; areas: unknown; meio: unknown; contacto: unknown;
  mensagem: unknown; website: unknown; t: unknown; semJs: boolean;
}

async function lerPedido(request: Request): Promise<Bruto | null> {
  const tipo = (request.headers.get('content-type') ?? '').toLowerCase();
  if (tipo.includes('application/json')) {
    let d: Record<string, unknown>;
    try { d = await request.json(); } catch { return null; }
    if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
    return { nome: d.nome, negocio: d.negocio, areas: d.areas, meio: d.meio, contacto: d.contacto,
      mensagem: d.mensagem, website: d.website, t: d.t, semJs: false };
  }
  if (tipo.includes('application/x-www-form-urlencoded') || tipo.includes('multipart/form-data')) {
    let f: FormData;
    try { f = await request.formData(); } catch { return null; }
    const s = (k: string) => { const v = f.get(k); return typeof v === 'string' ? v : undefined; };
    const meio = s('meio');
    // O formulário tem campos separados `email`/`telefone`; aceita também `contacto`.
    const contacto = s('contacto') || (meio === 'email' ? s('email') : meio === 'telefone' ? s('telefone') : undefined);
    return { nome: s('nome'), negocio: s('negocio'), areas: f.getAll('areas').filter((v) => typeof v === 'string'),
      meio, contacto, mensagem: s('mensagem'), website: s('website'), t: s('t'), semJs: true };
  }
  return null;
}

interface Pedido { nome: string; negocio: string; areas: string[]; meio: string; contacto: string; mensagem: string }

export function validar(b: Bruto): { campo: string } | Pedido {
  const txt = (v: unknown) => (typeof v === 'string' ? v.trim() : undefined);

  const nome = txt(b.nome);
  if (!nome || nome.length > 80) return { campo: 'nome' };

  const negocio = txt(b.negocio);
  if (!negocio || !Object.hasOwn(NEGOCIOS, negocio)) return { campo: 'negocio' };

  if (!Array.isArray(b.areas) || b.areas.length < 1 || b.areas.length > 5) return { campo: 'areas' };
  const areas = b.areas.map(txt);
  if (areas.some((a) => !a || !Object.hasOwn(AREAS, a))) return { campo: 'areas' };
  if (new Set(areas).size !== areas.length) return { campo: 'areas' };
  if (areas.includes('nao-sei') && areas.length > 1) return { campo: 'areas' };

  const meio = txt(b.meio);
  if (!meio || !Object.hasOwn(MEIOS, meio)) return { campo: 'meio' };

  const contacto = txt(b.contacto);
  if (!contacto || contacto.length > 160) return { campo: 'contacto' };
  if (meio === 'email' && !RE_EMAIL.test(contacto)) return { campo: 'contacto' };
  if (meio === 'telefone') {
    const digitos = contacto.replace(/\D/g, '').length;
    if (!RE_TELEFONE.test(contacto) || digitos < 9 || digitos > 15) return { campo: 'contacto' };
  }

  if (b.mensagem !== undefined && b.mensagem !== null && typeof b.mensagem !== 'string') return { campo: 'mensagem' };
  const mensagem = txt(b.mensagem) ?? '';
  if (mensagem.length > 2000) return { campo: 'mensagem' };

  return { nome, negocio, areas: areas as string[], meio, contacto, mensagem };
}

function compor(p: Pedido) {
  const linha = (s: string) => s.replace(/[\r\n\t]+/g, ' ');
  const assunto = `Pedido de contacto — ${linha(p.nome)} (${NEGOCIO_CURTO[p.negocio]})`;
  const texto = [
    'Novo pedido de contacto recebido pelo site pongu.pt.',
    '',
    `Nome: ${p.nome}`,
    `Tipo de negócio: ${NEGOCIOS[p.negocio]}`,
    'Áreas de interesse:',
    ...p.areas.map((a) => `  - ${AREAS[a]}`),
    `Meio de contacto preferido: ${MEIOS[p.meio]}`,
    `${p.meio === 'email' ? 'Email' : 'Telefone'}: ${p.contacto}`,
    '',
    'Mensagem:',
    p.mensagem || '(sem mensagem)',
    '',
  ].join('\n');
  return { assunto, texto };
}

// Sem JS o navegador recebe um redirect para a página de contacto, em vez de JSON cru.
export const onRequest: PagesFunction<Env> = async (ctx) => {
  const r = await tratar(ctx);
  if ((ctx.request.headers.get('content-type') ?? '').includes('application/json')) return r;
  const { ok } = (await r.clone().json().catch(() => ({ ok: false }))) as { ok?: boolean };
  return new Response(null, { status: 303, headers: { location: `/contacto/?${ok ? 'enviado=1' : 'erro=1'}`, 'cache-control': 'no-store' } });
};

const tratar: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method !== 'POST') return falha(405, 'metodo');

  const origem = request.headers.get('origin');
  if (origem) {
    let host = '';
    try { host = new URL(origem).host; } catch { /* origem inválida */ }
    if (host !== new URL(request.url).host) return falha(403, 'origem');
  }

  const bruto = await lerPedido(request);
  if (!bruto) return falha(400, 'validacao');

  // Anti-spam: honeypot preenchido ou envio demasiado rápido → fingir sucesso, sem enviar.
  if (typeof bruto.website === 'string' ? bruto.website.trim() !== '' : bruto.website != null) return ok();
  // `t` = ms desde que o formulário abriu. O fallback sem JS não o consegue enviar, por isso só se exige com JSON.
  if (!(bruto.semJs && (bruto.t === undefined || bruto.t === ''))) {
    const t = Number(bruto.t);
    if (!Number.isFinite(t) || t < TEMPO_MINIMO_MS) return ok();
  }

  const r = validar(bruto);
  if ('campo' in r) return falha(422, 'validacao', r.campo);

  const ip = request.headers.get('cf-connecting-ip');
  if (ip && excedeLimite(ip, Date.now())) return falha(429, 'limite');

  const { assunto, texto } = compor(r);
  const from = env.EMAIL_FROM || 'site@pongu.pt';
  const replyTo = r.meio === 'email' ? r.contacto : undefined;

  try {
    if (env.RESEND_API_KEY) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from: `Site PONGU <${from}>`, to: [DESTINO], subject: assunto, text: texto, ...(replyTo && { reply_to: replyTo }) }),
      });
      if (!res.ok) throw new Error(`Resend ${res.status}`);
    } else if (env.EMAIL) {
      await env.EMAIL.send({ to: DESTINO, from, subject: assunto, text: texto, ...(replyTo && { replyTo }) });
    } else if (env.CF_ACCOUNT_ID && env.CF_EMAIL_TOKEN) {
      const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`, {
        method: 'POST',
        headers: { authorization: `Bearer ${env.CF_EMAIL_TOKEN}`, 'content-type': 'application/json' },
        body: JSON.stringify({ to: DESTINO, from, subject: assunto, text: texto, ...(replyTo && { reply_to: replyTo }) }),
      });
      if (!res.ok) throw new Error(`REST ${res.status}`);
    } else {
      throw new Error('sem fornecedor de email configurado');
    }
  } catch (e) {
    // Só o estado/erro técnico; nunca dados do pedido.
    console.error('contacto: falha no envio', (e as Error).message);
    return falha(502, 'envio');
  }
  return ok();
};
