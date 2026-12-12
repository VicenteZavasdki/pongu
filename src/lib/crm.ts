// Tipos, regras de "Hoje" e acesso à API do CRM. Com ?demo=1 usa dados fictícios em memória (sem rede).
import { demoLeads } from './crm-demo.ts';

export type Estado = 'novo' | 'conversa' | 'proposta' | 'cliente' | 'perdido';
export const ESTADOS: Estado[] = ['novo', 'conversa', 'proposta', 'cliente', 'perdido'];
export const ROTULO: Record<Estado, string> = { novo: 'Novo', conversa: 'Conversa', proposta: 'Proposta', cliente: 'Cliente', perdido: 'Perdido' };
export interface Lead {
  id: number; criado: string; negocio: string; tipo: string; areas: string; zona: string; prazo: string; origem: string;
  prioridade: 'Quente' | 'Morno' | 'Fora'; nome: string; meio: string; contacto: string; mensagem: string; estado: Estado; atualizado: string;
}
export interface Nota { id: number; criado: string; texto: string }
export interface Mudanca { id: number; criado: string; de: string; para: string }

const DIA = 86_400_000;
export const dias = (iso: string, agora = Date.now()) => Math.max(0, Math.floor((agora - Date.parse(iso)) / DIA));
export const haDias = (iso: string, agora = Date.now()) => { const n = dias(iso, agora); return n === 0 ? 'hoje' : n === 1 ? 'ontem' : `há ${n} dias`; };
export const dataCurta = (iso: string) => new Date(iso).toLocaleString('pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export interface Atacar { lead: Lead; motivo: string }
export function resumoHoje(leads: Lead[], agora = Date.now()) {
  const novos = leads.filter((l) => l.estado === 'novo');
  const quentes = novos.filter((l) => l.prioridade === 'Quente');
  const semResposta = novos.filter((l) => dias(l.criado, agora) > 2);
  const paradas = leads.filter((l) => l.estado === 'proposta' && dias(l.atualizado, agora) > 5);
  // Quentes novos primeiro, depois os mais antigos.
  const atacar: Atacar[] = [
    ...novos.map((lead) => ({ lead, motivo: `${lead.prioridade === 'Quente' ? 'Quente, sem' : 'Sem'} resposta ${haDias(lead.criado, agora)}` })),
    ...paradas.map((lead) => ({ lead, motivo: `Proposta parada ${haDias(lead.atualizado, agora)}` })),
  ].sort((a, b) => Number(b.lead.estado === 'novo' && b.lead.prioridade === 'Quente') - Number(a.lead.estado === 'novo' && a.lead.prioridade === 'Quente')
    || Date.parse(a.lead.criado) - Date.parse(b.lead.criado));
  return { novos: novos.length, quentes: quentes.length, semResposta: semResposta.length, paradas: paradas.length, atacar };
}

// --- API (ou demonstração) ---
const emDemo = () => new URLSearchParams(location.search).has('demo');
const base = '/api/crm/leads';
async function pedir<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, { ...init, headers: { 'content-type': 'application/json' } });
  if (!r.ok) throw new Error(r.status === 403 ? 'Sem acesso. Entre outra vez pelo Cloudflare Access.' : `Erro ${r.status}`);
  return r.json();
}
const demo = { leads: null as Lead[] | null, notas: new Map<number, Nota[]>(), hist: new Map<number, Mudanca[]>() };

export async function lerLeads(): Promise<Lead[]> {
  if (!emDemo()) return pedir<Lead[]>(base);
  return (demo.leads ??= demoLeads());
}
export async function mudarEstado(id: number, estado: Estado, de: Estado): Promise<void> {
  if (!emDemo()) { await pedir(`${base}/${id}`, { method: 'PATCH', body: JSON.stringify({ estado }) }); return; }
  const l = demo.leads?.find((x) => x.id === id);
  if (l) { l.estado = estado; l.atualizado = new Date().toISOString(); }
  demo.hist.set(id, [{ id: Date.now(), criado: new Date().toISOString(), de, para: estado }, ...(demo.hist.get(id) ?? [])]);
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
