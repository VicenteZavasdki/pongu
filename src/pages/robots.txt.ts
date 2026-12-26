import type { APIRoute } from 'astro';
const bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended'];
export const GET: APIRoute = ({ site }) => new Response(
`User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /

# Assistentes de IA são bem-vindos (quem tem grupo próprio não herda as regras de cima)
${bots.map((b) => `User-agent: ${b}`).join('\n')}
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /

Sitemap: ${new URL('/sitemap.xml', site)}
Sitemap: ${new URL('/sitemap.txt', site)}
`);
