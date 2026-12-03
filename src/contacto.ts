export const email = 'vicente@zavasdki.com';
export const responsavel = 'Vicente Taques Zavasdki';
export const nif = '293833486';
export const morada = 'Amarante, Portugal';

// Preencher quando houver número e agenda; até lá cada opção abre um email.
export const telefone = ''; // ex.: +3519XXXXXXXX
export const whatsapp = ''; // só dígitos, com indicativo
export const agenda = ''; // ligação para marcar reunião

const mail = (assunto: string, corpo: string) =>
  `mailto:${email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;

export const formas = [
  { titulo: 'Reunião', texto: 'Presencial ou por vídeo.', botao: 'Marcar reunião',
    href: agenda || mail('Quero marcar uma reunião', 'Olá, gostava de marcar uma reunião.\n\nDias que me dão jeito:\n') },
  { titulo: 'Telefonema', texto: 'Falamos de viva voz, sem ter de escrever o problema.', botao: 'Pedir telefonema',
    href: telefone ? `tel:${telefone}` : mail('Quero um telefonema', 'Olá, podem ligar-me?\n\nO meu número:\nMelhor hora:\n') },
  { titulo: 'Mensagem', texto: 'Uma linha chega. O resto perguntamos nós.', botao: 'Enviar mensagem',
    href: whatsapp ? `https://wa.me/${whatsapp}` : mail('Quero conversar', 'Olá, gostava de conversar sobre o meu negócio.\n') },
];
