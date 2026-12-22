import { email, mensagem, whatsappTexto } from './contacto';
// As cinco letras de "pongu" são as cinco entradas do site. O nome começa sempre pela letra: ao mudar um, mantém a inicial.
// `sub` são as páginas de dentro; a barra e o rodapé leem daqui.
export type Pagina = { letra: 'p' | 'o' | 'n' | 'g' | 'u'; href: string; nome: string; frase: string; sub: [string, string][] };
export const paginas: Pagina[] = [
  { letra: 'p', href: '/projetos/', nome: 'Projetos', frase: 'Veja o trabalho num restaurante fictício, antes de decidir.',
    sub: [['/projetos/menu-digital/', 'Menu digital'], ['/projetos/website-restaurante/', 'Website de uma página'], ['/projetos/organizacao-pedidos/', 'Organização de pedidos'], ['/projetos/processo-atendimento/', 'Processo de atendimento']] },
  { letra: 'o', href: '/o-que-fazemos/', nome: 'O que fazemos', frase: 'A solução depende do que precisa de ser melhorado, não de um pacote.',
    sub: [['/como-trabalhamos/', 'Como trabalhamos'], ['/restauracao/', 'Para restaurantes']] },
  { letra: 'n', href: '/sobre/', nome: 'Nós', frase: 'A Pongu nasceu em 2026, em Amarante. Fala sempre com quem faz o trabalho.', sub: [['/sobre/', 'Quem está por trás']] },
  { letra: 'g', href: '/perfil-google/', nome: 'Google e menu', frase: 'O que o cliente vê antes de entrar: horário, fotografias, pratos e preços.',
    sub: [['/perfil-google/', 'Perfil no Google'], ['/menu-digital/', 'Menu digital e código QR']] },
  { letra: 'u', href: '/contacto/', nome: 'Uma conversa', frase: 'A primeira é gratuita. Se fizer sentido avançar, recebe uma proposta com o orçamento por escrito.',
    sub: [['/contacto/', 'Formulário'], [mensagem, `WhatsApp ${whatsappTexto}`], [`mailto:${email}`, email]] },
];
