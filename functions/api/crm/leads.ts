// GET/POST /api/crm/leads: todos os leads, exceto perdidos além dos 500 mais recentes; os que passaram o prazo da Política de Privacidade vêm sempre (mais recentes primeiro). Atrás do Cloudflare Access.
import { proteger, resposta, type Env } from '../../../src/lib/access.ts';
import { limiteRetencao } from '../../../src/lib/passos.ts';
import { negocios, zonas, RE_EMAIL, RE_TELEFONE } from '../../../src/data/contacto.ts';

export const SQL_LEADS = `SELECT leads.*, (SELECT MAX(n.criado) FROM notas n WHERE n.lead_id = leads.id) AS ultima_nota FROM leads
  WHERE estado <> 'perdido' OR atualizado <= ? OR id IN (SELECT id FROM leads WHERE estado = 'perdido' ORDER BY atualizado DESC LIMIT 500)
  ORDER BY criado DESC, id DESC`;

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const recusa = await proteger(request, env);
  if (recusa) return recusa;
  const { results } = await env.LEADS!.prepare(SQL_LEADS).bind(limiteRetencao()).all();
  return resposta(results);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const recusa = await proteger(request, env);
  if (recusa) return recusa;
  const corpo = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const invalido = (erro: string) => resposta({ erro }, 400);
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) return invalido('Envie os dados do negócio em JSON.');
  const negocio = typeof corpo.negocio === 'string' ? corpo.negocio.trim() : '';
  if (!negocio || negocio.length > 80) return invalido('Indique um nome de negócio entre 1 e 80 caracteres.');
  const tipo = negocios.find(([k]) => k === corpo.tipo)?.[1];
  if (!tipo) return invalido('Escolha um tipo de negócio válido.');
  const zona = zonas.find(([k]) => k === corpo.zona)?.[1];
  if (!zona) return invalido('Escolha uma zona válida.');
  const { prioridade, nome: pessoa = '', contacto: contactoBruto = '' } = corpo;
  if (prioridade !== 'Quente' && prioridade !== 'Morno') return invalido('Escolha a prioridade Morno ou Quente.');
  if (typeof pessoa !== 'string' || pessoa.trim().length > 80) return invalido('Indique uma pessoa com até 80 caracteres.');
  if (typeof contactoBruto !== 'string' || contactoBruto.trim().length > 160) return invalido('Indique um contacto com até 160 caracteres.');
  const nome = pessoa.trim(), contacto = contactoBruto.trim();
  const meio = contacto ? (contacto.includes('@') ? 'Email' : 'Telefone') : '';
  if (meio === 'Email' && !RE_EMAIL.test(contacto)) return invalido('Indique um endereço de email válido.');
  const digitos = contacto.replace(/\D/g, '').length;
  if (meio === 'Telefone' && (!RE_TELEFONE.test(contacto) || digitos < 9 || digitos > 15))
    return invalido('Indique um telefone com 9 a 15 algarismos, espaços e um + inicial opcional.');
  const criado = new Date().toISOString();
  // Sem histórico de entrada para não contar 0 horas na mediana do funil.
  const { meta } = await env.LEADS!.prepare(`INSERT INTO leads (criado, negocio, tipo, areas, zona, prazo, origem, prioridade, nome, meio, contacto, mensagem, estado, atualizado)
    VALUES (?, ?, ?, '', ?, '', 'Visita', ?, ?, ?, ?, '', 'conversa', ?)`)
    .bind(criado, negocio, tipo, zona, prioridade, nome, meio, contacto, criado).run();
  return resposta({ id: meta.last_row_id, criado, negocio, tipo, areas: '', zona, prazo: '', origem: 'Visita', prioridade,
    nome, meio, contacto, mensagem: '', estado: 'conversa', atualizado: criado, passo: '', passo_em: null }, 201);
};
