// INP com CPU 4× mais lento (CDP), percurso completo até ao resumo, 5 vezes por variante, alternado.
// Mede com web-vitals (onINP, reportAllChanges, build com atribuição) e com um PerformanceObserver de `event`
// (durationThreshold 16): por interação fica a maior duração. Teclas com pressSequentially e cliques reais (fill() não conta).
// Com menos de 50 interações o INP é a pior interação. Uso: node inp.mjs → resultados/inp-final.json
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const RAIZ = new URL('..', import.meta.url).pathname;
const WV = readFileSync(new URL('node_modules/web-vitals/dist/web-vitals.attribution.iife.js', import.meta.url), 'utf8');
const variantes = ['pongu.pt', 'exp-atual.pongu.pages.dev', 'exp-final.pongu.pages.dev'];
const res = Object.fromEntries(variantes.map((v) => [v, []]));
const mediana = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

const browser = await chromium.launch();

async function corrida(v) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(WV + '\n;window.webVitals = webVitals;'); // o addInitScript isola o var da IIFE
  await page.addInitScript(() => {
    window.__inp = null;
    window.__ev = [];
    addEventListener('DOMContentLoaded', () => {
      webVitals.onINP((m) => { window.__inp = { valor: m.value, alvo: m.attribution.interactionTarget, tipo: m.attribution.interactionType }; }, { reportAllChanges: true });
    });
    const alvo = (n) => !n || !n.tagName ? '?' : n.id ? `#${n.id}` : `${n.tagName.toLowerCase()}${n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\s+/).join('.') : ''}`;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (e.interactionId) window.__ev.push({ id: e.interactionId, nome: e.name, dur: e.duration, alvo: alvo(e.target) });
    }).observe({ type: 'event', durationThreshold: 16, buffered: true });
  });
  await page.route('**/api/contacto', (r) => r.fulfill({ contentType: 'application/json', body: '{"ok":true}' }));
  await page.goto(`https://${v}/contacto/`, { waitUntil: 'load' });
  await page.waitForFunction(() => !document.querySelector('astro-island[ssr]') && document.querySelector('input[name=t]')?.value === '0');
  const pronto = await page.evaluate(() => Math.round(performance.now()));
  await page.waitForTimeout(800);
  const passo = (p) => page.waitForFunction((p) => document.querySelector('section[data-ativo]')?.dataset.passo === p, p);

  await page.locator('#f-nome').click();
  await page.locator('#f-nome').pressSequentially('Ana Teste');
  await page.click('[data-avancar]'); await passo('negocio');
  await page.click('label.card:has(input[value=restauracao])');
  await page.click('[data-avancar]'); await passo('areas');
  await page.click('label.card:has(input[value=presenca])');
  await page.click('label.card:has(input[value=comunicacao])');
  await page.click('[data-avancar]'); await passo('meio');
  await page.click('label.card:has(input[value=telefone])');
  await page.click('[data-avancar]'); await passo('contacto');
  await page.locator('#f-tel').pressSequentially('912 345 678');
  await page.click('[data-avancar]'); await passo('mensagem');
  await page.locator('#f-msg').pressSequentially('Olá');
  await page.click('[data-avancar]'); await passo('resumo');
  await page.waitForTimeout(800);

  const { inp, ev } = await page.evaluate(() => ({ inp: window.__inp, ev: window.__ev }));
  await ctx.close();
  // Por interação, a maior duração entre os eventos dela.
  const porId = new Map();
  for (const e of ev) if (!porId.has(e.id) || porId.get(e.id).dur < e.dur) porId.set(e.id, e);
  const inter = [...porId.values()];
  const pior = inter.reduce((a, x) => (!a || x.dur > a.dur ? x : a), null);
  const max = (f) => Math.max(0, ...inter.filter(f).map((x) => x.dur));
  return {
    inp: inp?.valor ?? null, // null: nenhuma interação foi reportada
    inpAlvo: inp?.alvo ?? null,
    pior: pior ? { dur: pior.dur, nome: pior.nome, alvo: pior.alvo } : null,
    interacoesAcima16: inter.length,
    piorClique: max((x) => /pointer|click|mouse/.test(x.nome)),
    piorTecla: max((x) => /key/.test(x.nome)),
    prontoMs: pronto,
  };
}

for (let r = 0; r < 5; r++) {
  for (const v of r % 2 ? [...variantes].reverse() : variantes) {
    const x = await corrida(v);
    res[v].push(x);
    console.log(`${v.padEnd(7)} #${r + 1} INP ${x.inp} (${x.inpAlvo}) pior ${x.pior?.dur ?? '<16'} ${x.pior?.nome ?? ''} ${x.pior?.alvo ?? ''} | ≥16ms: ${x.interacoesAcima16} | clique ${x.piorClique} tecla ${x.piorTecla} | pronto ${x.prontoMs} ms`);
  }
}
await browser.close();
mkdirSync(join(RAIZ, 'medir/resultados'), { recursive: true });
writeFileSync(join(RAIZ, 'medir/resultados/inp-final.json'), JSON.stringify(res, null, 2));
for (const v of variantes) {
  const xs = res[v];
  console.log(`${v.padEnd(7)} INP mediana ${mediana(xs.map((x) => x.inp ?? 0))} ms [${xs.map((x) => x.inp).join(', ')}] | pior clique ${mediana(xs.map((x) => x.piorClique))} | pior tecla ${mediana(xs.map((x) => x.piorTecla))} | pronto ${mediana(xs.map((x) => x.prontoMs))} ms [${xs.map((x) => x.prontoMs).join(', ')}]`);
}
