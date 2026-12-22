// Pages Function: POST /api/contacto — recebe o formulário de contacto e envia email para a PONGU.
// Contrato: design/formulario-contrato.md. Aceita JSON (formulário com JS) e
// application/x-www-form-urlencoded / multipart (fallback sem JS; `areas` pode repetir-se).
// Envio: Resend (RESEND_API_KEY).

import { negocios, areas, zonas, prazos, origens, RE_EMAIL } from '../../src/data/contacto.ts';

interface Env {
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string; // remetente num domínio verificado; por omissão site@pongu.pt
}

const DESTINO = 'ola@pongu.pt';
const TEMPO_MINIMO_MS = 3000;

const NEGOCIOS: Record<string, string> = Object.fromEntries(negocios.map(([v, t, d]) => [v, `${t} (${d})`]));
const NEGOCIO_CURTO: Record<string, string> = Object.fromEntries(negocios.map(([v, t]) => [v, t]));
const AREAS: Record<string, string> = Object.fromEntries(areas);
const ZONAS: Record<string, string> = Object.fromEntries(zonas);
const PRAZOS: Record<string, string> = Object.fromEntries(prazos);
const ORIGENS: Record<string, string> = Object.fromEntries(origens);
const MEIOS: Record<string, string> = { email: 'Email', telefone: 'Telefone' };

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
  nome: unknown; negocio: unknown; areas: unknown; zona: unknown; prazo: unknown; nomeNegocio: unknown;
  meio: unknown; contacto: unknown; origem: unknown;
  mensagem: unknown; website: unknown; t: unknown; semJs: boolean;
}

async function lerPedido(request: Request): Promise<Bruto | null> {
  const tipo = (request.headers.get('content-type') ?? '').toLowerCase();
  if (tipo.includes('application/json')) {
    let d: Record<string, unknown>;
    try { d = await request.json(); } catch { return null; }
    if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
    return { nome: d.nome, negocio: d.negocio, areas: d.areas, zona: d.zona, prazo: d.prazo,
      nomeNegocio: d.nomeNegocio, meio: d.meio, contacto: d.contacto, origem: d.origem,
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
      zona: s('zona'), prazo: s('prazo'), nomeNegocio: s('nomeNegocio'), origem: s('origem'),
      meio, contacto, mensagem: s('mensagem'), website: s('website'), t: s('t'), semJs: true };
  }
  return null;
}

interface Pedido {
  nome: string; negocio: string; areas: string[]; zona: string; prazo: string; nomeNegocio: string;
  meio: string; contacto: string; origem: string; mensagem: string;
}

export function validar(b: Bruto): { campo: string } | Pedido {
  const txt = (v: unknown) => (typeof v === 'string' ? v.trim() : undefined);

  const opcional = (v: unknown) => (v === undefined || v === null ? '' : typeof v === 'string' ? v.trim() : undefined);
  // tipo de negócio e prazo já não se perguntam no site: podem faltar, mas se vierem têm de ser da lista
  const negocio = opcional(b.negocio);
  if (negocio === undefined || (negocio !== '' && !Object.hasOwn(NEGOCIOS, negocio))) return { campo: 'negocio' };

  if (!Array.isArray(b.areas) || b.areas.length < 1 || b.areas.length > 5) return { campo: 'areas' };
  const escolhidas = b.areas.map(txt);
  if (escolhidas.some((a) => !a || !Object.hasOwn(AREAS, a))) return { campo: 'areas' };
  if (new Set(escolhidas).size !== escolhidas.length) return { campo: 'areas' };
  if (escolhidas.includes('nao-sei') && escolhidas.length > 1) return { campo: 'areas' };

  const zona = txt(b.zona);
  if (!zona || !Object.hasOwn(ZONAS, zona)) return { campo: 'zona' };
  const prazo = opcional(b.prazo);
  if (prazo === undefined || (prazo !== '' && !Object.hasOwn(PRAZOS, prazo))) return { campo: 'prazo' };

  const nome = txt(b.nome);
  if (!nome || nome.length > 80) return { campo: 'nome' };
  const nomeNegocio = opcional(b.nomeNegocio);
  if (nomeNegocio === undefined || nomeNegocio.length > 80) return { campo: 'nomeNegocio' };

  // um só campo no formulário: sem JS o meio não vem e tira-se do que foi escrito
  const meio = txt(b.meio) ?? (typeof b.contacto === 'string' ? (b.contacto.includes('@') ? 'email' : 'telefone') : undefined);
  if (!meio || !Object.hasOwn(MEIOS, meio)) return { campo: 'meio' };

  const contacto = txt(b.contacto);
  if (!contacto || contacto.length > 160) return { campo: 'contacto' };
  if (meio === 'email' && !RE_EMAIL.test(contacto)) return { campo: 'contacto' };
  if (meio === 'telefone') {
    const digitos = contacto.replace(/\D/g, '').length;
    if (!RE_TELEFONE.test(contacto) || digitos < 9 || digitos > 15) return { campo: 'contacto' };
  }

  const origem = opcional(b.origem);
  if (origem === undefined || (origem !== '' && !Object.hasOwn(ORIGENS, origem))) return { campo: 'origem' };

  if (b.mensagem !== undefined && b.mensagem !== null && typeof b.mensagem !== 'string') return { campo: 'mensagem' };
  const mensagem = txt(b.mensagem) ?? '';
  if (mensagem.length > 2000) return { campo: 'mensagem' };

  return { nome, negocio, areas: escolhidas as string[], zona, prazo, nomeNegocio, meio, contacto, origem, mensagem };
}

export type Classe = 'Quente' | 'Morno' | 'Fora';
// Zona servida: quente se há prazo, morno se só explora. Fora da zona: morno se há prazo, fora se só explora.
export function classificar(zona: string, prazo: string): Classe {
  if (zona !== 'outro') return prazo === 'a-explorar' ? 'Morno' : 'Quente';
  return prazo === 'a-explorar' ? 'Fora' : 'Morno';
}
const PRAZO_CURTO: Record<string, string> = { ja: 'Já', 'proximos-meses': 'Próximos meses', 'a-explorar': 'A explorar' };
const RESPOSTA: Record<Classe, string> = {
  Quente: 'responder no mesmo dia útil',
  Morno: 'responder no dia útil seguinte',
  Fora: 'responder no dia útil seguinte, com o modelo para fora da zona',
};
const linha = (s: string) => s.replace(/[\r\n\t]+/g, ' ');

const EMOJI: Record<Classe, string> = { Quente: '🔴', Morno: '🟡', Fora: '⚪' };
const COR: Record<Classe, string> = { Quente: '#B4321F', Morno: '#C98A1E', Fora: '#8A8499' };
// Nome curto da necessidade, para o assunto se ler de relance.
const AREA_CURTA: Record<string, string> = { presenca: 'Google e website', comunicacao: 'Mensagens', reservas: 'Reservas', organizacao: 'Organização', processos: 'Automação', 'nao-sei': 'Diagnóstico' };
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

// Assunto: emoji da prioridade, quem (negócio ou pessoa), o que quer, e só depois prioridade e zona.
export function compor(p: Pedido) {
  const classe = classificar(p.zona, p.prazo);
  const quem = (linha(p.nomeNegocio) || linha(p.nome)).slice(0, 40);
  const quer = AREA_CURTA[p.areas[0]] + (p.areas.length > 1 ? ` +${p.areas.length - 1}` : '');
  const assunto = `${EMOJI[classe]} ${quem} · ${quer} · ${classe} · ${ZONAS[p.zona]}`;
  const texto = [
    'Novo pedido de contacto recebido pelo site pongu.pt.',
    '',
    `Prioridade: ${classe} (${RESPOSTA[classe]})`,
    `Nome: ${linha(p.nome)}`,
    `Nome do negócio: ${linha(p.nomeNegocio) || '(não indicado)'}`,
    `Tipo de negócio: ${NEGOCIOS[p.negocio] ?? '(não indicado)'}`,
    'Áreas de interesse:',
    ...p.areas.map((a) => `  - ${AREAS[a]}`),
    `Onde fica: ${ZONAS[p.zona]}`,
    `Para quando: ${PRAZOS[p.prazo] ?? '(não indicado)'}`,
    `Como nos conheceu: ${p.origem ? ORIGENS[p.origem] : '(não indicado)'}`,
    `Meio de contacto preferido: ${MEIOS[p.meio]}`,
    `${p.meio === 'email' ? 'Email' : 'Telefone'}: ${p.contacto}`,
    '',
    'Mensagem:',
    p.mensagem || '(sem mensagem)',
    '',
  ].join('\n');
  // HTML: faixa com a cor da prioridade e um cartão de resumo; todos os campos escapados (vêm de desconhecidos).
  const fila = (k: string, v: string) => `<tr><td style="padding:6px 12px 6px 0;color:#55506A;vertical-align:top">${k}</td><td style="padding:6px 0">${esc(v)}</td></tr>`;
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;color:#1E1B2E;max-width:560px">
<div style="background:${COR[classe]};color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;font-weight:600">${EMOJI[classe]} ${classe}: ${RESPOSTA[classe]}</div>
<div style="border:1px solid #e3ddd0;border-top:0;border-radius:0 0 12px 12px;padding:16px">
<p style="margin:0 0 4px;font-size:20px;font-weight:600">${esc(quem)}</p>
<p style="margin:0 0 12px;color:#55506A">${[NEGOCIO_CURTO[p.negocio], ZONAS[p.zona], PRAZOS[p.prazo]].filter(Boolean).map(esc).join(' · ')}</p>
<table style="border-collapse:collapse">${fila('Nome', linha(p.nome))}${fila('Quer melhorar', p.areas.map((a) => AREAS[a]).join(', '))}${fila(MEIOS[p.meio], p.contacto)}${fila('Conheceu por', p.origem ? ORIGENS[p.origem] : '(não indicado)')}</table>
${p.mensagem ? `<p style="margin:12px 0 0;padding:12px;background:#F3EEE3;border-radius:8px;white-space:pre-wrap">${esc(p.mensagem)}</p>` : ''}
</div></div>`;
  return { assunto, texto, html };
}

// Só o primeiro nome, filtrado: o nome vem de um desconhecido e a mensagem sai do domínio da Pongu.
export function primeiroNome(nome: string): string {
  const n = nome.trim().split(/\s+/)[0] ?? '';
  return /^[\p{L}][\p{L}'’-]{0,29}$/u.test(n) ? n : '';
}

// Texto simples, sem telefone, mensagem nem nome do negócio: só escolhas de listas fechadas.
export function textoConfirmacao(p: Pedido): string {
  const n = primeiroNome(p.nome);
  return [
    n ? `Olá, ${n}.` : 'Olá.',
    '',
    'Recebemos o seu pedido de contacto feito em pongu.pt. Obrigado.',
    '',
    'O que acontece a seguir:',
    '1. Respondemos normalmente no próximo dia útil, por este email.',
    '2. Marcamos uma primeira conversa, gratuita e sem compromisso.',
    '3. Se fizer sentido, segue uma proposta escrita.',
    '',
    'Guardámos estas respostas:',
    ...(p.negocio ? [`Negócio: ${NEGOCIO_CURTO[p.negocio]}`] : []),
    `A melhorar: ${p.areas.map((a) => AREAS[a]).join(' · ')}`,
    `Zona: ${ZONAS[p.zona]}`,
    ...(p.prazo ? [`Prazo: ${PRAZOS[p.prazo]}`] : []),
    '',
    'Quer acrescentar ou corrigir alguma coisa? Responda a este email.',
    '',
    'Não fez este pedido? Responda a dizer que não foi você e apagamos o pedido.',
    '',
    'Usamos estes dados apenas para responder ao seu pedido e guardamo-los até 2 anos. Responsável: Pongu, Amarante. Política de Privacidade: https://pongu.pt/privacidade/',
    '',
    'Vicente, fundador',
    'Pongu, Amarante',
    DESTINO,
    '',
  ].join('\n');
}

// Máx. 1 confirmação por endereço por hora (memória do isolate, melhor esforço): evita usar o domínio para spam a terceiros.
const confirmacoesPorEmail = new Map<string, number>();
function confirmacaoPermitida(email: string, agora: number): boolean {
  const k = email.toLowerCase();
  if (confirmacoesPorEmail.size > 5000) confirmacoesPorEmail.clear();
  const ult = confirmacoesPorEmail.get(k);
  if (ult !== undefined && agora - ult < 60 * 60 * 1000) return false;
  confirmacoesPorEmail.set(k, agora);
  return true;
}

// A falha da confirmação nunca falha o pedido: o interno já foi entregue.
async function confirmar(r: Pedido, key: string, from: string) {
  if (r.meio !== 'email' || /@pongu\.pt$/i.test(r.contacto) || !confirmacaoPermitida(r.contacto, Date.now())) return;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: `Pongu <${from}>`, to: [r.contacto], reply_to: DESTINO,
        subject: 'Recebemos o seu pedido', text: textoConfirmacao(r),
        headers: { 'Auto-Submitted': 'auto-generated' },
      }),
    });
    if (!res.ok) console.error('contacto: falha na confirmação', res.status);
  } catch {
    console.error('contacto: falha na confirmação', 'rede');
  }
}

// Sem JS o navegador recebe um redirect para a página de contacto, em vez de JSON cru.
export const onRequest: PagesFunction<Env> = async (ctx) => {
  const r = await tratar(ctx);
  if ((ctx.request.headers.get('content-type') ?? '').toLowerCase().includes('application/json')) return r;
  const { ok } = (await r.clone().json().catch(() => ({ ok: false }))) as { ok?: boolean };
  return new Response(null, { status: 303, headers: { location: `/contacto/#${ok ? 'enviado' : 'erro'}`, 'cache-control': 'no-store' } });
};

export const tratar: PagesFunction<Env> = async ({ request, env }) => {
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
  // shortcut: sem JS, um bot com t vazio salta este controlo (fica o honeypot e o limite por IP); aceite pelo Vicente (#44), rever se chegar spam.
  if (!(bruto.semJs && (bruto.t === undefined || bruto.t === ''))) {
    const t = Number(bruto.t);
    if (!Number.isFinite(t) || t < TEMPO_MINIMO_MS) return ok();
  }

  const r = validar(bruto);
  if ('campo' in r) return falha(422, 'validacao', r.campo);

  const ip = request.headers.get('cf-connecting-ip');
  if (ip && excedeLimite(ip, Date.now())) return falha(429, 'limite');

  const { assunto, texto, html } = compor(r);
  const from = env.EMAIL_FROM || 'site@pongu.pt';
  const replyTo = r.meio === 'email' ? r.contacto : undefined;

  try {
    if (env.RESEND_API_KEY) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
        body: JSON.stringify({ from: `Site PONGU <${from}>`, to: [DESTINO], subject: assunto, text: texto, html, ...(replyTo && { reply_to: replyTo }) }),
      });
      if (!res.ok) throw new Error(`Resend ${res.status}`);
      await confirmar(r, env.RESEND_API_KEY, from);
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
