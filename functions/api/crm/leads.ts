// GET /api/crm/leads: lista de leads (mais recentes primeiro). Atrás do Cloudflare Access.
import { proteger, resposta, type Env } from '../../../src/lib/access.ts';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const recusa = await proteger(request, env);
  if (recusa) return recusa;
  const { results } = await env.LEADS!.prepare('SELECT * FROM leads ORDER BY criado DESC, id DESC LIMIT 500').all();
  return resposta(results);
};
