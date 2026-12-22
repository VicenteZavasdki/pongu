// GET /api/crm/funil: uma linha por lead, sem nomes nem contactos, para os números do funil. Inclui todos os perdidos.
import { proteger, resposta, type Env } from '../../../src/lib/access.ts';

// `passou` leva também o estado de onde saiu: uma visita entra já em conversa, sem linha de entrada no histórico.
// Fechar um lead novo sem lhe responder não conta como resposta.
export const SQL_FUNIL = `SELECT l.criado, l.origem, l.estado,
  (SELECT MIN(h.criado) FROM historico h WHERE h.lead_id = l.id AND h.de = 'novo' AND h.para <> 'perdido') AS respondido,
  (SELECT GROUP_CONCAT(h.de || ',' || h.para) FROM historico h WHERE h.lead_id = l.id) AS passou
  FROM leads l`;

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const recusa = await proteger(request, env);
  if (recusa) return recusa;
  const { results } = await env.LEADS!.prepare(SQL_FUNIL).all();
  return resposta(results);
};
