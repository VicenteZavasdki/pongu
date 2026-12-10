// Negociação de conteúdo: Accept: text/markdown recebe o index.md gerado por scripts/markdown.mjs; browsers continuam a receber HTML.
export const onRequest: PagesFunction<{ ASSETS: Fetcher }> = async ({ request, env, next }) => {
  const url = new URL(request.url);
  const pagina = request.method === 'GET' && url.pathname.endsWith('/') && !url.pathname.startsWith('/api/');
  if (!pagina) return next();
  if ((request.headers.get('Accept') ?? '').includes('text/markdown')) {
    const md = await env.ASSETS.fetch(new URL(`${url.pathname}index.md`, url));
    if (md.ok) {
      const r = new Response(md.body, md);
      r.headers.set('Content-Type', 'text/markdown; charset=utf-8');
      r.headers.set('Vary', 'Accept');
      return r;
    }
  }
  const html = await next();
  const r = new Response(html.body, html);
  r.headers.append('Vary', 'Accept'); // a cache não pode servir o HTML a quem pediu markdown
  return r;
};
