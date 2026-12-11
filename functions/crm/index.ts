// Pages Function: /crm/ — lista de leads (D1) e mudança de estado. Sem JS, atrás do Cloudflare Access.
// Auth: valida o JWT do Access (Cf-Access-Jwt-Assertion) com WebCrypto; sem ACCESS_TEAM/ACCESS_AUD → 403.

interface Env {
  LEADS?: D1Database;
  ACCESS_TEAM?: string;
  ACCESS_AUD?: string;
}

const ESTADOS = ['novo', 'conversa', 'proposta', 'cliente', 'perdido'];

const b64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const json64 = (s: string) => JSON.parse(new TextDecoder().decode(b64url(s)));

// Chaves públicas do Access em cache no isolate (melhor esforço), 10 min.
let chaves: { team: string; em: number; keys: any[] } | null = null;
async function obterChaves(team: string): Promise<any[]> {
  if (chaves && chaves.team === team && Date.now() - chaves.em < 600_000) return chaves.keys;
  const res = await fetch(`https://${team}.cloudflareaccess.com/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error(`certs ${res.status}`);
  const keys = ((await res.json()) as { keys: any[] }).keys;
  chaves = { team, em: Date.now(), keys };
  return keys;
}

export async function autenticado(request: Request, env: Env): Promise<boolean> {
  if (!env.ACCESS_TEAM || !env.ACCESS_AUD) return false;
  const token = request.headers.get('cf-access-jwt-assertion');
  const partes = token?.split('.');
  if (!partes || partes.length !== 3) return false;
  try {
    const cab = json64(partes[0]);
    if (cab.alg !== 'RS256') return false;
    const jwk = (await obterChaves(env.ACCESS_TEAM)).find((k) => k.kid === cab.kid);
    if (!jwk) return false;
    const chave = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const valida = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', chave, b64url(partes[2]), new TextEncoder().encode(`${partes[0]}.${partes[1]}`));
    if (!valida) return false;
    const p = json64(partes[1]);
    const aud = Array.isArray(p.aud) ? p.aud : [p.aud];
    return aud.includes(env.ACCESS_AUD) && typeof p.exp === 'number' && p.exp * 1000 > Date.now()
      && p.iss === `https://${env.ACCESS_TEAM}.cloudflareaccess.com`;
  } catch (e) {
    console.error('crm: falha na validação do acesso', (e as Error).message);
    return false;
  }
}

const cabecalhos = {
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
  'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'",
};
const proibido = () => new Response('Acesso negado', { status: 403, headers: { ...cabecalhos, 'content-type': 'text/plain; charset=utf-8' } });
const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await autenticado(request, env))) return proibido();
  if (!env.LEADS) return new Response('Sem base de dados ligada', { status: 503, headers: cabecalhos });
  const { results } = await env.LEADS.prepare('SELECT * FROM leads ORDER BY criado DESC, id DESC LIMIT 500').all<Record<string, unknown>>();
  const linhas = results.map((l) => `<tr>
<td>${esc(String(l.criado).slice(0, 16).replace('T', ' '))}</td>
<td>${esc(l.prioridade)}</td>
<th scope="row">${esc(l.negocio)}</th>
<td>${esc(l.tipo)}<br>${esc(l.areas)}</td>
<td>${esc(l.zona)}<br>${esc(l.prazo)}${l.origem ? `<br>${esc(l.origem)}` : ''}</td>
<td>${esc(l.nome)}<br>${esc(l.meio)}: ${esc(l.contacto)}${l.mensagem ? `<br>${esc(l.mensagem)}` : ''}</td>
<td><form method="post" action="/crm/"><input type="hidden" name="id" value="${esc(l.id)}">
<label>Estado de ${esc(l.negocio)} <select name="estado">${ESTADOS.map((e) => `<option${e === l.estado ? ' selected' : ''}>${e}</option>`).join('')}</select></label>
<button>Guardar</button></form></td>
</tr>`).join('\n');
  const html = `<!doctype html>
<html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>CRM · Pongu</title>
<style>body{font:16px/1.4 system-ui,sans-serif;margin:1rem}table{border-collapse:collapse;width:100%}th,td{border:1px solid #888;padding:.4rem;text-align:left;vertical-align:top}label{display:block}</style>
</head><body><main><h1>Leads</h1>
<table><caption>${results.length} leads, mais recentes primeiro</caption>
<thead><tr><th scope="col">Criado</th><th scope="col">Prioridade</th><th scope="col">Negócio</th><th scope="col">Pedido</th><th scope="col">Onde e quando</th><th scope="col">Contacto</th><th scope="col">Estado</th></tr></thead>
<tbody>
${linhas}
</tbody></table></main></body></html>`;
  return new Response(html, { headers: { ...cabecalhos, 'content-type': 'text/html; charset=utf-8' } });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await autenticado(request, env))) return proibido();
  let host = '';
  try { host = new URL(request.headers.get('origin') ?? '').host; } catch { /* sem origem */ }
  if (host !== new URL(request.url).host) return proibido();
  if (!env.LEADS) return new Response('Sem base de dados ligada', { status: 503, headers: cabecalhos });
  const f = await request.formData().catch(() => null);
  const id = Number(f?.get('id'));
  const estado = f?.get('estado');
  if (!Number.isInteger(id) || typeof estado !== 'string' || !ESTADOS.includes(estado)) return new Response('Pedido inválido', { status: 400, headers: cabecalhos });
  await env.LEADS.prepare('UPDATE leads SET estado = ?, atualizado = ? WHERE id = ?').bind(estado, new Date().toISOString(), id).run();
  return new Response(null, { status: 303, headers: { ...cabecalhos, location: '/crm/' } });
};
