// Corre com: npm test. Fica fora de functions/ para o Pages não o tornar numa rota.
import assert from 'node:assert/strict';
import { validar, tratar, onRequest } from '../functions/api/contacto.ts';

const base = { nome: 'Ana', negocio: 'restauracao', areas: ['presenca'], meio: 'email', contacto: 'ana@exemplo.pt', mensagem: '', website: '', t: '5000', semJs: false };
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
console.log('✓ validar: 10 casos');

// Anti-spam: o honeypot e o envio rápido fingem sucesso sem enviar; um pedido válido envia.
let envios = 0;
globalThis.fetch = (async () => { envios++; return new Response('{}'); }) as typeof fetch;
const pedir = (m: Record<string, unknown>) => (tratar as any)({ env: { RESEND_API_KEY: 'x' }, request: new Request('https://pongu.pt/api/contacto', {
  method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...base, ...m }) }) }).then((r: Response) => r.json());
assert.deepEqual(await pedir({ website: 'spam' }), { ok: true }); assert.equal(envios, 0);
assert.deepEqual(await pedir({ t: 100 }), { ok: true }); assert.equal(envios, 0);
assert.deepEqual(await pedir({}), { ok: true }); assert.equal(envios, 1);
console.log('✓ anti-spam: 3 casos');

// Sem JavaScript: FormData com campos email/telefone separados; a função escolhe pelo meio e redireciona.
const semJs = new FormData();
for (const [k, v] of Object.entries({ nome: 'Ana', negocio: 'restauracao', areas: 'presenca', meio: 'telefone', email: '', telefone: '912 345 678', mensagem: '', website: '', t: '' })) semJs.append(k, v);
const r303 = await onRequest({ env: { RESEND_API_KEY: 'x' }, request: new Request('https://pongu.pt/api/contacto', { method: 'POST', body: semJs }) } as any);
assert.equal(r303.status, 303);
assert.equal(r303.headers.get('location'), '/contacto/#enviado');
assert.equal(envios, 2);
console.log('✓ sem JavaScript: 1 caso');
