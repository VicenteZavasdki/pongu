// Lighthouse (perfil telemóvel por omissão) contra /contacto/ nas pré-visualizações, alternando ts → svelte → solid.
// 5 corridas válidas por variante; uma corrida sem LCP ou com runtimeError repete (até 3 tentativas).
// Uso: LH=/caminho/lighthouse CHROME_PATH=/caminho/chrome node lighthouse.mjs → resultados/lighthouse.json
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const RAIZ = new URL('..', import.meta.url).pathname;
const LH = process.env.LH ?? 'lighthouse';
const variantes = ['ts', 'svelte', 'solid'];
const res = Object.fromEntries(variantes.map((v) => [v, []]));
const saida = join(tmpdir(), `lh-${process.pid}.json`);

function corrida(v) {
  rmSync(saida, { force: true });
  try {
    execFileSync(LH, [`https://exp-form-${v}.pongu.pages.dev/contacto/`, '--only-categories=performance,accessibility', '--output=json', `--output-path=${saida}`,
      '--chrome-flags=--headless=new --no-sandbox', '--quiet'], { stdio: 'ignore', timeout: 180000 });
  } catch { return null; }
  const j = JSON.parse(readFileSync(saida, 'utf8'));
  const a = j.audits;
  if (j.runtimeError || typeof a['largest-contentful-paint']?.numericValue !== 'number') return null;
  const itens = a['resource-summary']?.details?.items ?? [];
  const tipo = (t) => itens.find((x) => x.resourceType === t)?.transferSize ?? 0;
  return {
    perf: Math.round(j.categories.performance.score * 100),
    a11y: Math.round(j.categories.accessibility.score * 100),
    lcp: Math.round(a['largest-contentful-paint'].numericValue),
    fcp: Math.round(a['first-contentful-paint'].numericValue),
    tbt: Math.round(a['total-blocking-time'].numericValue),
    cls: +a['cumulative-layout-shift'].numericValue.toFixed(4),
    total: tipo('total'),
    js: tipo('script'),
    pedidosJs: itens.find((x) => x.resourceType === 'script')?.requestCount ?? 0,
    lh: j.lighthouseVersion,
  };
}

for (let r = 0; r < 5; r++) {
  for (const v of variantes) {
    let x = null;
    for (let t = 0; t < 3 && !x; t++) x = corrida(v);
    if (!x) { console.log(`✗ ${v} corrida ${r + 1}: sem dados após 3 tentativas`); continue; }
    res[v].push(x);
    console.log(`${v.padEnd(7)} #${r + 1} perf ${x.perf} a11y ${x.a11y} LCP ${x.lcp} TBT ${x.tbt} CLS ${x.cls} total ${x.total} js ${x.js}`);
  }
}
mkdirSync(join(RAIZ, 'medir/resultados'), { recursive: true });
writeFileSync(join(RAIZ, 'medir/resultados/lighthouse.json'), JSON.stringify(res, null, 2));
