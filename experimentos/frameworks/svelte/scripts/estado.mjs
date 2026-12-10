// Resumo curto para começar uma sessão sem gastar tokens: ramo, commits, pendentes, estado do conselho.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
const sh = (c) => { try { return execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const out = [];
out.push(`Ramo: ${sh('git branch --show-current')}  (${sh('git rev-list --count origin/main..HEAD')} commits à frente do main remoto)`);
const st = sh('git status -s'); out.push(`Por commitar: ${st ? st.split('\n').length + ' ficheiros' : 'nada'}`);
out.push('Últimos commits:\n' + sh('git log --oneline -5').replace(/^/gm, '  '));
const prs = sh("gh pr list --state open --json number,title,headRefName --jq '.[] | \"  #\\(.number) \\(.title) [\\(.headRefName)]\"'");
out.push('PRs abertos:' + (prs ? '\n' + prs : ' nenhum'));
if (existsSync('docs/estado.md')) {
  const e = readFileSync('docs/estado.md', 'utf8');
  const bloco = (t) => (e.split(`## ${t}`)[1] || '').split('\n## ')[0].trim();
  out.push('Próximos passos (docs/estado.md):\n' + bloco('Próximos passos').split('\n').slice(0, 8).join('\n'));
  out.push('Decisões pendentes:\n' + bloco('Decisões pendentes').split('\n').slice(0, 6).join('\n'));
}
if (existsSync('founder/board.md')) {
  const b = readFileSync('founder/board.md', 'utf8').split('\n## ').pop().split('\n').slice(0, 3).join(' ').slice(0, 240);
  out.push('Conselho (última ronda): ' + b);
}
console.log(out.join('\n'));
