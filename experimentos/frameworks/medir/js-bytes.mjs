// Bytes de JS da página /contacto/ de cada variante: scripts externos, ilhas (component-url + renderer-url),
// todos os imports estáticos e dinâmicos que eles puxam, e scripts inline. Original, gzip -9 e brotli (qualidade 11).
// Confere a lista contra o que o Chromium descarrega da pré-visualização.
// Uso: node js-bytes.mjs  → escreve resultados/js-bytes.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
import { join, dirname } from 'node:path';
import { chromium } from 'playwright';

const RAIZ = new URL('..', import.meta.url).pathname;
const tam = (b) => ({ original: b.length, gzip: gzipSync(b, { level: 9 }).length, brotli: brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length });
const soma = (xs) => xs.reduce((a, x) => ({ original: a.original + x.original, gzip: a.gzip + x.gzip, brotli: a.brotli + x.brotli }), { original: 0, gzip: 0, brotli: 0 });

function analisar(v) {
  const dist = join(RAIZ, v, 'dist');
  const html = readFileSync(join(dist, 'contacto/index.html'), 'utf8');
  const entradas = [
    ...[...html.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]),
    ...[...html.matchAll(/(?:component|renderer)-url="([^"]+)"/g)].map((m) => m[1]),
  ];
  const vistos = new Set();
  const fila = [...entradas];
  while (fila.length) {
    const u = fila.shift();
    if (vistos.has(u)) continue;
    vistos.add(u);
    const codigo = readFileSync(join(dist, u), 'utf8');
    for (const m of codigo.matchAll(/(?:\bimport\s*\(\s*|\bfrom\s*|\bimport\s*)["'`](\.{1,2}\/[^"'`]+)["'`]/g)) fila.push(join(dirname(u), m[1]));
  }
  const externos = [...vistos].sort().map((u) => ({ ficheiro: u, ...tam(readFileSync(join(dist, u))) }));
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)]
    .filter(([, a]) => !a.includes('ld+json'))
    .map(([, , c]) => ({ ficheiro: `(inline) ${c.slice(0, 40)}`, ...tam(Buffer.from(c)) }));
  return { externos, inline, total: soma([...externos, ...inline]), totalExternos: soma(externos), totalInline: soma(inline) };
}

// O que o browser descarrega de facto (pré-visualização, com CSP): só os URLs de scripts.
async function descarregados(v) {
  const b = await chromium.launch();
  const page = await b.newPage();
  const urls = new Set();
  page.on('response', (r) => { if (r.request().resourceType() === 'script') urls.add(new URL(r.url()).pathname); });
  await page.goto(`https://exp-form-${v}.pongu.pages.dev/contacto/`, { waitUntil: 'networkidle' });
  await b.close();
  return [...urls].sort();
}

mkdirSync(join(RAIZ, 'medir/resultados'), { recursive: true });
const res = {};
for (const v of ['ts', 'svelte', 'solid']) {
  const a = analisar(v);
  const net = await descarregados(v);
  const local = a.externos.map((x) => x.ficheiro);
  a.confereComRede = JSON.stringify(net) === JSON.stringify(local) ? 'igual' : { rede: net, local };
  res[v] = a;
  const k = (x) => `${(x.original / 1024).toFixed(1)} / ${(x.gzip / 1024).toFixed(1)} / ${(x.brotli / 1024).toFixed(1)} KB`;
  console.log(`${v.padEnd(7)} total ${k(a.total)}  (externos ${a.externos.length}: ${k(a.totalExternos)}; inline ${a.inline.length}: ${k(a.totalInline)})  rede: ${typeof a.confereComRede === 'string' ? a.confereComRede : 'DIFERENTE'}`);
  for (const x of [...a.externos, ...a.inline]) console.log(`    ${x.ficheiro.padEnd(62)} ${String(x.original).padStart(6)} ${String(x.gzip).padStart(6)} ${String(x.brotli).padStart(6)}`);
}
writeFileSync(join(RAIZ, 'medir/resultados/js-bytes.json'), JSON.stringify(res, null, 2));
