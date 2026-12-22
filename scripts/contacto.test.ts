// Corre com: npm test. Fica fora de functions/ para o Pages não o tornar numa rota.
import assert from 'node:assert/strict';
import { validar, tratar, onRequest, classificar, compor, primeiroNome, textoConfirmacao } from '../functions/api/contacto.ts';
import { lerLink } from '../src/data/contacto.ts';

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
const h = compor(ped({ mensagem: '<script>x</script>', nomeNegocio: '<b>T</b>' })).html;
assert.ok(!h.includes('<script>') && h.includes('&lt;script&gt;') && h.includes('&lt;b&gt;T'));
assert.ok(!/[—–\r\n]/.test(assunto));
const interno = compor(ped({ zona: 'outro', prazo: 'a-explorar', origem: 'redes', nomeNegocio: 'Tasca' })).texto;
for (const s of ['Prioridade: Fora', 'Onde fica: Outro', 'Para quando: Só a explorar', 'Nome do negócio: Tasca', 'Como nos conheceu: Redes sociais']) assert.ok(interno.includes(s), s);
assert.ok(compor(ped({})).texto.includes('Como nos conheceu: (não indicado)'));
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
