// Gera dist/**/index.md a partir do <main> de cada página, para a negociação Accept: text/markdown (functions/_middleware.ts).
// shortcut: conversor por regex só cobre o HTML deste site (títulos, parágrafos, listas, links); trocar por uma biblioteca se o markup ficar mais rico.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
export function htmlParaMd(html) {
  const titulo = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
  const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
  const md = main
    .replace(/<(script|style|svg|nav)[\s\S]*?<\/\1>/g, '')
    .replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g, (_, n, t) => `\n\n${'#'.repeat(n)} ${t}\n\n`)
    .replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, h, t) => `[${t.replace(/<[^>]+>/g, '').trim()}](${h})` + ' ')
    .replace(/<(li|button|label)[^>]*>/g, '\n- ')
    .replace(/<\/?(p|div|section|header|ul|ol|form|fieldset|br|legend|details|summary|table|tr|dl|dt|dd|figure|figcaption|article|main)[^>]*>/g, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#?\w+);/g, (m, e) => ENT[e] ?? m)
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return `---\ntitle: ${titulo.replace(/&(#?\w+);/g, (m, e) => ENT[e] ?? m)}\n---\n\n${md}\n`;
}

if (process.argv[1].endsWith('markdown.mjs')) {
  const html = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? html(p) : p.endsWith('index.html') ? [p] : []; });
  for (const f of html('dist')) writeFileSync(f.replace(/\.html$/, '.md'), htmlParaMd(readFileSync(f, 'utf8')));
  // llms-full.txt: o texto das páginas do sitemap, pela mesma ordem. As legais ficam de fora (têm o NIF e o nome completo).
  const urls = readFileSync('dist/sitemap.txt', 'utf8').trim().split('\n').filter((u) => !/\/(privacidade|termos|cookies)\/$/.test(u));
  writeFileSync('dist/llms-full.txt', urls.map((u) => `<!-- ${u} -->\n${readFileSync(join('dist', new URL(u).pathname, 'index.md'), 'utf8')}`).join('\n'));
}
