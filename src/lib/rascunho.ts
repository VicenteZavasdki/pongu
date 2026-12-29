// Rascunhos de mensagem por modelo fixo: sem rede, sem modelo de linguagem. Nada é enviado: o Vicente copia ou abre o email.
// Regras de texto em DESIGN.md: sem preços, sem travessões, "primeira conversa gratuita", "orçamento por escrito".

import { AVALIACAO, AUTORIZACAO } from './passos.ts';

export interface Rascunho { assunto: string; corpo: string; lacuna: boolean }
export const LACUNA = '[o que reparei no vosso Google]';

// Primeiro nome; vazio se não parecer um nome (partilhado com o email de confirmação).
export function primeiroNome(nome: string): string {
  const n = nome.trim().split(/\s+/)[0] ?? '';
  return /^[\p{L}][\p{L}'’-]{0,29}$/u.test(n) ? n : '';
}

interface Entrada { estado: string; prioridade: string; nome: string; negocio: string; areas: string; zona: string; passo: string }

// "Ainda não sei. Preciso de ajuda a identificar." não cabe numa frase: fica de fora.
const areasEmFrase = (areas: string) => areas.split(' · ').filter((a) => !a.startsWith('Ainda não sei')).map((a) => a.toLowerCase()).join(', ');

export function rascunho(l: Entrada): Rascunho | null {
  const nome = primeiroNome(l.nome) ? ` ${primeiroNome(l.nome)}` : '', negocio = l.negocio;
  // Sem nome de negócio, a D1 guarda o nome da pessoa: não escrever "em nome de Ana".
  const obrigado = negocio === l.nome ? 'Obrigado pelo contacto.' : `Obrigado por escrever em nome de ${negocio}.`;
  const a = areasEmFrase(l.areas);
  const assinatura = '\nVicente, fundador';
  const pedido = a ? `Pediu ajuda com: ${a}.` : 'Ainda não sabe bem por onde começar, e isso é normal.';
  let assunto: string, corpo: string[], lacuna = false;
  if (l.estado === 'novo' && l.prioridade === 'Fora') {
    assunto = `${negocio}: obrigado pelo contacto`;
    corpo = [`Olá${nome},`, '', obrigado,
      'De momento trabalho com negócios em Amarante, no Porto e em Vila Real, e a vossa zona fica fora disso. Prefiro dizer já, em vez de prometer o que não consigo cumprir bem.',
      'Se mudar alguma coisa, ou se quiser só uma opinião sobre o que fazer primeiro, diga. A primeira conversa é gratuita.', '', 'Quer que fale consigo mesmo assim, só para dar uma orientação?'];
  } else if (l.estado === 'novo') {
    lacuna = true;
    assunto = `${negocio}: a sua mensagem`;
    corpo = [`Olá${nome},`, '', `${obrigado} ${pedido}`,
      `Antes de falarmos, espreitei o que existe online. ${LACUNA}`,
      'A primeira conversa é gratuita e sem compromisso. Se fizer sentido, segue um orçamento por escrito.', '', 'Tem disponibilidade esta semana para uma conversa de 20 minutos?'];
  } else if (l.estado === 'proposta') {
    assunto = `${negocio}: sobre o orçamento`;
    corpo = [`Olá${nome},`, '', `Queria saber se teve oportunidade de ver o orçamento por escrito que enviei para ${negocio}.`,
      'Sem pressa: se houver dúvidas, ou algo que queira mudar, diga e ajusto.', '', 'Prefere que combinemos uma chamada curta para o ver em conjunto?'];
  } else if (l.estado === 'cliente' && l.passo === AVALIACAO) {
    assunto = `${negocio}: um pedido pequeno`;
    corpo = [`Olá${nome},`, '', `Obrigado por confiar em mim para ${negocio}. Se gostou do trabalho, ajudava-me muito uma avaliação no Google: demora dois minutos e ajuda outros negócios a perceber como trabalho.`,
      'Se houver alguma coisa que não correu bem, prefiro saber diretamente.', '', 'Pode deixar a avaliação esta semana?'];
  } else if (l.estado === 'cliente' && l.passo === AUTORIZACAO) {
    assunto = `${negocio}: mostrar o antes e o depois`;
    corpo = [`Olá${nome},`, '', `Gostava de mostrar o trabalho que fiz para ${negocio} na página de projetos da Pongu, com o antes e o depois.`,
      'Só publico com a sua autorização, e mostro-lhe primeiro o texto e as imagens. Se preferir que não, não há problema nenhum.', '', 'Posso preparar uma versão para ver?'];
  } else return null;
  return { assunto, corpo: corpo.join('\n') + '\n' + assinatura, lacuna };
}
