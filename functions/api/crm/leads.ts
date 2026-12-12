// GET /api/crm/leads: todos os leads, exceto perdidos além dos 500 mais recentes (mais recentes primeiro). Atrás do Cloudflare Access.
import { proteger, resposta, type Env } from '../../../src/lib/access.ts';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const recusa = await proteger(request, env);
  if (recusa) return recusa;
  const { results } = await env.LEADS!.prepare("SELECT * FROM leads WHERE estado <> 'perdido' OR id IN (SELECT id FROM leads WHERE estado = 'perdido' ORDER BY atualizado DESC LIMIT 500) ORDER BY criado DESC, id DESC").all();
  return resposta(results);
};
