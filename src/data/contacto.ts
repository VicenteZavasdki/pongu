export const email = 'vicente@zavasdki.com';
export const responsavel = 'Vicente Taques Zavasdki';
export const nif = '293833486';
export const morada = 'Amarante, Portugal';

// Quando houver agenda online (ex.: Cal.com ou Google Agenda), colar aqui a ligação:
// o widget passa a abrir essa página.
export const agenda = '';
// Dias que o widget propõe: 0 = domingo, 1 = segunda, ... 6 = sábado.
export const diasDisponiveis = [1, 2, 3, 4, 5];
// Quando houver número de WhatsApp (só dígitos, com indicativo):
export const whatsapp = '';

const mail = (assunto: string, corpo: string) =>
  `mailto:${email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;

export const pedido = mail('Quero marcar uma conversa', 'Olá, gostava de marcar uma reunião ou um telefonema.\n');
export const mensagem = whatsapp
  ? `https://wa.me/${whatsapp}`
  : mail('Quero conversar', 'Olá, gostava de conversar sobre o meu negócio.\n');
