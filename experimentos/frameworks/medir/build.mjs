// Tempo de `npm run build` (astro build + markdown + verificar-privado), 5 corridas alternadas entre variantes.
// Antes de cada corrida apaga dist, .astro e node_modules/.vite (sem cache). Uso: node build.mjs
import { execSync } from 'node:child_process';
import { rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const RAIZ = new URL('..', import.meta.url).pathname;
const variantes = ['ts', 'svelte', 'solid'];
const tempos = Object.fromEntries(variantes.map((v) => [v, []]));
const mediana = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

for (let r = 0; r < 5; r++) {
  for (const v of r % 2 ? [...variantes].reverse() : variantes) {
    const d = join(RAIZ, v);
    for (const p of ['dist', '.astro', 'node_modules/.vite']) rmSync(join(d, p), { recursive: true, force: true });
    const t = performance.now();
    execSync('npm run build', { cwd: d, stdio: 'ignore' });
    tempos[v].push(Math.round(performance.now() - t));
  }
}
mkdirSync(join(RAIZ, 'medir/resultados'), { recursive: true });
writeFileSync(join(RAIZ, 'medir/resultados/build.json'), JSON.stringify(tempos, null, 2));
for (const v of variantes) console.log(`${v.padEnd(7)} mediana ${mediana(tempos[v])} ms  [${tempos[v].join(', ')}]`);
