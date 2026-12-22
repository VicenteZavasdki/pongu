// Todas as páginas que os motores de pesquisa e os assistentes devem conhecer: sitemap.xml, sitemap.txt, llms.txt e llms-full.txt leem daqui.
// O build falha se faltar aqui uma página indexável (scripts/verificar-privado.mjs).
export const indice: [caminho: string, nome: string, resumo: string][] = [
  ['/', 'Início', 'três falhas comuns num restaurante e como se corrigem'],
  ['/o-que-fazemos/', 'O que fazemos', 'as áreas em que a Pongu trabalha'],
  ['/como-trabalhamos/', 'Como trabalhamos', 'da primeira conversa gratuita à entrega, em cinco passos, com perguntas frequentes'],
  ['/restauracao/', 'Restauração', 'consultoria para restaurantes, cafés e bares'],
  ['/perfil-google/', 'Perfil no Google', 'horários, menu, fotografias e críticas no Google e no Maps'],
  ['/menu-digital/', 'Menu digital e código QR', 'o menu no telemóvel e o que a lei pede para a lista de preços'],
  ['/projetos/', 'Projetos', 'trabalhos de clientes (ainda nenhum publicado) e demonstrações com um restaurante fictício'],
  ['/projetos/menu-digital/', 'Demonstração: menu digital', 'o menu de um restaurante fictício no telemóvel'],
  ['/projetos/website-restaurante/', 'Demonstração: website de uma página', 'horários, localização, menu e contacto de um restaurante fictício'],
  ['/projetos/organizacao-pedidos/', 'Demonstração: organização de pedidos', 'seis encomendas num registo único'],
  ['/projetos/processo-atendimento/', 'Demonstração: processo de atendimento', 'frases-modelo para uma reserva de grupo'],
  ['/sobre/', 'Nós', 'quem é a Pongu e com o que se compromete'],
  ['/contacto/', 'Contacto', 'pedir a primeira conversa gratuita'],
  ['/privacidade/', 'Política de Privacidade', 'que dados são tratados e para quê'],
  ['/termos/', 'Termos e informação legal', 'identificação do responsável e reclamações'],
  ['/cookies/', 'Política de Cookies', 'o site não usa cookies'],
];
