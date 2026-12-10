// Equivalência visual: o mesmo percurso nas variantes, capturas por passo, comparação píxel a píxel com a 1.ª pasta.
// Uso: node visual.mjs <dist-referência> <dist-a> [<dist-b> ...]   (serve cada dist localmente; sem CSP)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';

const dists = process.argv.slice(2);
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
const servir = (dir) => new Promise((ok) => {
  const s = createServer(async (q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    try { r.writeHead(200, { 'content-type': tipos[extname(p)] ?? 'application/octet-stream' }); r.end(await readFile(join(dir, p))); }
    catch { r.writeHead(404); r.end(); }
  }).listen(0, () => ok(s));
});

const browser = await chromium.launch();
const pronto = (page) => page.waitForFunction(() => !document.querySelector('astro-island[ssr]') && document.querySelector('input[name=t]')?.value === '0');
const passoAtivo = (page, p) => page.waitForFunction((p) => document.querySelector('section[data-ativo]')?.dataset.passo === p, p);

async function capturas(base, largura, js) {
  const ctx = await browser.newContext({ viewport: { width: largura, height: 900 }, javaScriptEnabled: js, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.route('**/api/contacto', (r) => r.fulfill({ contentType: 'application/json', body: '{"ok":true}' }));
  await page.goto(`${base}/contacto/`);
  await page.evaluate(() => document.fonts.ready);
  const fotos = {};
  const foto = async (n) => { await page.waitForTimeout(350); fotos[n] = await page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' }); };
  if (!js) { await foto('sem-js'); await ctx.close(); return fotos; }
  await pronto(page);
  await foto('1-nome-vazio');
  await page.click('[data-avancar]'); await foto('1-nome-erro');
  await page.locator('#f-nome').pressSequentially('Ana Teste'); await page.click('[data-avancar]'); await passoAtivo(page, 'negocio'); await foto('2-negocio');
  await page.click('label.card:has(input[value=restauracao])'); await page.click('[data-avancar]'); await passoAtivo(page, 'areas');
  await page.click('label.card:has(input[value=presenca])'); await foto('3-areas');
  await page.click('[data-avancar]'); await passoAtivo(page, 'meio');
  await page.click('label.card:has(input[value=email])'); await page.click('[data-avancar]'); await passoAtivo(page, 'contacto');
  await page.locator('#f-email').pressSequentially('x'); await page.click('[data-avancar]'); await foto('5-contacto-erro');
  await page.locator('#f-email').fill('ana@exemplo.pt'); await page.click('[data-avancar]'); await passoAtivo(page, 'mensagem'); await foto('6-mensagem');
  await page.click('[data-avancar]'); await passoAtivo(page, 'resumo'); await foto('7-resumo');
  await page.click('#enviar'); await page.waitForFunction(() => document.querySelector('section[data-passo=feito]')?.hasAttribute('data-ativo')); await foto('8-feito');
  await ctx.close();
  return fotos;
}

// Compara dois PNG no próprio Chromium (canvas); devolve o nº de píxeis diferentes (ou "altura diferente").
const cmp = await (await browser.newContext()).newPage();
const difere = (a, b) => cmp.evaluate(async ([a, b]) => {
  const img = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); return i; };
  const [x, y] = await Promise.all([img(a), img(b)]);
  if (x.width !== y.width || x.height !== y.height) return `tamanho ${x.width}x${x.height} vs ${y.width}x${y.height}`;
  const d = (i) => { const c = new OffscreenCanvas(i.width, i.height); const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
  const [p, q] = [d(x), d(y)];
  let n = 0;
  for (let k = 0; k < p.length; k += 4) if (p[k] !== q[k] || p[k + 1] !== q[k + 1] || p[k + 2] !== q[k + 2]) n++;
  return n;
}, [a.toString('base64'), b.toString('base64')]);

const servidores = await Promise.all(dists.map(servir));
const bases = servidores.map((s) => `http://localhost:${s.address().port}`);
let diferencas = 0;
for (const [largura, js] of [[1280, true], [390, true], [1280, false], [390, false]]) {
  const todas = await Promise.all(bases.map((b) => capturas(b, largura, js)));
  for (const n of Object.keys(todas[0])) {
    const r = await Promise.all(todas.slice(1).map((f) => difere(todas[0][n], f[n])));
    if (r.some((x) => x !== 0)) diferencas++;
    console.log(`${largura}px ${n.padEnd(16)} ${r.map((x, k) => `${dists[k + 1].split('/').slice(-2, -1)[0]}: ${x === 0 ? 'igual' : x}`).join('  ')}`);
  }
}
servidores.forEach((s) => s.close());
await browser.close();
console.log(diferencas ? `✗ ${diferencas} capturas com diferenças` : '✓ todas as capturas iguais píxel a píxel');
