// WebMCP: expõe o pedido de contacto a agentes de IA no browser do visitante (https://webmachinelearning.github.io/webmcp/).
// Envia para a mesma /api/contacto do formulário, por isso a validação e o anti-spam são os mesmos.
import { negocios, areas, zonas, prazos } from '../data/contacto.ts';

const mc = (navigator as any).modelContext;
mc?.registerTool({
  name: 'pedir_contacto',
  description: 'Pede à Pongu (consultoria para pequenos negócios, Amarante) uma primeira conversa gratuita. Respondem normalmente no próximo dia útil.',
  inputSchema: {
    type: 'object',
    properties: {
      nome: { type: 'string', maxLength: 80 },
      negocio: { type: 'string', enum: negocios.map(([v]) => v) },
      areas: { type: 'array', items: { type: 'string', enum: areas.map(([v]) => v) }, minItems: 1, maxItems: 5, uniqueItems: true, description: "'nao-sei' só sozinho." },
      zona: { type: 'string', enum: zonas.map(([v]) => v), description: 'Onde fica o negócio.' },
      prazo: { type: 'string', enum: prazos.map(([v]) => v), description: 'Para quando precisa.' },
      meio: { type: 'string', enum: ['email', 'telefone'] },
      contacto: { type: 'string', maxLength: 160, description: 'Email ou telefone, conforme o meio.' },
      mensagem: { type: 'string', maxLength: 2000 },
    },
    required: ['nome', 'negocio', 'areas', 'zona', 'prazo', 'meio', 'contacto'],
  },
  async execute(dados: Record<string, unknown>) {
    // A API finge sucesso abaixo de 3 s desde a abertura (anti-spam): espera em vez de perder o pedido.
    await new Promise((ok) => setTimeout(ok, Math.max(0, 3100 - performance.now())));
    const r = await fetch('/api/contacto', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...dados, t: Math.round(performance.now()) }),
    });
    const corpo = await r.json().catch(() => ({}));
    return { content: [{ type: 'text', text: r.ok ? 'Pedido enviado. A Pongu responde normalmente no próximo dia útil.' : `Não foi enviado: ${JSON.stringify(corpo)}` }] };
  },
});
