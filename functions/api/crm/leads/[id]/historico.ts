// GET /api/crm/leads/:id/historico: mudanças de estado de uma lead.
import { proteger, resposta, type Env } from '../../../../../src/lib/access.ts';

export const onRequestGet: PagesFunction<Env> = async ({ request, env, params }) => {
  const recusa = await proteger(request, env);
  if (recusa) return recusa;
  const { results } = await env.LEADS!.prepare('SELECT id, criado, de, para FROM historico WHERE lead_id = ? ORDER BY criado DESC, id DESC').bind(Number(params.id)).all();
  return resposta(results);
};
