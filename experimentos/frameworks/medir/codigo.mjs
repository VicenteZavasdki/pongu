// Linhas e bytes do código do formulário, dependências diretas e pacotes em node_modules.
// Pacote = pasta com package.json em node_modules/<nome> ou node_modules/@scope/<nome>, a qualquer profundidade.
// Uso: node codigo.mjs → resultados/codigo.json
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const RAIZ = new URL('..', import.meta.url).pathname;
// O que é "código do formulário" em cada variante. data/contacto.ts e styles/contacto-form.css são iguais nas 3 (contados à parte).
const FICHEIROS = {
  ts: ['src/pages/contacto.astro', 'src/scripts/contacto.ts', 'src/scripts/contacto-painel.ts'],
  svelte: ['src/pages/contacto.astro', 'src/components/Contacto.svelte'],
  solid: ['src/pages/contacto.astro', 'src/components/Contacto.tsx'],
};
const PARTILHADOS = ['src/data/contacto.ts', 'src/styles/contacto-form.css'];

const medir = (f) => { const t = readFileSync(f, 'utf8'); const l = t.split('\n'); if (l.at(-1) === '') l.pop(); return { linhas: l.length, naoVazias: l.filter((x) => x.trim()).length, bytes: Buffer.byteLength(t) }; };
function pacotes(dir) {
  let n = 0;
  if (!existsSync(dir)) return 0;
  for (const e of readdirSync(dir)) {
    if (e.startsWith('.')) continue;
    const p = join(dir, e);
    if (!statSync(p).isDirectory()) continue;
    if (e.startsWith('@')) { n += pacotes(p); continue; }
    if (existsSync(join(p, 'package.json'))) n++;
    n += pacotes(join(p, 'node_modules'));
  }
  return n;
}
const tamanho = (d) => { let s = 0; for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); s += e.isDirectory() ? tamanho(p) : e.isFile() ? statSync(p).size : 0; } return s; };

const res = {};
for (const [v, fs] of Object.entries(FICHEIROS)) {
  const d = join(RAIZ, v);
  const porFicheiro = Object.fromEntries(fs.map((f) => [f, medir(join(d, f))]));
  const tot = Object.values(porFicheiro).reduce((a, x) => ({ linhas: a.linhas + x.linhas, naoVazias: a.naoVazias + x.naoVazias, bytes: a.bytes + x.bytes }), { linhas: 0, naoVazias: 0, bytes: 0 });
  const pkg = JSON.parse(readFileSync(join(d, 'package.json'), 'utf8'));
  res[v] = { porFicheiro, total: tot, dependenciasDiretas: Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }), pacotesNodeModules: pacotes(join(d, 'node_modules')), mbNodeModules: +(tamanho(join(d, 'node_modules')) / 1048576).toFixed(1) };
  console.log(`${v.padEnd(7)} ${tot.linhas} linhas (${tot.naoVazias} não vazias), ${tot.bytes} B | deps diretas ${res[v].dependenciasDiretas.length} (${res[v].dependenciasDiretas.join(', ')}) | ${res[v].pacotesNodeModules} pacotes, ${res[v].mbNodeModules} MB`);
  for (const [f, x] of Object.entries(porFicheiro)) console.log(`    ${f.padEnd(34)} ${x.linhas} linhas, ${x.bytes} B`);
}
res.partilhados = Object.fromEntries(PARTILHADOS.map((f) => [f, medir(join(RAIZ, 'ts', f))]));
console.log('partilhados (iguais nas 3):', JSON.stringify(res.partilhados));
writeFileSync(join(RAIZ, 'medir/resultados/codigo.json'), JSON.stringify(res, null, 2));
