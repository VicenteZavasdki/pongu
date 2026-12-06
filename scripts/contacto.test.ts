// Corre com: npm test. Fica fora de functions/ para o Pages não o tornar numa rota.
import assert from 'node:assert/strict';
import { validar } from '../functions/api/contacto.ts';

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
