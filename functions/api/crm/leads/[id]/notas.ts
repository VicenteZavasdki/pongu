// GET/POST /api/crm/leads/:id/notas: notas de uma lead.
import { proteger, resposta, type Env } from '../../../../../src/lib/access.ts';

export const onRequestGet: PagesFunction<Env> = async ({ request, env, params }) => {
  const recusa = await proteger(request, env);
  if (recusa) return recusa;
  const { results } = await env.LEADS!.prepare('SELECT id, criado, texto FROM notas WHERE lead_id = ? ORDER BY criado DESC, id DESC').bind(Number(params.id)).all();
  return resposta(results);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env, params }) => {
  const recusa = await proteger(request, env);
  if (recusa) return recusa;
  const id = Number(params.id);
  const corpo = (await request.json().catch(() => null)) as { texto?: unknown } | null;
  const texto = typeof corpo?.texto === 'string' ? corpo.texto.trim() : '';
  if (!Number.isInteger(id) || !texto || texto.length > 2000) return resposta({ erro: 'Pedido inválido' }, 400);
  const existe = await env.LEADS!.prepare('SELECT id FROM leads WHERE id = ?').bind(id).first();
  if (!existe) return resposta({ erro: 'Lead não encontrada' }, 404);
  const criado = new Date().toISOString();
  const r = await env.LEADS!.prepare('INSERT INTO notas (lead_id, criado, texto) VALUES (?, ?, ?)').bind(id, criado, texto).run();
  return resposta({ id: r.meta?.last_row_id, criado, texto }, 201);
};
