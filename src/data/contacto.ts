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
export const zonas = [
  ['amarante', 'Amarante'],
  ['porto', 'Porto'],
  ['vila-real', 'Vila Real'],
  ['outro', 'Outro'],
] as const;
export const prazos = [
  ['ja', 'Já'],
  ['proximos-meses', 'Nos próximos meses'],
  ['a-explorar', 'Só a explorar'],
] as const;
export const origens = [
  ['recomendacao', 'Recomendação'],
  ['parceiro', 'Parceiro'],
  ['google', 'Google'],
  ['redes', 'Redes sociais'],
  ['outro', 'Outro'],
  ['nao-dizer', 'Prefiro não dizer'],
] as const;

export const PASSOS = ['negocio', 'areas', 'zona', 'prazo', 'nome', 'contacto', 'extra', 'resumo'] as const;
export type Passo = (typeof PASSOS)[number];

// Pré-preenchimento pelo link (?negocio=, ?area=, ?origem=): só vale um valor que seja exatamente uma chave da lista.
// `campanha` (?campanha= ou ?origem= fora da lista, ex.: folheto) segue escondida com o pedido.
export const RE_CAMPANHA = /^[a-z0-9-]{1,40}$/;
export function lerLink(search: string): { negocio?: string; area?: string; origem?: string; campanha?: string } {
  const p = new URLSearchParams(search);
  const aceita = (k: string, lista: readonly (readonly string[])[]) => {
    const v = p.get(k);
    return v !== null && lista.some((x) => x[0] === v) ? v : undefined;
  };
  const origem = aceita('origem', origens);
  const c = p.get('campanha') ?? (origem ? null : p.get('origem'));
  const campanha = c !== null && RE_CAMPANHA.test(c) ? c : undefined;
  const r = { negocio: aceita('negocio', negocios), area: aceita('area', areas), origem, campanha };
  return Object.fromEntries(Object.entries(r).filter(([, v]) => v !== undefined));
}

// "Pergunta X de N": N conta só perguntas (sem o resumo nem os passos saltados).
export function contador(passo: string, saltados: readonly string[]): { x: number; n: number } | null {
  const perguntas = PASSOS.filter((q) => q !== 'resumo' && !saltados.includes(q));
  const x = perguntas.indexOf(passo as Passo) + 1;
  return x ? { x, n: perguntas.length } : null;
}

// Mesma regra no browser e no servidor.
export const RE_EMAIL = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/;
export const RE_TELEFONE = /^\+?[\d ]+$/;
