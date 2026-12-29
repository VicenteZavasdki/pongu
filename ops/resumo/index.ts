// Worker à parte (o Pages não tem cron): uma linha por dia no ntfy, só com contagens. Nunca nomes, contactos nem negócios.
import { preencher, resumoHoje, type Lead } from '../../src/lib/crm.ts';

interface Env { LEADS: D1Database; NTFY_TOPIC: string }

export const SQL_ABERTOS = "SELECT id, criado, atualizado, estado, prioridade, contacto, passo, passo_em FROM leads WHERE estado <> 'perdido'";

// Os mesmos números do ecrã Hoje. null = nada para hoje, não incomoda.
export function linha(leads: Lead[], agora = Date.now()): string | null {
  const { grupos } = resumoHoje(leads.map(preencher), agora);
  const do_ = (t: string) => grupos.find((g) => g.titulo === t)?.itens ?? [];
  const agenda = [...do_('Atrasados'), ...do_('Hoje')];
  const responder = agenda.filter((l) => l.estado === 'novo').length, seguir = agenda.length - responder;
  const espera = do_('Quando houver tempo').length + do_('Fora: responder e fechar').length;
  const partes = [responder && `${responder} por responder`, seguir && `${seguir} ${seguir === 1 ? 'passo' : 'passos'} com leads em curso`, espera && `${espera} quando houver tempo`].filter(Boolean);
  if (!partes.length) return null;
  const atrasados = do_('Atrasados').length;
  return partes.join(', ') + (atrasados ? ` (${atrasados} em atraso)` : '') + '.';
}

export default {
  async scheduled(_evento: unknown, env: Env) {
    let corpo: string | null;
    try {
      const { results } = await env.LEADS.prepare(SQL_ABERTOS).all<Lead>();
      corpo = linha(results);
    } catch (e) {
      console.error('resumo: falha na D1', (e as Error).message);
      corpo = 'Não consegui ler o CRM. Veja o ecrã Hoje.';
    }
    if (!corpo) return;
    const r = await fetch(`https://ntfy.sh/${encodeURIComponent(env.NTFY_TOPIC)}`, { method: 'POST', headers: { Title: 'CRM: hoje', Click: 'https://pongu.pt/crm/' }, body: corpo });
    if (!r.ok) throw new Error(`ntfy ${r.status}`); // fica como falha no registo do Worker
  },
};
