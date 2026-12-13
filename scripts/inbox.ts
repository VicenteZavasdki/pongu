// O resumo do Hoje no terminal: só contagens, sem nomes nem contactos (a saída pode ir parar a um modelo de linguagem). Só lê.
// Uso: npm run inbox   Para uma base local: npm run inbox -- --local -c ops/resumo/wrangler.jsonc --persist-to <pasta>
import { execFileSync } from 'node:child_process';
import { linha, SQL_ABERTOS } from '../ops/resumo/index.ts';

export function inbox(saida: string, agora = Date.now()): string {
  const [r] = JSON.parse(saida);
  if (!r?.success) throw new Error('resposta inesperada do wrangler');
  return linha(r.results, agora) ?? 'Nada para hoje.';
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  try {
    console.log(inbox(execFileSync('npx', ['wrangler', 'd1', 'execute', 'pongu-leads', '--json', '--command', SQL_ABERTOS, ...(args.length ? args : ['--remote'])], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 })));
  } catch (e) {
    // Sem mostrar a saída do wrangler: pode trazer dados de leads.
    console.error(`Não consegui ler o CRM (${(e as { status?: number }).status === undefined ? (e as Error).name : 'o wrangler falhou'}). Confirme a sessão com: npx wrangler whoami`);
    process.exitCode = 1;
  }
}
