// Números do funil: contas puras sobre as linhas de /api/crm/funil.
export interface LinhaFunil { criado: string; origem: string; estado: string; respondido: string | null; passou: string | null }
export interface Contagem { origem: string; entraram: number; responderam: number; proposta: number; clientes: number }

const ETAPAS = ['novo', 'conversa', 'proposta', 'cliente'];
// Etapa mais avançada a que o lead chegou: quem salta para cliente também conta como respondido e com proposta; um perdido conta até onde foi.
const etapa = (l: LinhaFunil) => Math.max(0, ...[l.estado, ...(l.passou ?? '').split(',')].map((e) => ETAPAS.indexOf(e)));

function contar(origem: string, ls: LinhaFunil[]): Contagem {
  const ate = (n: number) => ls.filter((l) => etapa(l) >= n).length;
  return { origem, entraram: ls.length, responderam: ate(1), proposta: ate(2), clientes: ate(3) };
}

export function funil(linhas: LinhaFunil[]) {
  const grupos = new Map<string, LinhaFunil[]>();
  for (const l of linhas) { const o = l.origem || 'Não indicada'; grupos.set(o, [...(grupos.get(o) ?? []), l]); }
  const horas = linhas.filter((l) => l.respondido).map((l) => Math.max(0, Date.parse(l.respondido!) - Date.parse(l.criado)) / 3_600_000).sort((a, b) => a - b);
  const m = horas.length >> 1;
  return {
    total: contar('Todas', linhas),
    origens: [...grupos].map(([o, ls]) => contar(o, ls)).sort((a, b) => b.entraram - a.entraram || a.origem.localeCompare(b.origem)),
    // Mediana: um lead esquecido um mês não estraga o número.
    resposta: horas.length ? (horas.length % 2 ? horas[m] : (horas[m - 1] + horas[m]) / 2) : null,
    comResposta: horas.length,
  };
}

// Com menos de 10 leads uma percentagem engana: fica só a contagem.
export const MINIMO = 10;
export const parte = (n: number, de: number) => de >= MINIMO ? `${n} (${Math.round((n / de) * 100)}%)` : `${n}`;
export const duracao = (h: number) => {
  if (h < 1) return 'menos de 1 hora';
  const dias = h >= 48, n = Math.round(dias ? h / 24 : h);
  return `${n} ${dias ? 'dias' : n === 1 ? 'hora' : 'horas'}`;
};
