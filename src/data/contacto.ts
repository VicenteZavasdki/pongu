export const email = 'ola@pongu.pt';
export const responsavel = 'Vicente Taques Zavasdki';
export const nif = '293833486';
export const morada = 'Amarante, Portugal';

// Ligação da página de marcação (Mailflare). Vazia: o botão abre um email.
export const agenda = '';
// Quando houver número de WhatsApp (só dígitos, com indicativo):
export const whatsapp = '351911027933';

const mail = (assunto: string, corpo: string) =>
  `mailto:${email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
export const mensagem = whatsapp
  ? `https://wa.me/${whatsapp}`
  : mail('Quero conversar', 'Olá, gostava de conversar sobre o meu negócio.\n');
