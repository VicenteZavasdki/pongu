// Só carregado por import() com ?demo=1. Leads FICTÍCIAS para ?demo=1 (screenshots e desenvolvimento sem D1). Nomes e contactos inventados.
const h = (dias: number) => new Date(Date.now() - dias * 86_400_000).toISOString();
type L = [string, string, string, string, string, string, string, string, string, number, number];
const base: L[] = [
  // O formulário do site não pergunta tipo nem prazo: a primeira linha imita-o.
  // negocio, tipo, areas, zona, prazo, prioridade, estado, nome, contacto, criado há (dias), atualizado há (dias)
  ['Tasca Teste', '', 'Presença online', 'Amarante', '', 'Quente', 'novo', 'Ana Exemplo', 'ana@exemplo.pt', 0, 0],
  ['Pastelaria Exemplo', 'Restauração', 'Perfil Google', 'Amarante', 'Próximos meses', 'Quente', 'novo', 'Rui Teste', '912 000 001', 1, 1],
  ['Café Inventado', 'Restauração', 'Presença online', 'Porto', 'Já', 'Quente', 'novo', 'Marta Fictícia', 'marta@exemplo.pt', 4, 4],
  ['Mercearia de Teste', 'Comércio', 'Organização de pedidos', 'Vila Real', 'A explorar', 'Morno', 'novo', 'Paulo Exemplo', 'paulo@exemplo.pt', 3, 3],
  ['Cabeleireiro Modelo', 'Serviços', 'Perfil Google', 'Outro', 'A explorar', 'Fora', 'novo', 'Sara Teste', '912 000 002', 8, 8],
  ['Restaurante Faz de Conta', 'Restauração', 'Menu digital · Website', 'Amarante', 'Já', 'Quente', 'conversa', 'Joana Inventada', 'joana@exemplo.pt', 6, 2],
  ['Padaria Fictícia', 'Restauração', 'Processo de atendimento', 'Porto', 'Próximos meses', 'Morno', 'conversa', 'Tiago Exemplo', '912 000 003', 9, 5],
  ['Snack-bar Teste', 'Restauração', 'Website', 'Amarante', 'Já', 'Quente', 'proposta', 'Inês Teste', 'ines@exemplo.pt', 14, 7],
  ['Taberna do Exemplo', 'Restauração', 'Menu digital', 'Vila Real', 'Próximos meses', 'Morno', 'proposta', 'Carlos Inventado', 'carlos@exemplo.pt', 11, 3],
  ['Pizzaria Imaginária', 'Restauração', 'Presença online · Perfil Google', 'Amarante', 'Já', 'Quente', 'cliente', 'Rita Fictícia', 'rita@exemplo.pt', 40, 20],
  ['Churrasqueira de Teste', 'Restauração', 'Organização de pedidos', 'Amarante', 'Já', 'Quente', 'cliente', 'Nuno Exemplo', '912 000 004', 55, 30],
  ['Loja Sem Nome', 'Comércio', 'Presença online', 'Outro', 'A explorar', 'Fora', 'perdido', 'Hugo Teste', 'hugo@exemplo.pt', 25, 18],
];
export const demoLeads = () => base.map(([negocio, tipo, areas, zona, prazo, prioridade, estado, nome, contacto, c, a], i) => ({
  id: i + 1, criado: h(c), negocio, tipo, areas, zona, prazo, origem: i % 3 === 0 ? 'Folheto' : '', prioridade, nome, meio: contacto.includes('@') ? 'Email' : 'Telefone',
  contacto, mensagem: i % 2 === 0 ? 'Gostava de perceber o que podem fazer pelo meu negócio.' : '', estado, atualizado: h(a), passo: '', passo_em: null,
}) as import("./crm.ts").Lead);
