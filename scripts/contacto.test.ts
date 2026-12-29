// Corre com: npm test. Fica fora de functions/ para o Pages não o tornar numa rota.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { SQL_FUNIL } from '../functions/api/crm/funil.ts';
import { funil, parte, duracao, type LinhaFunil } from '../src/lib/funil.ts';
import { validar, tratar, onRequest, classificar, compor, primeiroNome, textoConfirmacao } from '../functions/api/contacto.ts';
import { lerLink } from '../src/data/contacto.ts';
import { limiteRetencao, hojeLisboa, somarDias, dataValida, erroPasso, passoSugerido, passoSeguinte, AVALIACAO, AUTORIZACAO } from '../src/lib/passos.ts';
import { rascunho, LACUNA } from '../src/lib/rascunho.ts';
import { chaveContacto, foraDoPrazo, haDias, juntarRepetidos, resumoHoje, type Lead } from '../src/lib/crm.ts';

const base = { nome: 'Ana', negocio: 'restauracao', areas: ['presenca'], zona: 'amarante', prazo: 'ja', nomeNegocio: '', meio: 'email', contacto: 'ana@exemplo.pt', origem: '', mensagem: '', website: '', t: '5000', semJs: false };
const campo = (m: Record<string, unknown>) => { const r = validar({ ...base, ...m }); return 'campo' in r ? r.campo : 'ok'; };

assert.equal(campo({}), 'ok');
assert.equal(campo({ contacto: "o'neill@gmail.com" }), 'ok');
assert.equal(campo({ contacto: 'a<b@x.pt' }), 'contacto');
assert.equal(campo({ nome: '  ' }), 'nome');
assert.equal(campo({ negocio: 'toString' }), 'negocio');
assert.equal(campo({ areas: ['nao-sei', 'presenca'] }), 'areas');
assert.equal(campo({ areas: ['presenca', 'presenca'] }), 'areas');
assert.equal(campo({ meio: 'telefone', contacto: '912 345 678' }), 'ok');
assert.equal(campo({ meio: 'telefone', contacto: '12345678' }), 'contacto');
assert.equal(campo({ mensagem: 'x'.repeat(2001) }), 'mensagem');
for (const z of ['lisboa', '', undefined, 'toString']) assert.equal(campo({ zona: z }), 'zona');
assert.equal(campo({ zona: 'vila-real' }), 'ok');
for (const p of ['amanha', 5, '__proto__']) assert.equal(campo({ prazo: p }), 'prazo');
assert.equal(campo({ prazo: 'a-explorar' }), 'ok');
assert.equal(campo({ nomeNegocio: 'x'.repeat(81) }), 'nomeNegocio');
assert.equal(campo({ nomeNegocio: 123 }), 'nomeNegocio');
for (const n of ['  ', undefined, null, 'Tasca do Zé']) assert.equal(campo({ nomeNegocio: n }), 'ok');
for (const o of ['tv', 5, 'constructor']) assert.equal(campo({ origem: o }), 'origem');
for (const o of ['', undefined, null, 'redes', 'nao-dizer']) assert.equal(campo({ origem: o }), 'ok');
const guardado = validar({ ...base, nomeNegocio: '  Tasca  ', origem: undefined });
assert.ok(!('campo' in guardado) && guardado.nomeNegocio === 'Tasca' && guardado.origem === '');
// O formulário de três perguntas não manda prazo nem tipo de negócio; sem JS também não manda o meio.
const curto = { prazo: undefined, negocio: '', meio: undefined };
assert.equal(campo(curto), 'ok');
for (const [c, m] of [['ana@exemplo.pt', 'email'], ['912 345 678', 'telefone']]) {
  const p = validar({ ...base, ...curto, contacto: c } as any); assert.ok(!('campo' in p) && p.meio === m);
  const e = compor(p); assert.ok(!/undefined/.test(e.assunto + e.texto + e.html + textoConfirmacao(p)));
}
assert.equal(campo({ ...curto, contacto: 'ana arroba' }), 'contacto');
for (const c of ['<script>', 'Folheto', 'a'.repeat(41), 5, 'a b']) assert.equal(campo({ campanha: c }), 'campanha');
for (const c of ['', undefined, null, 'folheto', 'a'.repeat(40)]) assert.equal(campo({ campanha: c }), 'ok');
console.log('✓ validar');

// F9: classificação e assunto.
const combos: [string, string, string][] = [
  ['amarante', 'ja', 'Quente'], ['amarante', 'proximos-meses', 'Quente'], ['amarante', 'a-explorar', 'Morno'],
  ['porto', 'ja', 'Quente'], ['vila-real', 'a-explorar', 'Morno'],
  ['outro', 'ja', 'Morno'], ['outro', 'proximos-meses', 'Morno'], ['outro', 'a-explorar', 'Fora'],
];
for (const [z, p, c] of combos) assert.equal(classificar(z, p), c, `${z}/${p}`);
const ped = (m: Record<string, unknown>) => { const r = validar({ ...base, ...m }); assert.ok(!('campo' in r)); return r as Exclude<typeof r, { campo: string }>; };
const { assunto } = compor(ped({ nome: 'Ana\r\nBcc: x@y.pt' }));
assert.ok(assunto.startsWith('🔴 Ana'), assunto);
// assunto começa pelo negócio quando existe, depois o que quer
assert.ok(compor(ped({ nomeNegocio: 'Tasca do Zé', areas: ['presenca', 'reservas'] })).assunto.startsWith('🔴 Tasca do Zé · Google e website +1 · Quente · Amarante'));
assert.ok(compor(ped({ zona: 'outro', prazo: 'a-explorar' })).assunto.startsWith('⚪'));
assert.ok(!/[\r\n]/.test(compor(ped({ nomeNegocio: 'Tasca\r\nBcc: x@y.pt' })).assunto));
// HTML escapa o que vem do visitante
const eh = compor(ped({ mensagem: '<script>x</script>', nomeNegocio: '<b>T</b>' })).html;
assert.ok(!eh.includes('<script>') && eh.includes('&lt;script&gt;') && eh.includes('&lt;b&gt;T'));
assert.ok(!/[—–\r\n]/.test(assunto));
const interno = compor(ped({ zona: 'outro', prazo: 'a-explorar', origem: 'redes', nomeNegocio: 'Tasca' })).texto;
for (const s of ['Prioridade: Fora', 'Onde fica: Outro', 'Para quando: Só a explorar', 'Nome do negócio: Tasca', 'Como nos conheceu: Redes sociais']) assert.ok(interno.includes(s), s);
assert.ok(compor(ped({})).texto.includes('Como nos conheceu: (não indicado)'));
assert.ok(!compor(ped({})).texto.includes('Campanha:'));
assert.ok(compor(ped({ campanha: 'folheto' })).texto.includes('Campanha: folheto'));
console.log('✓ classificação e email interno');

// Texto da confirmação.
assert.equal(primeiroNome('Ana Silva'), 'Ana');
assert.equal(primeiroNome('http://x.pt'), '');
assert.equal(primeiroNome('<b>'), '');
assert.equal(primeiroNome('Maria-João'), 'Maria-João');
assert.equal(primeiroNome('A'.repeat(40)), '');
const conf = textoConfirmacao(ped({ mensagem: 'SEGREDO', nomeNegocio: 'ReservadoLda', meio: 'email' }));
assert.ok(!/[—–]/.test(conf) && !conf.includes('SEGREDO') && !conf.includes('ReservadoLda'));
assert.ok(conf.startsWith('Olá, Ana.') && conf.includes('Vicente, fundador'));
console.log('✓ confirmação: texto');

// Link.
assert.deepEqual(lerLink('?negocio=restauracao&area=presenca&origem=parceiro'), { negocio: 'restauracao', area: 'presenca', origem: 'parceiro' });
for (const q of ['?negocio=XYZ', '?negocio=Restauracao', '?negocio=', '?negocio=toString', '?negocio=__proto__', '?area=nao-existe', '?origem=Google', '?negocio=<script>', '?negocio=restauracao%22]'])
  assert.deepEqual(lerLink(q), {}, q);
assert.deepEqual(lerLink('?negocio=comercio&negocio=outro'), { negocio: 'comercio' });
assert.deepEqual(lerLink('?area=nao-sei'), { area: 'nao-sei' });
assert.deepEqual(lerLink('?origem=folheto'), { campanha: 'folheto' });
assert.deepEqual(lerLink('?campanha=folheto'), { campanha: 'folheto' });
assert.deepEqual(lerLink('?origem=google'), { origem: 'google' });
assert.deepEqual(lerLink('?campanha=<script>'), {});
assert.deepEqual(lerLink('?origem=Folheto%20A6'), {});
console.log('✓ lerLink');


// Anti-spam e envio: captura o corpo de cada chamada à Resend.
const chamadas: any[] = [];
let falhaNa: number | null = null;
globalThis.fetch = (async (_u: string, init: any) => {
  chamadas.push(JSON.parse(init.body));
  return new Response('{}', { status: falhaNa === chamadas.length ? 500 : 200 });
}) as typeof fetch;
const pedir = (m: Record<string, unknown>) => (tratar as any)({ env: { RESEND_API_KEY: 'x' }, request: new Request('https://pongu.pt/api/contacto', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...base, ...m }) }) }).then((r: Response) => r.json());
assert.deepEqual(await pedir({ website: 'spam' }), { ok: true }); assert.equal(chamadas.length, 0);
assert.deepEqual(await pedir({ t: 100 }), { ok: true }); assert.equal(chamadas.length, 0);
assert.deepEqual(await pedir({}), { ok: true, confirmacao: true }); assert.equal(chamadas.length, 2);
const [interna, confirm] = chamadas;
assert.deepEqual(interna.to, ['ola@pongu.pt']);
assert.deepEqual(confirm.to, ['ana@exemplo.pt']);
assert.equal(confirm.reply_to, 'ola@pongu.pt');
assert.equal(confirm.subject, 'Recebemos o seu pedido');
assert.equal(confirm.headers['Auto-Submitted'], 'auto-generated');
assert.equal(confirm.html, undefined);
console.log('✓ anti-spam e confirmação enviada');

// Limite por destinatário: o mesmo email, de seguida, só recebe uma confirmação.
await pedir({}); assert.equal(chamadas.length, 3);
// Telefone e @pongu.pt não recebem confirmação.
await pedir({ meio: 'telefone', contacto: '912 345 678' }); assert.equal(chamadas.length, 4);
await pedir({ contacto: 'x@pongu.pt' }); assert.equal(chamadas.length, 5);
// Falha da confirmação não falha o pedido.
falhaNa = chamadas.length + 2;
assert.deepEqual(await pedir({ contacto: 'rui@exemplo.pt' }), { ok: true, confirmacao: false });
// Falha do envio interno: sem confirmação.
const antes = chamadas.length;
falhaNa = antes + 1;
assert.deepEqual(await pedir({ contacto: 'eva@exemplo.pt' }), { ok: false, erro: 'envio' });
assert.equal(chamadas.length, antes + 1);
falhaNa = null;
// Sem zona: 422 e nada enviado.
const n0 = chamadas.length;
const r422 = await (tratar as any)({ env: { RESEND_API_KEY: 'x' }, request: new Request('https://pongu.pt/api/contacto', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...base, zona: undefined }) }) });
assert.equal(r422.status, 422);
assert.deepEqual(await r422.json(), { ok: false, erro: 'validacao', campo: 'zona' });
assert.equal(chamadas.length, n0);
console.log('✓ confirmação: limites e falhas');

// Sem JavaScript: FormData com campos email/telefone separados; a função escolhe pelo meio e redireciona.
const form = (m: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries({ nome: 'Ana', negocio: 'restauracao', areas: 'presenca', zona: 'amarante', prazo: 'ja', nomeNegocio: 'Tasca do Zé', origem: 'google', meio: 'telefone', email: '', telefone: '912 345 678', mensagem: '', website: '', t: '', ...m })) fd.append(k, v);
  return fd;
};
const enviarForm = (m: Record<string, string>) => onRequest({ env: { RESEND_API_KEY: 'x' }, request: new Request('https://pongu.pt/api/contacto', { method: 'POST', body: form(m) }) } as any);
const n1 = chamadas.length;
const r303 = await enviarForm({});
assert.equal(r303.status, 303);
assert.equal(r303.headers.get('location'), '/contacto/#enviado');
assert.equal(chamadas.length, n1 + 1);
for (const s of ['Onde fica:', 'Para quando:', 'Nome do negócio: Tasca do Zé', 'Como nos conheceu: Google']) assert.ok(chamadas[n1].text.includes(s), s);
const rSem = await enviarForm({ zona: '' });
assert.equal(rSem.headers.get('location'), '/contacto/#erro');
assert.equal(chamadas.length, n1 + 1);
console.log('✓ sem JavaScript');

// Leads: D1 falsa e ntfy. Dados fictícios.
const linhasD1: any[][] = [];
const LEADS = { prepare: (sql: string) => ({ bind: (...v: any[]) => ({ run: async () => { assert.ok(sql.startsWith('INSERT')); linhasD1.push(v); } }) }) };
const ntfy: { url: string; init: any }[] = [];
globalThis.fetch = (async (u: string, init: any) => {
  if (String(u).startsWith('https://ntfy.sh/')) ntfy.push({ url: String(u), init });
  return new Response('{}', { status: 200 });
}) as typeof fetch;
const pedirL = (m: Record<string, unknown>, env: Record<string, unknown> = {}) => (tratar as any)({ env: { RESEND_API_KEY: 'x', LEADS, NTFY_TOPIC: 'topico-teste', ...env }, request: new Request('https://pongu.pt/api/contacto', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...base, contacto: 'lead@exemplo.pt', ...m }) }) }).then((r: Response) => r.json());
assert.deepEqual(await pedirL({}), { ok: true, confirmacao: true });
assert.equal(linhasD1.length, 1);
assert.equal(linhasD1[0][7], 'Quente'); assert.equal(linhasD1[0][12], 'novo');
assert.equal(ntfy.length, 1);
assert.equal(ntfy[0].url, 'https://ntfy.sh/topico-teste');
assert.equal(ntfy[0].init.headers.Title, 'Lead quente'); assert.equal(ntfy[0].init.headers.Priority, 'high');
assert.ok(!ntfy[0].init.body.includes('lead@exemplo.pt') && !ntfy[0].init.body.includes('Ana'), ntfy[0].init.body);
assert.deepEqual(await pedirL({ prazo: 'a-explorar', contacto: 'lead2@exemplo.pt' }), { ok: true, confirmacao: true });
assert.equal(linhasD1.length, 2); assert.equal(linhasD1[1][7], 'Morno'); assert.equal(ntfy.length, 1);
// O formulário de três perguntas não manda prazo nem tipo: a D1 recusa undefined e o lead ficava fora do CRM.
{
  const n = linhasD1.length;
  assert.equal((await pedirL({ prazo: undefined, negocio: '', contacto: 'curto@exemplo.pt' })).ok, true);
  assert.equal(linhasD1.length, n + 1);
  assert.ok(!linhasD1[n].includes(undefined), 'coluna undefined na D1');
  assert.ok(!ntfy.at(-1)!.init.body.includes('undefined'));
  linhasD1.pop(); ntfy.pop();
}
// Falha da D1 não falha o pedido; sem LEADS não grava.
const rotoD1 = { prepare: () => { throw new Error('d1 em baixo'); } };
assert.deepEqual(await pedirL({ contacto: 'lead3@exemplo.pt' }, { LEADS: rotoD1 }), { ok: true, confirmacao: true });
assert.ok(ntfy.at(-1)!.init.headers.Title.startsWith('Lead apenas no email')); // a base falhou: sem aviso, o pedido faltava no CRM sem ninguém saber
{ const n = ntfy.length;
  assert.deepEqual(await pedirL({ prazo: 'a-explorar', contacto: 'lead4@exemplo.pt' }, { LEADS: undefined }), { ok: true, confirmacao: true });
  assert.equal(ntfy.length, n); } // sem base ligada não há CRM: não avisa
assert.equal(linhasD1.length, 2);
// O alerta nunca leva o nome do negócio.
await pedirL({ nomeNegocio: 'ReservadoLda', contacto: 'lead5@exemplo.pt' });
assert.ok(!ntfy.at(-1)!.init.body.includes('ReservadoLda'));
// Campanha gravada; sem a migração 0004 o lead grava-se na mesma, e só uma vez.
await pedirL({ campanha: 'folheto', contacto: 'lead6@exemplo.pt' });
assert.equal(linhasD1.at(-1)!.at(-1), 'folheto');
const antigas: any[][] = [];
const semCampanha = { prepare: (sql: string) => ({ bind: (...v: any[]) => ({ run: async () => { if (sql.includes('campanha')) throw new Error('table leads has no column named campanha'); antigas.push(v); } }) }) };
assert.equal((await pedirL({ campanha: 'folheto', contacto: 'lead7@exemplo.pt' }, { LEADS: semCampanha })).ok, true);
assert.equal(antigas.length, 1);
// Dia cheio: o aviso interno segue, a confirmação não.
const cheia = { prepare: (sql: string) => ({ bind: () => ({ run: async () => {}, first: async () => ({ n: 31 }) }) }) };
assert.deepEqual(await pedirL({ contacto: 'lead8@exemplo.pt' }, { LEADS: cheia }), { ok: true, confirmacao: false });
// Resend em baixo: com o lead gravado a pessoa vê sucesso e o Vicente é avisado; sem base, vê o erro.
const fetchOk = globalThis.fetch;
globalThis.fetch = (async (u: string, init: any) => (String(u).includes('resend') ? new Response('', { status: 429 }) : fetchOk(u, init))) as typeof fetch;
const nAvisos = ntfy.length;
assert.deepEqual(await pedirL({ prazo: 'a-explorar', contacto: 'lead9@exemplo.pt' }), { ok: true, confirmacao: false });
assert.equal(ntfy.length, nAvisos + 1); assert.ok(ntfy.at(-1)!.init.headers.Title.startsWith('Email falhou'));
assert.deepEqual(await pedirL({ contacto: 'lead10@exemplo.pt' }, { LEADS: rotoD1 }), { ok: false, erro: 'envio' });
globalThis.fetch = fetchOk;
// WebMCP: os campos obrigatórios da ferramenta chegam para um pedido válido.
let ferramenta: any;
Object.defineProperty(globalThis, 'navigator', { value: { modelContext: { registerTool: (t: any) => { ferramenta = t; } } }, configurable: true });
await import('../src/scripts/webmcp.ts');
assert.ok(!('campo' in validar(Object.fromEntries(ferramenta.inputSchema.required.map((k: string) => [k, (base as any)[k]])) as any)));
console.log('✓ leads D1 e ntfy');

// /api/crm: sem JWT (ou sem configuração) → 403 em todas as rotas e métodos.
const env403 = { LEADS, ACCESS_TEAM: 'equipa', ACCESS_AUD: 'aud' };
const rotas: [string, string, string][] = [
  ['leads', 'onRequestGet', 'GET'], ['leads', 'onRequestPost', 'POST'], ['leads/[id]', 'onRequestPatch', 'PATCH'],
  ['leads/[id]/notas', 'onRequestGet', 'GET'], ['leads/[id]/notas', 'onRequestPost', 'POST'], ['leads/[id]/historico', 'onRequestGet', 'GET'], ['funil', 'onRequestGet', 'GET'],
];
const modulos: Record<string, any> = {};
for (const [r, fn, metodo] of rotas) {
  modulos[r] ??= await import(`../functions/api/crm/${r}.ts`);
  const req = (h: Record<string, string> = {}) => new Request('https://pongu.pt/api/crm/x', { method: metodo, headers: h });
  assert.equal((await modulos[r][fn]({ env: env403, params: { id: '1' }, request: req() })).status, 403, `${r} ${metodo}`);
  assert.equal((await modulos[r][fn]({ env: { LEADS }, params: { id: '1' }, request: req({ 'cf-access-jwt-assertion': 'a.b.c' }) })).status, 403);
}
// A CSP bloqueia style="" no HTML: nos componentes do CRM só classes.
for (const f of readdirSync('src/components/crm')) assert.ok(!/\sstyle="/.test(readFileSync(`src/components/crm/${f}`, 'utf8')), f);
console.log('✓ crm: 403 sem JWT');

// Com JWT válido (chave RSA de teste, certs simulados): PATCH grava o histórico; Origin errada → 403.
const par = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const jwk = { ...(await crypto.subtle.exportKey('jwk', par.publicKey)), kid: 'k1' };
const b64 = (b: ArrayBuffer | Uint8Array) => Buffer.from(b as Uint8Array).toString('base64url');
const enc = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url');
const corpoJwt = `${enc({ alg: 'RS256', kid: 'k1' })}.${enc({ aud: ['aud'], exp: Math.floor(Date.now() / 1000) + 600, iss: 'https://equipa.cloudflareaccess.com' })}`;
const jwt = `${corpoJwt}.${b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', par.privateKey, new TextEncoder().encode(corpoJwt)))}`;
const fetchAnterior = globalThis.fetch;
globalThis.fetch = (async (u: string) => String(u).includes('/cdn-cgi/access/certs') ? Response.json({ keys: [jwk] }) : fetchAnterior(u)) as typeof fetch;
const lotes: { sql: string; v: any[] }[][] = [];
const D1 = { prepare: (sql: string) => ({ bind: (...v: any[]) => ({ sql, v, first: async () => (v[0] === 1 ? { estado: 'novo', prioridade: 'Quente' } : null), run: async () => { semBatch.push({ sql, v }); } }) }), batch: async (l: any[]) => { if (semColuna && l.some((x) => x.sql.includes('passo'))) throw new Error('no such column: passo'); lotes.push(l); } };
const semBatch: { sql: string; v: any[] }[] = []; let semColuna = false;
const patch = (id: string, estado: string | undefined, origin = 'https://pongu.pt', extra: Record<string, unknown> = {}) => modulos['leads/[id]'].onRequestPatch({
  env: { ...env403, LEADS: D1 }, params: { id },
  request: new Request(`https://pongu.pt/api/crm/leads/${id}`, { method: 'PATCH', headers: { 'cf-access-jwt-assertion': jwt, origin, 'content-type': 'application/json' }, body: JSON.stringify({ estado, ...extra }) }) });
const ok = await patch('1', 'conversa');
assert.equal(ok.status, 200); assert.equal(ok.headers.get('cache-control'), 'no-store');
assert.equal(lotes.length, 1);
assert.ok(lotes[0][0].sql.startsWith('UPDATE leads') && lotes[0][0].v[0] === 'conversa');
assert.ok(lotes[0][1].sql.startsWith('INSERT INTO historico'));
assert.deepEqual([lotes[0][1].v[0], lotes[0][1].v[2], lotes[0][1].v[3]], [1, 'novo', 'conversa']);
assert.equal((await patch('1', 'novo', 'https://outro.pt')).status, 403);
assert.equal((await patch('1', 'novo', 'http://pongu.pt')).status, 403);
assert.equal((await patch('1', 'inexistente')).status, 400);
assert.equal((await patch('2', 'cliente')).status, 404);
assert.equal(lotes.length, 1);
// Passo: mudar o estado grava o sugerido (Quente passa a "Marcar conversa" amanhã); com passo no pedido, vale o do pedido.
assert.deepEqual(lotes[0][0].v.slice(2, 4), [passoSugerido('conversa', 'Quente').passo, passoSugerido('conversa', 'Quente').passo_em]);
assert.equal(lotes[0][0].v[2], 'Marcar conversa');
assert.deepEqual(await (await patch('1', 'proposta', undefined, { passo: '  Ligar  ', passo_em: '2027-01-15' })).json(), { ok: true, estado: 'proposta', passo: 'Ligar', passo_em: '2027-01-15' });
assert.deepEqual(lotes[1][0].v.slice(2, 4), ['Ligar', '2027-01-15']);
// Só passo: sem histórico nem batch, não mexe em `atualizado`.
const so = await patch('1', undefined, undefined, { passo: 'Ligar', passo_em: null });
assert.equal(so.status, 200); assert.equal(lotes.length, 2);
assert.ok(semBatch[0].sql === 'UPDATE leads SET passo = ?, passo_em = ? WHERE id = ?' && semBatch[0].v[0] === 'Ligar' && semBatch[0].v[1] === null);
// Validação.
for (const extra of [{ passo: 'x'.repeat(201), passo_em: null }, { passo: 'a', passo_em: '2026-02-30' }, { passo: 'a', passo_em: '15/01/2027' }, { passo: 5, passo_em: null }, { passo: 'a' }])
  assert.equal((await patch('1', undefined, undefined, extra)).status, 400, JSON.stringify(extra));
assert.equal((await patch('1', undefined)).status, 400);
assert.equal((await patch('2', undefined, undefined, { passo: 'a', passo_em: null })).status, 404);
assert.equal((await patch('1', 'x'.repeat(3), undefined, { passo: 'a', passo_em: null })).status, 400);
// Sem a migração 0003 (coluna em falta) o estado muda na mesma, sem passo.
semColuna = true;
assert.equal((await patch('1', 'cliente')).status, 200);
assert.ok(!lotes[2][0].sql.includes('passo') && lotes[2][1].sql.startsWith('INSERT INTO historico'));
assert.equal(lotes.length, 3);
{
  const db = new DatabaseSync(':memory:');
  for (const m of readdirSync('ops/d1').filter((m) => /^000[1-3]_/.test(m)).sort())
    db.exec(readFileSync(`ops/d1/${m}`, 'utf8'));
  const LEADS = { prepare: (sql: string) => ({ bind: (...v: string[]) => ({ run: async () => ({
    meta: { last_row_id: Number(db.prepare(sql).run(...v).lastInsertRowid) },
  }) }) }) };
  const post = (body: unknown, origin = 'https://pongu.pt') => modulos.leads.onRequestPost({
    env: { ...env403, LEADS },
    request: new Request('https://pongu.pt/api/crm/leads', { method: 'POST', headers: { 'cf-access-jwt-assertion': jwt, origin, 'content-type': 'application/json' }, body: JSON.stringify(body) }),
  });
  const dados = { negocio: '  Tasca Teste  ', tipo: 'restauracao', zona: 'amarante', prioridade: 'Morno' };
  assert.equal((await post(dados, 'https://outro.pt')).status, 403);
  for (const corpo of [null, 1, [], {}, ...[
    { negocio: 1 }, { negocio: ' ' }, { negocio: 'x'.repeat(81) }, { tipo: [] }, { tipo: 'Restauração' },
    { zona: null }, { zona: 'Amarante' }, { prioridade: 'Fora' }, { prioridade: 1 },
    { nome: null }, { nome: 'x'.repeat(81) }, { contacto: 1 }, { contacto: 'x'.repeat(161) },
    { contacto: 'a@b' }, { contacto: '12345678' }, { contacto: '1234567890123456' }, { contacto: '123+456789' },
  ].map((extra) => ({ ...dados, ...extra }))]) {
    const r = await post(corpo);
    assert.equal(r.status, 400, JSON.stringify(corpo));
    assert.ok((await r.json()).erro);
  }
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM leads').get()?.n, 0);
  for (const [extra, meio, contacto, nome] of [
    [{}, '', '', ''],
    [{ contacto: ' +351 912 345 678 ', nome: ' Ana ', prioridade: 'Quente' }, 'Telefone', '+351 912 345 678', 'Ana'],
    [{ contacto: ' ana@exemplo.pt ' }, 'Email', 'ana@exemplo.pt', ''],
  ] as const) {
    const pedido = { ...dados, ...extra };
    const r = await post(pedido);
    assert.equal(r.status, 201);
    const l = await r.json();
    assert.deepEqual(l, { id: l.id, criado: l.criado, negocio: 'Tasca Teste', tipo: 'Restauração', areas: '', zona: 'Amarante',
      prazo: '', origem: 'Visita', prioridade: pedido.prioridade, nome, meio, contacto, mensagem: '', estado: 'conversa',
      atualizado: l.criado, passo: '', passo_em: null });
    assert.deepEqual({ ...db.prepare('SELECT * FROM leads WHERE id = ?').get(l.id) }, l);
  }
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM historico').get()?.n, 0);
  const f = funil(db.prepare(SQL_FUNIL).all() as unknown as LinhaFunil[]);
  assert.deepEqual(f.origens, [{ origem: 'Visita', entraram: 3, responderam: 3, proposta: 0, clientes: 0 }]);
  assert.deepEqual([f.resposta, f.comResposta], [null, 0]);
  // Uma visita perdida continua a contar como respondida.
  db.exec("UPDATE leads SET estado = 'perdido' WHERE id = 1; INSERT INTO historico (lead_id, criado, de, para) VALUES (1, '2026-06-01T10:00:00Z', 'conversa', 'perdido')");
  assert.equal(funil(db.prepare(SQL_FUNIL).all() as unknown as LinhaFunil[]).total.responderam, 3);
}
{ // O formulário de três perguntas, tal como o site o envia, numa base verdadeira: entra uma vez, sem tipo nem prazo, com e sem a migração 0004.
  for (const migracoes of [/^000[1-4]_/, /^000[1-3]_/]) {
    const db = new DatabaseSync(':memory:');
    for (const m of readdirSync('ops/d1').filter((m) => migracoes.test(m)).sort()) db.exec(readFileSync(`ops/d1/${m}`, 'utf8'));
    const LEADS = { prepare: (sql: string) => ({ bind: (...v: string[]) => ({ run: async () => db.prepare(sql).run(...v), first: async () => db.prepare(sql).get(...v), all: async () => ({ results: db.prepare(sql).all(...v) }) }) }) };
    const comCampanha = migracoes.test('0004_');
    const r = await pedirL({ negocio: '', prazo: undefined, nomeNegocio: 'Tasca Teste', campanha: 'folheto', contacto: `real${comCampanha}@exemplo.pt` }, { LEADS });
    assert.equal(r.ok, true);
    const lidos = await (await modulos.leads.onRequestGet({ env: { ...env403, LEADS }, request: new Request('https://pongu.pt/api/crm/leads', { headers: { 'cf-access-jwt-assertion': jwt } }) })).json();
    assert.equal(lidos.length, 1);
    assert.deepEqual([lidos[0].negocio, lidos[0].tipo, lidos[0].prazo, lidos[0].zona, lidos[0].estado, lidos[0].campanha], ['Tasca Teste', '', '', 'Amarante', 'novo', comCampanha ? 'folheto' : undefined]);
    assert.ok(!/undefined|null/.test(JSON.stringify(rascunho({ ...lidos[0], passo: '' }))));
  }
  // A ficha não mostra campos vazios.
  assert.match(readFileSync('src/components/crm/Ficha.svelte', 'utf8'), /\['Tipo', lead\.tipo \|\| /);
}
globalThis.fetch = fetchAnterior;
console.log('✓ crm: PATCH grava histórico');

// Passos: regras e datas no fuso de Lisboa (a mudança de hora não conta, só o calendário).
assert.equal(hojeLisboa(new Date('2026-07-01T23:30:00Z')), '2026-07-02'); // verão: já é dia 2 em Lisboa
assert.equal(hojeLisboa(new Date('2026-12-01T23:30:00Z')), '2026-12-01');
assert.equal(somarDias('2026-03-28', 1), '2026-03-29'); assert.equal(somarDias('2026-03-28', 2), '2026-03-30'); // hora de verão a 29 mar
assert.equal(somarDias('2026-10-24', 1), '2026-10-25'); assert.equal(somarDias('2026-10-25', 1), '2026-10-26'); // hora de inverno a 25 out
assert.equal(somarDias('2026-12-30', 5), '2027-01-04'); assert.equal(somarDias('2028-02-28', 1), '2028-02-29');
assert.deepEqual(passoSugerido('novo', 'Quente', new Date('2026-10-24T23:30:00Z')), { passo: 'Responder', passo_em: '2026-10-25' });
assert.deepEqual(passoSugerido('novo', 'Morno', new Date('2026-10-24T23:30:00Z')), { passo: 'Responder', passo_em: '2026-10-26' });
assert.deepEqual(passoSugerido('conversa', 'Quente', new Date('2026-03-28T12:00:00Z')), { passo: 'Marcar conversa', passo_em: '2026-03-29' });
assert.deepEqual(passoSugerido('proposta', 'Morno', new Date('2026-03-27T12:00:00Z')), { passo: 'Saber da proposta', passo_em: '2026-04-01' });
assert.deepEqual(passoSugerido('cliente', 'Quente', new Date('2026-03-01T12:00:00Z')), { passo: 'Entregar o trabalho', passo_em: '2026-03-15' });
// Cliente: entrega, avaliação, autorização e depois a revisão, que se repete todos os meses.
{
  const d = new Date('2026-03-01T12:00:00Z'), vistos: string[] = [];
  let p = passoSugerido('cliente', 'Quente', d).passo;
  for (let i = 0; i < 4; i++) { const s = passoSeguinte(p, d); vistos.push(`${s.passo} ${s.passo_em}`); p = s.passo; }
  assert.deepEqual(vistos, ['Pedir avaliação no Google 2026-03-04', 'Pedir autorização para o antes/depois 2026-03-04', 'Rever Google, horário e menu 2026-03-31', 'Rever Google, horário e menu 2026-03-31']);
  assert.equal(passoSeguinte('Escrito à mão', d).passo, 'Rever Google, horário e menu');
}
assert.deepEqual(passoSugerido('conversa', 'Fora', new Date('2026-03-20T12:00:00Z')), { passo: 'Fechar se não respondeu', passo_em: '2026-04-03' });
assert.deepEqual(passoSugerido('perdido', 'Fora'), { passo: '', passo_em: null });
assert.ok(dataValida('2028-02-29') && !dataValida('2027-02-29') && !dataValida('2026-13-01') && !dataValida(20260101));
assert.equal(erroPasso('x'.repeat(200), null), null); assert.ok(erroPasso('x'.repeat(201), null));
// Lead gravado na entrada mesmo sem as colunas novas: o INSERT não toca em `passo`.
assert.ok(!linhasD1.some((l) => l.includes('passo')));
assert.equal(haDias('2026-12-11T23:00:00Z', Date.parse('2026-12-12T08:00:00Z')), 'ontem'); // dias de calendário, não blocos de 24 h

// Hoje: atrasados, hoje, próximos 7 dias; filtro devolve tantas linhas como o número do cartão.
const agora = Date.parse('2026-06-10T10:00:00Z');
const mk = (id: number, estado: string, prioridade: string, passo_em: string | null, extra: Record<string, unknown> = {}) =>
  ({ id, criado: '2026-06-09T10:00:00Z', atualizado: '2026-06-09T10:00:00Z', negocio: `N${id}`, areas: 'Presença online e website', zona: 'Amarante', nome: 'Ana Exemplo', meio: 'Email', contacto: `a${id}@exemplo.pt`,
    estado, prioridade, passo: passo_em ? 'Responder' : '', passo_em, ...extra }) as unknown as Lead;
const ls = [mk(1, 'novo', 'Morno', '2026-06-10'), mk(2, 'novo', 'Quente', '2026-06-10'), mk(3, 'novo', 'Quente', '2026-06-08'), mk(4, 'proposta', 'Morno', '2026-06-17'),
  mk(5, 'cliente', 'Quente', '2026-07-09'), mk(6, 'perdido', 'Fora', null), mk(7, 'novo', 'Morno', '2026-06-18')];
const h = resumoHoje(ls, agora);
assert.deepEqual(h.grupos.map((g) => [g.titulo, g.itens.map((l) => l.id)]), [['Atrasados', [3]], ['Hoje', [2, 1]], ['Próximos 7 dias', [4]]]);
const q = resumoHoje(ls, agora, 'quentes');
{ // Um "Fora" mais atrasado não passa à frente de um quente: vai para a fila própria.
  const at = (id: number, prioridade: Lead['prioridade'], passo_em: string) => ({ ...ls[0], id, prioridade, passo_em, contacto: `a${id}@exemplo.pt` });
  const g = resumoHoje([at(901, 'Fora', '2020-01-01'), at(902, 'Quente', '2020-01-05')], agora).grupos;
  assert.deepEqual(g.map((x) => [x.titulo, x.itens.map((l) => l.id)]), [['Atrasados', [902]], ['Fora: responder e fechar', [901]]]);
}
assert.equal(q.contagens.quentes, 2); assert.equal(q.total, 2); assert.deepEqual(q.grupos.flatMap((g) => g.itens.map((l) => l.id)), [3, 2]);
{ // Só 3 novos por responder; o resto espera. Conversas e passos escritos à mão não contam para o limite.
  const muitos = [11, 12, 13, 14, 15].map((i) => mk(i, 'novo', i === 15 ? 'Quente' : 'Morno', '2026-06-10'));
  const r = resumoHoje([...muitos, mk(16, 'conversa', 'Fora', '2026-06-10'), mk(17, 'novo', 'Fora', '2026-06-10', { passo: 'Visita às 15h' })], agora);
  assert.deepEqual(r.grupos.map((g) => [g.titulo, g.itens.map((l) => l.id)]), [['Hoje', [15, 11, 12, 16, 17]], ['Quando houver tempo', [13, 14]]]);
  assert.equal(resumoHoje(muitos, agora, 'novos').grupos[0].itens.length, 5);
}
{ // Repetidos: juntam-se sem desaparecer; um pedido posterior ao lead já tratado continua à vista.
  assert.equal(chaveContacto('+351 912 000 001'), chaveContacto('912000001')); assert.equal(chaveContacto(' Ana@Exemplo.pt '), 'ana@exemplo.pt');
  const c = { contacto: '912 000 001' };
  const a = mk(21, 'novo', 'Morno', '2026-06-10', c), b = mk(22, 'novo', 'Quente', '2026-06-20', { contacto: '+351912000001' });
  let j = juntarRepetidos([a, b]);
  assert.deepEqual([[...j.escondidos], [...j.repetidos]], [[21], [[22, 1]]]);
  const tratado = mk(23, 'conversa', 'Morno', '2026-06-11', { ...c, atualizado: '2026-06-09T12:00:00Z' });
  j = juntarRepetidos([a, b, tratado]);
  assert.deepEqual([[...j.escondidos].sort(), [...j.repetidos]], [[21, 22], [[23, 2]]]);
  j = juntarRepetidos([tratado, { ...a, criado: '2026-06-10T09:00:00Z' }]);
  assert.equal(j.escondidos.size, 0);
  // Um perdido não aparece no Hoje: se escondesse o outro pedido, ninguém lhe respondia.
  j = juntarRepetidos([a, { ...tratado, estado: 'perdido' }]);
  assert.equal(j.escondidos.size, 0);
  assert.equal(juntarRepetidos([mk(24, 'novo', 'Morno', null, { contacto: '' }), mk(25, 'novo', 'Morno', null, { contacto: '' })]).escondidos.size, 0);
}
assert.equal(resumoHoje(ls, agora, 'novos').total, resumoHoje(ls, agora).contagens.novos);

{ // Resumo diário: contagens iguais ao Hoje, sem dados de pessoas; falha da D1 avisa, dia vazio cala-se.
  const { default: resumo, linha } = await import('../ops/resumo/index.ts');
  const dia = [...[31, 32, 33, 34].map((i) => mk(i, 'novo', 'Morno', '2026-06-10')), mk(35, 'proposta', 'Morno', '2026-06-08'), mk(36, 'novo', 'Fora', '2026-06-10')];
  assert.equal(linha(dia, agora), '3 por responder, 1 passo com leads em curso, 2 quando houver tempo (1 em atraso).');
  assert.equal(linha([mk(37, 'cliente', 'Morno', '2026-07-30')], agora), null);
  const { inbox } = await import('./inbox.ts');
  assert.equal(inbox(JSON.stringify([{ success: true, results: dia }]), agora), linha(dia, agora));
  assert.equal(inbox('[{"success":true,"results":[]}]', agora), 'Nada para hoje.');
  assert.throws(() => inbox('[{"success":false}]'));
  const real = globalThis.fetch, enviados: string[] = [];
  globalThis.fetch = (async (_u: unknown, o: RequestInit) => { enviados.push(JSON.stringify(o)); return new Response(null, { status: enviados.length === 3 ? 500 : 200 }); }) as typeof fetch;
  const bd = (all: () => Promise<unknown>) => ({ LEADS: { prepare: () => ({ all }) }, NTFY_TOPIC: 'topico-teste' }) as any;
  try {
    await resumo.scheduled(null, bd(async () => ({ results: dia })));
    assert.ok(enviados.length === 1 && !/N3\d|exemplo|Amarante|Ana/.test(enviados[0]), enviados[0]);
    await resumo.scheduled(null, bd(async () => ({ results: [] }))); assert.equal(enviados.length, 1);
    await resumo.scheduled(null, bd(async () => { throw new Error('d1 em baixo'); })); assert.match(enviados[1], /Não consegui ler/);
    await assert.rejects(resumo.scheduled(null, bd(async () => ({ results: dia }))), /ntfy 500/);
  } finally { globalThis.fetch = real; }
}

{ // Retenção: 2 anos após o último contacto (entrada, estado ou nota). Clientes ficam de fora.
  const velho = { criado: '2024-01-01T10:00:00.000Z', atualizado: '2024-06-10T10:00:00.000Z' };
  const p = (m: Record<string, unknown>, estado = 'perdido') => foraDoPrazo(mk(41, estado, 'Morno', null, { ...velho, ...m }), agora);
  assert.deepEqual([p({}), p({ atualizado: '2024-06-10T10:00:01.000Z' }), p({ ultima_nota: '2025-01-01T10:00:00.000Z' }), p({}, 'cliente'), p({}, 'novo')], [true, false, false, false, true]);
  const { SQL_LEADS } = await import('../functions/api/crm/leads.ts');
  const db = new DatabaseSync(':memory:');
  for (const m of readdirSync('ops/d1').sort()) db.exec(readFileSync(`ops/d1/${m}`, 'utf8'));
  const ins = db.prepare("INSERT INTO leads (criado, negocio, tipo, areas, zona, prazo, prioridade, nome, meio, contacto, estado, atualizado) VALUES (?, 'X', '', '', '', '', 'Morno', 'X', 'Email', 'x@exemplo.pt', 'perdido', ?)");
  ins.run(velho.criado, velho.atualizado); ins.run(velho.criado, '2025-01-01T10:00:00.000Z');
  for (let i = 0; i < 500; i++) ins.run('2026-01-01T10:00:00.000Z', '2026-01-01T10:00:00.000Z');
  db.exec("INSERT INTO notas (lead_id, criado, texto) VALUES (1, '2024-05-01T10:00:00.000Z', 'a'), (1, '2024-06-01T10:00:00.000Z', 'b')");
  const r = db.prepare(SQL_LEADS).all(limiteRetencao(agora)) as any[];
  assert.equal(r.length, 501); // o fora do prazo vem sempre, mesmo além dos 500 perdidos
  assert.equal(r.find((l) => l.id === 1).ultima_nota, '2024-06-01T10:00:00.000Z'); assert.ok(!r.some((l) => l.id === 2));
}

// Rascunhos: sem preço, sem travessão, com assinatura, com espaço por preencher e pergunta final antes da assinatura.
const lead = (m: Record<string, unknown>) => ({ estado: 'novo', prioridade: 'Quente', nome: 'Ana Exemplo', negocio: 'Tasca Teste', areas: 'Presença online e website · Ainda não sei. Preciso de ajuda a identificar.', zona: 'Amarante', passo: '', ...m });
for (const m of [{}, { prioridade: 'Fora', zona: 'Outro' }, { estado: 'proposta' }, { estado: 'cliente', passo: AVALIACAO }, { estado: 'cliente', passo: AUTORIZACAO }, { nome: '<b>' }, { areas: '' }]) {
  const d = rascunho(lead(m))!;
  assert.ok(d.corpo.endsWith('\nVicente, fundador'), JSON.stringify(m));
  assert.ok(!/[–—]|€|\d+ ?euros|\bpreço|desconto|urgente|últimas vagas/i.test(d.corpo + d.assunto), d.corpo);
  assert.match(d.corpo.split('\n').filter(Boolean).at(-2)!, /\?$/);
  assert.ok(!d.corpo.includes('Ainda não sei'));
}
const dn = rascunho(lead({}))!;
assert.ok(dn.lacuna && dn.corpo.includes(LACUNA) && dn.corpo.startsWith('Olá Ana,') && dn.corpo.includes('Tasca Teste') && dn.corpo.includes('presença online e website'));
assert.match(dn.corpo, /primeira conversa é gratuita/); assert.match(dn.corpo, /orçamento por escrito/);
assert.ok(!rascunho(lead({ estado: 'proposta' }))!.lacuna && rascunho(lead({ nome: '<b>' }))!.corpo.startsWith('Olá,'));
assert.match(rascunho(lead({ estado: 'cliente', passo: AVALIACAO }))!.corpo, /avaliação no Google/);
assert.match(rascunho(lead({ estado: 'cliente', passo: AUTORIZACAO }))!.corpo, /autorização/);
assert.equal(rascunho(lead({ estado: 'cliente', passo: 'Entregar o trabalho' })), null); // não pedir avaliação antes de entregar
assert.match(rascunho(lead({ prioridade: 'Fora', zona: 'Outro' }))!.corpo, /fica fora/);
assert.equal(rascunho(lead({ estado: 'conversa' })), null); assert.equal(rascunho(lead({ estado: 'perdido' })), null);
console.log('✓ passos, Hoje e rascunhos');

// Números do funil, com o SQL verdadeiro.
{
  const db = new DatabaseSync(':memory:');
  for (const m of readdirSync('ops/d1').sort()) db.exec(readFileSync(`ops/d1/${m}`, 'utf8'));
  const l = (id: number, origem: string, estado: string, hist: [string, string, string][]) => {
    db.prepare("INSERT INTO leads (id, criado, negocio, tipo, areas, zona, prazo, origem, prioridade, nome, meio, contacto, estado, atualizado) VALUES (?, '2026-06-01T10:00:00Z', 'X', '', '', '', '', ?, 'Morno', 'X', 'Email', 'x@exemplo.pt', ?, '')").run(id, origem, estado);
    for (const [em, de, para] of hist) db.prepare('INSERT INTO historico (lead_id, criado, de, para) VALUES (?, ?, ?, ?)').run(id, em, de, para);
  };
  l(1, 'Folheto', 'novo', []);
  l(2, 'Folheto', 'cliente', [['2026-06-01T12:00:00Z', 'novo', 'cliente']]); // saltou etapas
  l(3, '', 'perdido', [['2026-06-01T14:00:00Z', 'novo', 'conversa'], ['2026-06-03T10:00:00Z', 'conversa', 'proposta'], ['2026-06-09T10:00:00Z', 'proposta', 'perdido']]);
  l(4, '', 'perdido', [['2026-06-01T10:05:00Z', 'novo', 'perdido']]); // fechado sem resposta
  const linhas = db.prepare(SQL_FUNIL).all() as unknown as LinhaFunil[];
  assert.ok(!/exemplo|nome|contacto/.test(JSON.stringify(linhas)));
  const f = funil(linhas);
  assert.deepEqual(f.total, { origem: 'Todas', entraram: 4, responderam: 2, proposta: 2, clientes: 1 });
  assert.deepEqual(f.origens, [{ origem: 'Folheto', entraram: 2, responderam: 1, proposta: 1, clientes: 1 }, { origem: 'Não indicada', entraram: 2, responderam: 1, proposta: 1, clientes: 0 }]);
  assert.deepEqual([f.resposta, f.comResposta], [3, 2]); // 2 h e 4 h
  assert.equal(funil([]).resposta, null);
  assert.deepEqual([parte(1, 9), parte(1, 10), duracao(0.2), duracao(1), duracao(47), duracao(72)], ['1', '1 (10%)', 'menos de 1 hora', '1 hora', '47 horas', '3 dias']);
}
console.log('✓ números do funil');
