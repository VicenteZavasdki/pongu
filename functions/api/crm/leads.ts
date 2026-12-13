// GET /api/crm/leads: todos os leads, exceto perdidos além dos 500 mais recentes; os que passaram o prazo da Política de Privacidade vêm sempre (mais recentes primeiro). Atrás do Cloudflare Access.
import { proteger, resposta, type Env } from '../../../src/lib/access.ts';
import { limiteRetencao } from '../../../src/lib/passos.ts';

export const SQL_LEADS = `SELECT leads.*, (SELECT MAX(n.criado) FROM notas n WHERE n.lead_id = leads.id) AS ultima_nota FROM leads
  WHERE estado <> 'perdido' OR atualizado <= ? OR id IN (SELECT id FROM leads WHERE estado = 'perdido' ORDER BY atualizado DESC LIMIT 500)
  ORDER BY criado DESC, id DESC`;

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const recusa = await proteger(request, env);
  if (recusa) return recusa;
  const { results } = await env.LEADS!.prepare(SQL_LEADS).bind(limiteRetencao()).all();
  return resposta(results);
};
