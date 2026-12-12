// Tipos, regras de "Hoje" e acesso à API do CRM. Com ?demo=1 usa dados fictícios em memória (sem rede).
import { diasEntre, hojeLisboa, somarDias, passoSugerido, type Estado, type Passo } from './passos.ts';

export { ESTADOS, type Estado } from './passos.ts';
export const ROTULO: Record<Estado, string> = { novo: 'Novo', conversa: 'Conversa', proposta: 'Proposta', cliente: 'Cliente', perdido: 'Perdido' };
export interface Lead {
  id: number; criado: string; negocio: string; tipo: string; areas: string; zona: string; prazo: string; origem: string;
  prioridade: 'Quente' | 'Morno' | 'Fora'; nome: string; meio: string; contacto: string; mensagem: string; campanha?: string; estado: Estado; atualizado: string;
  passo: string; passo_em: string | null;
}
export interface Nota { id: number; criado: string; texto: string }
export interface Mudanca { id: number; criado: string; de: string; para: string }

const DIA = 86_400_000;
export const dias = (iso: string, agora = Date.now()) => Math.max(0, Math.floor((agora - Date.parse(iso)) / DIA));
export const haDias = (iso: string, agora = Date.now()) => { const n = diasEntre(hojeLisboa(Date.parse(iso)), hojeLisboa(agora)); return n === 0 ? 'hoje' : n === 1 ? 'ontem' : `há ${n} dias`; };
export const dataCurta = (iso: string) => new Date(iso).toLocaleString('pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export type Filtro = 'novos' | 'quentes' | 'semResposta' | 'paradas';
export const FILTROS: Record<Filtro, [rotulo: string, test: (l: Lead, agora: number) => boolean]> = {
  novos: ['Novos', (l) => l.estado === 'novo'],
  quentes: ['Quentes por responder', (l) => l.estado === 'novo' && l.prioridade === 'Quente'],
  semResposta: ['Sem resposta há mais de 2 dias', (l, agora) => l.estado === 'novo' && dias(l.criado, agora) > 2],
  paradas: ['Propostas paradas há mais de 5 dias', (l, agora) => l.estado === 'proposta' && dias(l.atualizado, agora) > 5],
};

export const quando = (data: string | null, hoje: string): string => {
  if (!data) return 'Sem data';
  const n = diasEntre(hoje, data);
  return n < 0 ? `Atrasado há ${-n} ${n === -1 ? 'dia' : 'dias'}` : n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : `Em ${n} dias`;
};

export interface Grupo { titulo: string; itens: Lead[] }
// Lista do Hoje por data: atrasados, hoje, próximos 7 dias. Com filtro mostra todos os que o cumprem (o número do cartão é igual às linhas).
export function resumoHoje(leads: Lead[], agora = Date.now(), filtro: Filtro | null = null) {
  const hoje = hojeLisboa(agora), limite = somarDias(hoje, 7);
  const contagens = Object.fromEntries((Object.keys(FILTROS) as Filtro[]).map((k) => [k, leads.filter((l) => FILTROS[k][1](l, agora)).length])) as Record<Filtro, number>;
  const PESO = { Quente: 0, Morno: 1, Fora: 2 };
  // Nos atrasados manda a prioridade (um "Fora" antigo não passa à frente de um quente); nos outros manda a data.
  const dia = (l: Lead) => (l.passo_em && l.passo_em < hoje ? '' : l.passo_em ?? '9999');
  const ordem = (a: Lead, b: Lead) => dia(a).localeCompare(dia(b))
    || PESO[a.prioridade] - PESO[b.prioridade] || (a.passo_em ?? '').localeCompare(b.passo_em ?? '') || Date.parse(a.criado) - Date.parse(b.criado);
  const base = (filtro ? leads.filter((l) => FILTROS[filtro][1](l, agora)) : leads.filter((l) => l.passo_em && l.passo_em <= limite)).sort(ordem);
  const grupos: Grupo[] = [
    { titulo: 'Atrasados', itens: base.filter((l) => l.passo_em && l.passo_em < hoje) },
    { titulo: 'Hoje', itens: base.filter((l) => l.passo_em === hoje) },
    { titulo: 'Próximos 7 dias', itens: base.filter((l) => l.passo_em && l.passo_em > hoje && l.passo_em <= limite) },
    { titulo: 'Mais tarde', itens: base.filter((l) => l.passo_em && l.passo_em > limite) },
    { titulo: 'Sem data', itens: base.filter((l) => !l.passo_em) },
  ].filter((g) => g.itens.length > 0);
  return { contagens, grupos, hoje, total: base.length };
}

// --- API (ou demonstração) ---
const emDemo = () => new URLSearchParams(location.search).get('demo') === '1';
const base = '/api/crm/leads';
async function pedir<T>(url: string, init?: RequestInit): Promise<T> {
  // Com a sessão expirada o Access redireciona para o login noutro domínio: 'manual' deixa ver isso em vez de um erro de rede.
  const r = await fetch(url, { ...init, redirect: 'manual', headers: { 'content-type': 'application/json' } });
  if (r.type === 'opaqueredirect' || r.status === 401 || r.status === 403) throw new Error('A sessão expirou. Recarregue a página para entrar outra vez.');
  if (!r.ok) throw new Error(`Erro ${r.status}`);
  return r.json();
}
const demo = { leads: null as Lead[] | null, notas: new Map<number, Nota[]>(), hist: new Map<number, Mudanca[]>() };

// Linhas anteriores à migração 0003 (ou sem passo) recebem o passo sugerido a partir da entrada (novo) ou da última mudança.
const preencher = (l: Lead): Lead => l.passo ? l : { ...l, ...passoSugerido(l.estado, l.prioridade, Date.parse(l.estado === 'novo' ? l.criado : l.atualizado)) };

const soPasso = ({ passo, passo_em }: Passo): Passo => ({ passo, passo_em });

export async function lerLeads(): Promise<Lead[]> {
  // Os dados de demonstração só chegam ao browser com ?demo=1: ficam num pacote à parte.
  if (emDemo()) return (demo.leads ??= (await import('./crm-demo.ts')).demoLeads().map(preencher));
  return (await pedir<Lead[]>(base)).map(preencher);
}
export async function mudarEstado(id: number, estado: Estado, de: Estado): Promise<Passo> {
  if (!emDemo()) return soPasso(await pedir<Passo>(`${base}/${id}`, { method: 'PATCH', body: JSON.stringify({ estado }) }));
  const l = demo.leads!.find((x) => x.id === id)!;
  Object.assign(l, { estado, atualizado: new Date().toISOString() }, passoSugerido(estado, l.prioridade));
  demo.hist.set(id, [{ id: Date.now(), criado: new Date().toISOString(), de, para: estado }, ...(demo.hist.get(id) ?? [])]);
  return { passo: l.passo, passo_em: l.passo_em };
}
export async function guardarPasso(id: number, p: Passo): Promise<Passo> {
  if (!emDemo()) return soPasso(await pedir<Passo>(`${base}/${id}`, { method: 'PATCH', body: JSON.stringify(p) }));
  Object.assign(demo.leads!.find((x) => x.id === id)!, p);
  return p;
}
export async function lerNotas(id: number): Promise<Nota[]> {
  return emDemo() ? demo.notas.get(id) ?? [] : pedir<Nota[]>(`${base}/${id}/notas`);
}
export async function guardarNota(id: number, texto: string): Promise<Nota> {
  if (!emDemo()) return pedir<Nota>(`${base}/${id}/notas`, { method: 'POST', body: JSON.stringify({ texto }) });
  const n = { id: Date.now(), criado: new Date().toISOString(), texto };
  demo.notas.set(id, [n, ...(demo.notas.get(id) ?? [])]);
  return n;
}
export async function lerHistorico(id: number): Promise<Mudanca[]> {
  return emDemo() ? demo.hist.get(id) ?? [] : pedir<Mudanca[]>(`${base}/${id}/historico`);
}
