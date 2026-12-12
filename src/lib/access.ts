// Verificação do JWT do Cloudflare Access (Cf-Access-Jwt-Assertion) com WebCrypto, partilhada pelas rotas /api/crm/.
// Fica fora de functions/ para o Pages não a tornar numa rota. Sem ACCESS_TEAM/ACCESS_AUD → 403.

export interface Env {
  LEADS?: D1Database;
  ACCESS_TEAM?: string;
  ACCESS_AUD?: string;
}

export const ESTADOS = ['novo', 'conversa', 'proposta', 'cliente', 'perdido'];

export const cabecalhos = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };
export const proibido = () => new Response('Proibido', { status: 403, headers: cabecalhos });
export const resposta = (corpo: unknown, status = 200) => Response.json(corpo, { status, headers: cabecalhos });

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

// Guarda comum: devolve a resposta de recusa, ou null se o pedido pode seguir.
// Escritas (POST/PATCH) exigem Origin igual ao host (CSRF).
export async function proteger(request: Request, env: Env): Promise<Response | null> {
  if (!(await autenticado(request, env))) return proibido();
  if (request.method !== 'GET') {
    let host = '';
    try { host = new URL(request.headers.get('origin') ?? '').host; } catch { /* sem origem */ }
    if (host !== new URL(request.url).host) return proibido();
  }
  if (!env.LEADS) return new Response('Sem base de dados ligada', { status: 503, headers: cabecalhos });
  return null;
}
