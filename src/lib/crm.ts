// Tipos, regras de "Hoje" e acesso à API do CRM. Com ?demo=1 usa dados fictícios em memória (sem rede).
import { diasEntre, hojeLisboa, limiteRetencao, somarDias, passoSugerido, type Estado, type Passo } from './passos.ts';
import { negocios, zonas } from '../data/contacto.ts';
import type { LinhaFunil } from './funil.ts';

export { ESTADOS, type Estado } from './passos.ts';
export const ROTULO: Record<Estado, string> = { novo: 'Novo', conversa: 'Conversa', proposta: 'Proposta', cliente: 'Cliente', perdido: 'Perdido' };
export interface Lead {
  id: number; criado: string; negocio: string; tipo: string; areas: string; zona: string; prazo: string; origem: string;
  prioridade: 'Quente' | 'Morno' | 'Fora'; nome: string; meio: string; contacto: string; mensagem: string; campanha?: string; estado: Estado; atualizado: string;
  passo: string; passo_em: string | null; ultima_nota?: string | null;
}
export interface DadosLead {
  negocio: string; tipo: string; zona: string; prioridade: 'Morno' | 'Quente'; nome?: string; contacto?: string;
}
export interface Nota { id: number; criado: string; texto: string }
export interface Mudanca { id: number; criado: string; de: string; para: string }

const DIA = 86_400_000;
export const dias = (iso: string, agora = Date.now()) => Math.max(0, Math.floor((agora - Date.parse(iso)) / DIA));
export const haDias = (iso: string, agora = Date.now()) => { const n = diasEntre(hojeLisboa(Date.parse(iso)), hojeLisboa(agora)); return n === 0 ? 'hoje' : n === 1 ? 'ontem' : `há ${n} dias`; };
export const dataCurta = (iso: string) => new Date(iso).toLocaleString('pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// Último contacto = entrada, mudança de estado ou nota mais recente. Os clientes têm outro prazo.
export const foraDoPrazo = (l: Lead, agora = Date.now()) => l.estado !== 'cliente' && [l.criado, l.atualizado, l.ultima_nota ?? ''].every((d) => d <= limiteRetencao(agora));

export type Filtro = 'novos' | 'quentes' | 'semResposta' | 'paradas' | 'prazo';
export const FILTROS: Record<Filtro, [rotulo: string, test: (l: Lead, agora: number) => boolean]> = {
  novos: ['Novos', (l) => l.estado === 'novo'],
  quentes: ['Quentes por responder', (l) => l.estado === 'novo' && l.prioridade === 'Quente'],
  semResposta: ['Sem resposta há mais de 2 dias', (l, agora) => l.estado === 'novo' && dias(l.criado, agora) > 2],
  paradas: ['Propostas paradas há mais de 5 dias', (l, agora) => l.estado === 'proposta' && dias(l.atualizado, agora) > 5],
  prazo: ['Há 2 anos sem contacto: decidir se apaga', foraDoPrazo],
};

export const quando = (data: string | null, hoje: string): string => {
  if (!data) return 'Sem data';
  const n = diasEntre(hoje, data);
  return n < 0 ? `Atrasado há ${-n} ${n === -1 ? 'dia' : 'dias'}` : n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : `Em ${n} dias`;
};

// A mesma pessoa, escrita de outra forma: email sem maiúsculas, telefone só com algarismos e sem indicativo português.
export const chaveContacto = (c: string): string => c.includes('@') ? c.trim().toLowerCase() : c.replace(/\D/g, '').replace(/^(00)?351(?=\d{9}$)/, '');
export const mesmoContacto = (leads: Lead[], l: Lead): Lead[] => { const k = chaveContacto(l.contacto); return k ? leads.filter((x) => x.id !== l.id && chaveContacto(x.contacto) === k) : []; };

export const PESO = { Quente: 0, Morno: 1, Fora: 2 };
// Pedidos novos repetidos: fica à vista o mais prioritário (depois o mais recente), com a contagem dos outros.
// Um novo também se junta a um lead já tratado do mesmo contacto, mas só se entrou antes dessa mudança: um pedido posterior tem de se ver. Um perdido não conta: não aparece no Hoje e levava o outro com ele.
export function juntarRepetidos(leads: Lead[]) {
  const porContacto = new Map<string, Lead[]>();
  for (const l of leads) { const k = chaveContacto(l.contacto); if (k) porContacto.set(k, [...(porContacto.get(k) ?? []), l]); }
  const escondidos = new Set<number>(), repetidos = new Map<number, number>();
  for (const g of porContacto.values()) {
    if (g.length < 2) continue;
    const tratado = g.filter((l) => l.estado !== 'novo' && l.estado !== 'perdido').sort((a, b) => Date.parse(b.atualizado) - Date.parse(a.atualizado))[0];
    const porVer = g.filter((l) => l.estado === 'novo').sort((a, b) => PESO[a.prioridade] - PESO[b.prioridade] || Date.parse(b.criado) - Date.parse(a.criado) || b.id - a.id);
    const antigos = tratado ? porVer.filter((l) => Date.parse(l.criado) <= Date.parse(tratado.atualizado)) : [];
    const [visivel, ...resto] = porVer.filter((l) => !antigos.includes(l));
    for (const l of [...antigos, ...resto]) escondidos.add(l.id);
    if (tratado && antigos.length) repetidos.set(tratado.id, antigos.length);
    if (visivel && resto.length) repetidos.set(visivel.id, resto.length);
  }
  return { escondidos, repetidos };
}

export const NOVOS_A_VISTA = 3;
export interface Grupo { titulo: string; itens: Lead[] }
// Lista do Hoje por data: atrasados, hoje, próximos 7 dias. Só 3 leads novos por responder de cada vez; os outros ficam em "Quando houver tempo". Com filtro mostra todos os que o cumprem (o número do cartão é igual às linhas).
export function resumoHoje(leads: Lead[], agora = Date.now(), filtro: Filtro | null = null) {
  const hoje = hojeLisboa(agora), limite = somarDias(hoje, 7);
  const contagens = Object.fromEntries((Object.keys(FILTROS) as Filtro[]).map((k) => [k, leads.filter((l) => FILTROS[k][1](l, agora)).length])) as Record<Filtro, number>;
  // Nos atrasados manda a prioridade (um "Fora" antigo não passa à frente de um quente); nos outros manda a data.
  const dia = (l: Lead) => (l.passo_em && l.passo_em < hoje ? '' : l.passo_em ?? '9999');
  const ordem = (a: Lead, b: Lead) => dia(a).localeCompare(dia(b))
    || PESO[a.prioridade] - PESO[b.prioridade] || (a.passo_em ?? '').localeCompare(b.passo_em ?? '') || Date.parse(a.criado) - Date.parse(b.criado);
  const { escondidos, repetidos } = filtro ? { escondidos: new Set<number>(), repetidos: new Map<number, number>() } : juntarRepetidos(leads);
  const base = (filtro ? leads.filter((l) => FILTROS[filtro][1](l, agora)) : leads.filter((l) => !escondidos.has(l.id) && l.passo_em && l.passo_em <= limite)).sort(ordem);
  // Um passo escrito à mão num lead novo é um compromisso: não conta para o limite.
  const porResponder = filtro ? [] : base.filter((l) => l.estado === 'novo' && l.passo === 'Responder' && l.passo_em! <= hoje);
  // Os "Fora" têm fila própria, para não ocuparem um dos 3 lugares.
  const fora = porResponder.filter((l) => l.prioridade === 'Fora'), aEspera = porResponder.filter((l) => l.prioridade !== 'Fora').slice(NOVOS_A_VISTA);
  const depois = new Set([...fora, ...aEspera].map((l) => l.id)), agenda = base.filter((l) => !depois.has(l.id));
  const grupos: Grupo[] = [
    { titulo: 'Atrasados', itens: agenda.filter((l) => l.passo_em && l.passo_em < hoje) },
    { titulo: 'Hoje', itens: agenda.filter((l) => l.passo_em === hoje) },
    { titulo: 'Próximos 7 dias', itens: agenda.filter((l) => l.passo_em && l.passo_em > hoje && l.passo_em <= limite) },
    { titulo: 'Quando houver tempo', itens: aEspera },
    { titulo: 'Fora: responder e fechar', itens: fora },
    { titulo: 'Mais tarde', itens: agenda.filter((l) => l.passo_em && l.passo_em > limite) },
    { titulo: 'Sem data', itens: agenda.filter((l) => !l.passo_em) },
  ].filter((g) => g.itens.length > 0);
  return { contagens, grupos, hoje, repetidos, total: base.length };
}

// --- API (ou demonstração) ---
const emDemo = () => new URLSearchParams(location.search).get('demo') === '1';
const base = '/api/crm/leads';
async function pedir<T>(url: string, init?: RequestInit): Promise<T> {
  // Com a sessão expirada o Access redireciona para o login noutro domínio: 'manual' deixa ver isso em vez de um erro de rede.
  const r = await fetch(url, { ...init, redirect: 'manual', headers: { 'content-type': 'application/json' } });
  if (r.type === 'opaqueredirect' || r.status === 401 || r.status === 403) throw new Error('A sessão expirou. Recarregue a página para entrar outra vez.');
  if (r.status === 400) {
    const corpo = await r.json().catch(() => null);
    if (typeof corpo?.erro === 'string') throw new Error(corpo.erro);
  }
  if (!r.ok) throw new Error(`Erro ${r.status}`);
  return r.json();
}
const demo = { leads: null as Lead[] | null, notas: new Map<number, Nota[]>(), hist: new Map<number, Mudanca[]>() };

// Linhas anteriores à migração 0003 (ou sem passo) recebem o passo sugerido a partir da entrada (novo) ou da última mudança.
export const preencher = (l: Lead): Lead => l.passo ? l : { ...l, ...passoSugerido(l.estado, l.prioridade, Date.parse(l.estado === 'novo' ? l.criado : l.atualizado)) };

const soPasso = ({ passo, passo_em }: Passo): Passo => ({ passo, passo_em });

export async function lerLeads(): Promise<Lead[]> {
  // Os dados de demonstração só chegam ao browser com ?demo=1: ficam num pacote à parte.
  if (emDemo()) return (demo.leads ??= (await import('./crm-demo.ts')).demoLeads().map(preencher));
  return (await pedir<Lead[]>(base)).map(preencher);
}
export async function criarLead(dados: DadosLead): Promise<Lead> {
  if (!emDemo()) return preencher(await pedir<Lead>(base, { method: 'POST', body: JSON.stringify(dados) }));
  const negocio = dados.negocio.trim(), nome = dados.nome?.trim() ?? '', contacto = dados.contacto?.trim() ?? '';
  const meio = contacto ? (contacto.includes('@') ? 'Email' : 'Telefone') : '';
  const leads = await lerLeads(), criado = new Date().toISOString();
  const l = preencher({ id: leads.reduce((id, x) => Math.max(id, x.id), 0) + 1, criado, negocio,
    tipo: negocios.find(([k]) => k === dados.tipo)![1], zona: zonas.find(([k]) => k === dados.zona)![1],
    areas: '', prazo: '', origem: 'Visita', prioridade: dados.prioridade, nome, meio, contacto, mensagem: '',
    estado: 'conversa', atualizado: criado, passo: '', passo_em: null });
  demo.leads = [l, ...leads];
  return l;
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
export async function lerFunil(): Promise<LinhaFunil[]> {
  if (!emDemo()) return pedir<LinhaFunil[]>('/api/crm/funil');
  return (await lerLeads()).map((l) => {
    const h = demo.hist.get(l.id) ?? [];
    return { criado: l.criado, origem: l.origem, estado: l.estado, passou: h.flatMap((x) => [x.de, x.para]).join(','),
      respondido: h.filter((x) => x.de === 'novo' && x.para !== 'perdido').map((x) => x.criado).sort()[0] ?? null };
  });
}
