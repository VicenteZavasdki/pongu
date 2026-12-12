// PATCH /api/crm/leads/:id  {estado}: muda o estado e grava no histórico.
import { ESTADOS, proteger, resposta, type Env } from '../../../../src/lib/access.ts';

export const onRequestPatch: PagesFunction<Env> = async ({ request, env, params }) => {
  const recusa = await proteger(request, env);
  if (recusa) return recusa;
  const id = Number(params.id);
  const corpo = (await request.json().catch(() => null)) as { estado?: unknown } | null;
  const estado = corpo?.estado;
  if (!Number.isInteger(id) || typeof estado !== 'string' || !ESTADOS.includes(estado)) return resposta({ erro: 'Pedido inválido' }, 400);
  const atual = await env.LEADS!.prepare('SELECT estado FROM leads WHERE id = ?').bind(id).first<{ estado: string }>();
  if (!atual) return resposta({ erro: 'Lead não encontrada' }, 404);
  if (atual.estado !== estado) {
    const agora = new Date().toISOString();
    await env.LEADS!.batch([
      env.LEADS!.prepare('UPDATE leads SET estado = ?, atualizado = ? WHERE id = ?').bind(estado, agora, id),
      env.LEADS!.prepare('INSERT INTO historico (lead_id, criado, de, para) VALUES (?, ?, ?, ?)').bind(id, agora, atual.estado, estado),
    ]);
  }
  return resposta({ ok: true, estado });
};
