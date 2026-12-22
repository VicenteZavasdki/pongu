// PATCH /api/crm/leads/:id  {estado} e/ou {passo, passo_em}: muda o estado (com histórico e passo sugerido) e/ou edita o próximo passo.
import { proteger, resposta, type Env } from '../../../../src/lib/access.ts';
import { ESTADOS, erroPasso, passoSugerido, type Passo } from '../../../../src/lib/passos.ts';

export const onRequestPatch: PagesFunction<Env> = async ({ request, env, params }) => {
  const recusa = await proteger(request, env);
  if (recusa) return recusa;
  const id = Number(params.id);
  const corpo = (await request.json().catch(() => null)) as { estado?: unknown; passo?: unknown; passo_em?: unknown } | null;
  const estado = corpo?.estado;
  const comEstado = estado !== undefined, comPasso = corpo?.passo !== undefined || corpo?.passo_em !== undefined;
  if (!Number.isInteger(id) || (!comEstado && !comPasso)) return resposta({ erro: 'Pedido inválido' }, 400);
  if (comEstado && (typeof estado !== 'string' || !(ESTADOS as readonly string[]).includes(estado))) return resposta({ erro: 'Pedido inválido' }, 400);
  const erro = comPasso && erroPasso(corpo!.passo, corpo!.passo_em);
  if (erro) return resposta({ erro }, 400);
  const atual = await env.LEADS!.prepare('SELECT estado, prioridade FROM leads WHERE id = ?').bind(id).first<{ estado: string; prioridade: string }>();
  if (!atual) return resposta({ erro: 'Lead não encontrado' }, 404);

  const db = env.LEADS!;
  const explicito: Passo | null = comPasso ? { passo: (corpo!.passo as string).trim(), passo_em: corpo!.passo_em as string | null } : null;
  if (comEstado && atual.estado !== estado) {
    const agora = new Date().toISOString();
    const passo = explicito ?? passoSugerido(estado as string, atual.prioridade);
    const historico = db.prepare('INSERT INTO historico (lead_id, criado, de, para) VALUES (?, ?, ?, ?)').bind(id, agora, atual.estado, estado);
    try {
      await db.batch([db.prepare('UPDATE leads SET estado = ?, atualizado = ?, passo = ?, passo_em = ? WHERE id = ?').bind(estado, agora, passo.passo, passo.passo_em, id), historico]);
    } catch (e) {
      // Sem a migração 0003 (coluna em falta) o estado muda na mesma; o CRM calcula o passo ao ler.
      if (explicito) throw e;
      await db.batch([db.prepare('UPDATE leads SET estado = ?, atualizado = ? WHERE id = ?').bind(estado, agora, id), historico]);
    }
    return resposta({ ok: true, estado, ...passo });
  }
  if (explicito) {
    await db.prepare('UPDATE leads SET passo = ?, passo_em = ? WHERE id = ?').bind(explicito.passo, explicito.passo_em, id).run();
    return resposta({ ok: true, estado: atual.estado, ...explicito });
  }
  return resposta({ ok: true, estado: atual.estado });
};
