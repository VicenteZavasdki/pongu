// Falha o build se o site gerado mostrar o NIF ou o nome completo do fundador (regra em DESIGN.md › Texto).
// Guarda só hashes SHA-256: o repositório é público.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const PROIBIDOS = new Set(["4b0febc6927ea9ec212106287f1303fe59087eaea55bf36a7ad136be472b2b52", "f6b6b21238807170f09c5871a989453ae4acd247078b16e2d96b950f6a14e2ee", "9aa0da25a5afd12954d5db3632696c4f8f5afaf1b1376f7f1feb04e86439b29e"]);
const h = (s) => createHash('sha256').update(s.toLowerCase()).digest('hex');
const ficheiros = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? ficheiros(p) : [p]; });
// As páginas legais identificam o responsável por obrigação legal: ficam de fora.
const LEGAIS = /dist\/(privacidade|termos)\//;
let erros = 0;
for (const f of ficheiros('dist').filter((f) => /\.(html|txt|xml|json|js)$/.test(f) && !LEGAIS.test(f))) {
  const palavras = new Set(readFileSync(f, 'utf8').match(/[\p{L}\p{N}]+/gu) ?? []);
  for (const p of palavras) if (PROIBIDOS.has(h(p))) { console.error(`✗ dado pessoal proibido em ${f}`); erros++; break; }
}
if (erros) process.exit(1);
console.log('✓ sem NIF nem nome completo no site');
