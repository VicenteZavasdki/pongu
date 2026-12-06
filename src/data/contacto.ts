export const email = 'ola@pongu.pt';
export const responsavel = 'Vicente Taques Zavasdki';
export const nif = '293833486';
export const morada = 'Amarante, Portugal';

// Quando houver número de WhatsApp (só dígitos, com indicativo):
export const whatsapp = '351911027933';
export const mensagem = `https://wa.me/${whatsapp}`;
// 351911027933 → 911 027 933
export const whatsappTexto = whatsapp.slice(3).replace(/(\d{3})(?=\d)/g, '$1 ');

// Opções do formulário de contacto: usadas pela página, pelo script e pela API.
export const negocios = [
  ['restauracao', 'Restauração', 'Restaurantes, cafés, bares e similares'],
  ['comercio', 'Comércio', 'Lojas e retalho'],
  ['servicos', 'Serviços', 'Empresas e profissionais'],
  ['outro', 'Outro', 'Outras atividades'],
] as const;
export const areas = [
  ['presenca', 'Presença online e website'],
  ['comunicacao', 'Comunicação com clientes'],
  ['reservas', 'Reservas e encomendas'],
  ['organizacao', 'Organização do negócio'],
  ['processos', 'Processos e automação'],
  ['nao-sei', 'Ainda não sei. Preciso de ajuda a identificar.'],
] as const;
// Mesma regra no browser e no servidor.
export const RE_EMAIL = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/;
