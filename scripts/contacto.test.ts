// Corre com: npm test. Fica fora de functions/ para o Pages não o tornar numa rota.
import assert from 'node:assert/strict';
import { validar, tratar, onRequest, classificar, compor, primeiroNome, textoConfirmacao } from '../functions/api/contacto.ts';
import { lerLink, contador } from '../src/data/contacto.ts';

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
for (const p of ['amanha', undefined, '__proto__']) assert.equal(campo({ prazo: p }), 'prazo');
assert.equal(campo({ prazo: 'a-explorar' }), 'ok');
assert.equal(campo({ nomeNegocio: 'x'.repeat(81) }), 'nomeNegocio');
assert.equal(campo({ nomeNegocio: 123 }), 'nomeNegocio');
for (const n of ['  ', undefined, null, 'Tasca do Zé']) assert.equal(campo({ nomeNegocio: n }), 'ok');
for (const o of ['tv', 5, 'constructor']) assert.equal(campo({ origem: o }), 'origem');
for (const o of ['', undefined, null, 'redes', 'nao-dizer']) assert.equal(campo({ origem: o }), 'ok');
const guardado = validar({ ...base, nomeNegocio: '  Tasca  ', origem: undefined });
assert.ok(!('campo' in guardado) && guardado.nomeNegocio === 'Tasca' && guardado.origem === '');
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
assert.ok(assunto.startsWith('[Quente] Restauração · Amarante · Já · Ana'));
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

// Contador.
assert.deepEqual(contador('negocio', []), { x: 1, n: 7 });
assert.deepEqual(contador('extra', []), { x: 7, n: 7 });
assert.equal(contador('resumo', []), null);
assert.deepEqual(contador('areas', ['negocio']), { x: 1, n: 6 });
assert.deepEqual(contador('extra', ['negocio']), { x: 6, n: 6 });
assert.equal(contador('negocio', ['negocio']), null);
console.log('✓ contador');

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
assert.deepEqual(await pedir({}), { ok: true }); assert.equal(chamadas.length, 2);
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
assert.deepEqual(await pedir({ contacto: 'rui@exemplo.pt' }), { ok: true });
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
assert.deepEqual(await pedirL({}), { ok: true });
assert.equal(linhasD1.length, 1);
assert.equal(linhasD1[0][7], 'Quente'); assert.equal(linhasD1[0][12], 'novo');
assert.equal(ntfy.length, 1);
assert.equal(ntfy[0].url, 'https://ntfy.sh/topico-teste');
assert.equal(ntfy[0].init.headers.Title, 'Lead quente'); assert.equal(ntfy[0].init.headers.Priority, 'high');
assert.ok(!ntfy[0].init.body.includes('lead@exemplo.pt') && !ntfy[0].init.body.includes('Ana'), ntfy[0].init.body);
assert.deepEqual(await pedirL({ prazo: 'a-explorar', contacto: 'lead2@exemplo.pt' }), { ok: true });
assert.equal(linhasD1.length, 2); assert.equal(linhasD1[1][7], 'Morno'); assert.equal(ntfy.length, 1);
// Falha da D1 não falha o pedido; sem LEADS não grava.
const rotoD1 = { prepare: () => { throw new Error('d1 em baixo'); } };
assert.deepEqual(await pedirL({ contacto: 'lead3@exemplo.pt' }, { LEADS: rotoD1 }), { ok: true });
assert.deepEqual(await pedirL({ contacto: 'lead4@exemplo.pt' }, { LEADS: undefined }), { ok: true });
assert.equal(linhasD1.length, 2);
console.log('✓ leads D1 e ntfy');

// /api/crm: sem JWT (ou sem configuração) → 403 em todas as rotas e métodos.
const env403 = { LEADS, ACCESS_TEAM: 'equipa', ACCESS_AUD: 'aud' };
const rotas: [string, string, string][] = [
  ['leads', 'onRequestGet', 'GET'], ['leads/[id]', 'onRequestPatch', 'PATCH'],
  ['leads/[id]/notas', 'onRequestGet', 'GET'], ['leads/[id]/notas', 'onRequestPost', 'POST'], ['leads/[id]/historico', 'onRequestGet', 'GET'],
];
const modulos: Record<string, any> = {};
for (const [r, fn, metodo] of rotas) {
  modulos[r] ??= await import(`../functions/api/crm/${r}.ts`);
  const req = (h: Record<string, string> = {}) => new Request('https://pongu.pt/api/crm/x', { method: metodo, headers: h });
  assert.equal((await modulos[r][fn]({ env: env403, params: { id: '1' }, request: req() })).status, 403, `${r} ${metodo}`);
  assert.equal((await modulos[r][fn]({ env: { LEADS }, params: { id: '1' }, request: req({ 'cf-access-jwt-assertion': 'a.b.c' }) })).status, 403);
}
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
const D1 = { prepare: (sql: string) => ({ bind: (...v: any[]) => ({ sql, v, first: async () => (v[0] === 1 ? { estado: 'novo' } : null) }) }), batch: async (l: any[]) => { lotes.push(l); } };
const patch = (id: string, estado: string, origin = 'https://pongu.pt') => modulos['leads/[id]'].onRequestPatch({
  env: { ...env403, LEADS: D1 }, params: { id },
  request: new Request(`https://pongu.pt/api/crm/leads/${id}`, { method: 'PATCH', headers: { 'cf-access-jwt-assertion': jwt, origin, 'content-type': 'application/json' }, body: JSON.stringify({ estado }) }) });
const ok = await patch('1', 'conversa');
assert.equal(ok.status, 200); assert.equal(ok.headers.get('cache-control'), 'no-store');
assert.equal(lotes.length, 1);
assert.ok(lotes[0][0].sql.startsWith('UPDATE leads') && lotes[0][0].v[0] === 'conversa');
assert.ok(lotes[0][1].sql.startsWith('INSERT INTO historico'));
assert.deepEqual([lotes[0][1].v[0], lotes[0][1].v[2], lotes[0][1].v[3]], [1, 'novo', 'conversa']);
assert.equal((await patch('1', 'novo', 'https://outro.pt')).status, 403);
assert.equal((await patch('1', 'inexistente')).status, 400);
assert.equal((await patch('2', 'cliente')).status, 404);
assert.equal(lotes.length, 1);
globalThis.fetch = fetchAnterior;
console.log('✓ crm: PATCH grava histórico');
