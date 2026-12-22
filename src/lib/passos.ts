// Regras do próximo passo, partilhadas pelo CRM (cliente) e pela API. Sem dependências nem globais do browser.
// Datas AAAA-MM-DD no fuso Europe/Lisbon; somas por calendário (Date.UTC), por isso a mudança de hora não conta.

export const ESTADOS = ['novo', 'conversa', 'proposta', 'cliente', 'perdido'] as const;
export type Estado = (typeof ESTADOS)[number];
export const PASSO_MAX = 200;
const FUSO = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon', year: 'numeric', month: '2-digit', day: '2-digit' });

export const hojeLisboa = (agora: number | Date = Date.now()): string => FUSO.format(agora);
export function somarDias(data: string, n: number): string {
  const [a, m, d] = data.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d + n)).toISOString().slice(0, 10);
}
// Diferença em dias de calendário (b menos a).
export const diasEntre = (a: string, b: string): number => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
export function dataValida(s: unknown): s is string {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Date.parse(`${s}T00:00:00Z`) >= 0 && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;
}

// Política de Privacidade: pedidos sem seguimento guardam-se até 2 anos após o último contacto. O que for anterior a isto passou o prazo.
export function limiteRetencao(agora: number | Date = Date.now()): string {
  const d = new Date(agora);
  d.setUTCFullYear(d.getUTCFullYear() - 2);
  return d.toISOString();
}

export interface Passo { passo: string; passo_em: string | null }

// Depois do sim: cada passo e os dias de espera antes dele. O último repete-se todos os meses.
export const AVALIACAO = 'Pedir avaliação no Google', AUTORIZACAO = 'Pedir autorização para o antes/depois';
const CLIENTE: [passo: string, espera: number][] = [['Entregar o trabalho', 14], [AVALIACAO, 3], [AUTORIZACAO, 3], ['Rever Google, horário e menu', 30]];

// O passo seguinte de um cliente. Um passo escrito à mão não está na lista: segue para a revisão mensal.
export function passoSeguinte(passo: string, desde: number | Date = Date.now()): Passo {
  const i = CLIENTE.findIndex(([p]) => p === passo), [seguinte, espera] = CLIENTE[i + 1] && i >= 0 ? CLIENTE[i + 1] : CLIENTE.at(-1)!;
  return { passo: seguinte, passo_em: somarDias(hojeLisboa(desde), espera) };
}

// Passo sugerido ao entrar num estado. `desde` = instante de referência (entrada ou mudança de estado).
export function passoSugerido(estado: string, prioridade: string, desde: number | Date = Date.now()): Passo {
  const hoje = hojeLisboa(desde);
  switch (estado) {
    case 'novo': return { passo: 'Responder', passo_em: prioridade === 'Quente' ? hoje : somarDias(hoje, 1) };
    // "Fora" não leva a uma conversa: depois da resposta espera 14 dias e o Vicente decide se fecha.
    case 'conversa': return prioridade === 'Fora' ? { passo: 'Fechar se não respondeu', passo_em: somarDias(hoje, 14) } : { passo: 'Marcar conversa', passo_em: somarDias(hoje, 1) };
    case 'proposta': return { passo: 'Saber da proposta', passo_em: somarDias(hoje, 5) };
    case 'cliente': return { passo: CLIENTE[0][0], passo_em: somarDias(hoje, CLIENTE[0][1]) };
    default: return { passo: '', passo_em: null };
  }
}

// Validação do que vem do cliente: devolve o erro em texto, ou null.
export function erroPasso(passo: unknown, passo_em: unknown): string | null {
  if (typeof passo !== 'string' || passo.trim().length > PASSO_MAX) return `O passo tem de ter no máximo ${PASSO_MAX} caracteres`;
  if (passo_em !== null && !dataValida(passo_em)) return 'Data inválida';
  return null;
}
