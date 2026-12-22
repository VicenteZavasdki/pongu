// Corre com: npm test. Não chama a API.
import assert from 'node:assert/strict';
import { procurar, formatar, type Negocio } from './negocios.ts';

const n: Negocio = { name: 'Tasca', rating: 4.5, number_of_reviews: 10, website: null, google_phone: null, address: null, google_maps_url: 'https://maps.exemplo/1', open_status: null };
const ok = { parsed: { success: true, data: { results: [n] } } };
const correr = async (...respostas: [number, unknown][]) => {
  const pedidos: any[] = [];
  const falso = (async (_u: string, o: any) => { pedidos.push(o); const [status, c] = respostas.shift()!; return Response.json(c, { status }); }) as unknown as typeof fetch;
  return { r: await procurar('cafés em Amarante', 'chave', falso, async () => {}), pedidos };
};

const { r, pedidos } = await correr([429, {}], [200, ok]);
assert.deepEqual(r, [n]);
assert.equal(pedidos.length, 2);
assert.equal(pedidos[0].headers.authorization, 'Bearer chave');
assert.equal(JSON.parse(pedidos[0].body).url, 'https://www.google.com/maps/search/caf%C3%A9s%20em%20Amarante/?gl=pt');
await assert.rejects(correr([401, { message: 'chave inválida' }]), /401: chave inválida/);
await assert.rejects(correr([500, {}], [500, {}]), /500/);
await assert.rejects(correr([200, { parsed: { success: false, data: null, error_code: 'REQUEST_TIMEOUT' } }]), /REQUEST_TIMEOUT/);
assert.match(formatar([n]), /Tasca[\s\S]*Site: não tem/);
assert.equal(formatar([{ ...n, open_status: 'PERMANENTLY_CLOSED' }]), 'Sem resultados.');
console.log('✓ negócios');
