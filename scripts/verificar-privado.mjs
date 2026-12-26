// Falha o build se o site gerado mostrar o NIF ou o nome completo do fundador (regra em DESIGN.md › Texto).
// Guarda hashes SHA-256 para não repetir os dados neste ficheiro; os valores estão em src/data/contacto.ts e as páginas legais publicam-nos por lei.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const PROIBIDOS = new Set(["4b0febc6927ea9ec212106287f1303fe59087eaea55bf36a7ad136be472b2b52", "f6b6b21238807170f09c5871a989453ae4acd247078b16e2d96b950f6a14e2ee", "9aa0da25a5afd12954d5db3632696c4f8f5afaf1b1376f7f1feb04e86439b29e"]);
const h = (s) => createHash('sha256').update(s.toLowerCase()).digest('hex');
const ficheiros = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? ficheiros(p) : [p]; });
// As páginas legais identificam o responsável por obrigação legal: ficam de fora.
const LEGAIS = /dist\/(privacidade|termos)\//;
let erros = 0;
for (const f of ficheiros('dist').filter((f) => /\.(html|md|txt|xml|json|js)$/.test(f) && !LEGAIS.test(f))) {
  const palavras = new Set(readFileSync(f, 'utf8').match(/[\p{L}\p{N}]+/gu) ?? []);
  for (const p of palavras) if (PROIBIDOS.has(h(p))) { console.error(`✗ dado pessoal proibido em ${f}`); erros++; break; }
}
// CSP: cada script inline em dist/ tem de ter o hash em public/_headers (o astro dev não aplica _headers).
const csp = readFileSync('public/_headers', 'utf8');
for (const f of ficheiros('dist').filter((f) => f.endsWith('.html'))) {
  for (const [, attrs, corpo] of readFileSync(f, 'utf8').matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (attrs.includes('ld+json')) continue;
    const hash = `sha256-${createHash('sha256').update(corpo).digest('base64')}`;
    // Com a CSP do Astro (security.csp), os hashes vivem no <meta> da própria página: é aí que se verifica.
    const meta = readFileSync(f, 'utf8').match(/<meta http-equiv="content-security-policy" content="([^"]*)"/)?.[1] ?? '';
    if (!csp.includes(hash) && !meta.includes(hash)) { console.error(`✗ script inline sem hash no CSP em ${f}: ${hash}`); erros++; }
  }
}
// Texto: sem travessões no texto visível (DESIGN.md › Texto). O <head> (title, og) fica de fora.
for (const f of ficheiros('dist').filter((f) => f.endsWith('.html'))) {
  const corpo = readFileSync(f, 'utf8').replace(/^[\s\S]*?<\/head>/, '').replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
  const m = corpo.match(/.{0,30}[–—].{0,30}/);
  if (m) { console.error(`✗ travessão no texto de ${f}: "${m[0].trim()}"`); erros++; }
}
// SEO: cada página com título, descrição única, canonical, um só H1, imagens com alt e links internos que existem.
const descricoes = new Map(), indexaveis = new Set();
for (const f of ficheiros('dist').filter((f) => f.endsWith('.html'))) {
  const html = readFileSync(f, 'utf8');
  const falta = (o) => { console.error(`✗ SEO em ${f}: ${o}`); erros++; };
  const titulo = html.match(/<title>([^<]+)<\/title>/)?.[1];
  if (!titulo) falta('sem <title>'); else if (titulo.length > 60) falta(`título com ${titulo.length} caracteres (máximo 60)`);
  const desc = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  if (!desc) falta('sem descrição'); else if (descricoes.has(desc)) falta(`descrição igual a ${descricoes.get(desc)}`); else descricoes.set(desc, f);
  const noindex = /<meta name="robots" content="noindex"/.test(html);
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  if (!noindex) { if (canonical) indexaveis.add(canonical); else falta('sem canonical'); }
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) falta('não tem exatamente um <h1>');
  if (/<img(?![^>]*\salt[\s=>])[^>]*>/.test(html)) falta('<img> sem alt');
  for (const [, p] of html.matchAll(/href="(\/[^"#?]*)/g)) {
    if (![p, join(p, 'index.html'), p.replace(/\/$/, '') + '.html'].some((c) => { try { return statSync(join('dist', c)).isFile(); } catch { return false; } })) falta(`link interno partido: ${p}`);
  }
}
// Sitemaps: as mesmas páginas que se podem indexar, nem mais nem menos.
for (const [f, urls] of [['sitemap.xml', [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)/g)].map((m) => m[1])], ['sitemap.txt', readFileSync('dist/sitemap.txt', 'utf8').trim().split('\n')]]) {
  for (const u of indexaveis) if (!urls.includes(u)) { console.error(`✗ ${f}: falta ${u} (src/data/indice.ts)`); erros++; }
  for (const u of urls) if (!indexaveis.has(u)) { console.error(`✗ ${f}: ${u} não existe ou não é indexável`); erros++; }
}
if (erros) process.exit(1);
console.log('✓ sem NIF nem nome completo no site; scripts inline com hash no CSP; texto sem travessões; SEO das páginas');
