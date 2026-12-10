import type { APIRoute } from 'astro';
const bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended'];
export const GET: APIRoute = ({ site }) => new Response(
`User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /

# Assistentes de IA são bem-vindos
${bots.map((b) => `User-agent: ${b}`).join('\n')}
Allow: /

Sitemap: ${new URL('/sitemap.xml', site)}
`);
