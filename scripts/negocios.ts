// Lista negócios do Google Maps no terminal (API do Context.dev). Não guarda nada.
// Uso: node --env-file=.env scripts/negocios.ts "restaurantes em Amarante"
export type Negocio = {
  name: string | null; rating: number | null; number_of_reviews: number; website: string | null;
  google_phone: string | null; address: string | null; google_maps_url: string; open_status: string | null;
};

const esperar = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

export async function procurar(pesquisa: string, chave: string, pedir: typeof fetch = fetch, pausa = esperar): Promise<Negocio[]> {
  const corpo = JSON.stringify({
    // gl=pt: sem isto a pesquisa sai pelos EUA.
    url: `https://www.google.com/maps/search/${encodeURIComponent(pesquisa)}/?gl=pt`,
    formats: { parse: true },
    parseParams: { type: 'prebuilt', parser: 'google-maps' },
    timeoutOpts: { milliseconds: 60_000 },
  });
  for (let tentativa = 1; ; tentativa++) {
    const r = await pedir('https://api.context.dev/v1/web/scrape', {
      method: 'POST',
      headers: { authorization: `Bearer ${chave}`, 'content-type': 'application/json' },
      body: corpo,
      signal: AbortSignal.timeout(70_000),
    });
    if (tentativa === 1 && (r.status === 429 || r.status >= 500)) {
      await pausa(Math.min(Number(r.headers.get('retry-after')) || 2, 60) * 1000);
      continue;
    }
    const d: any = await r.json().catch(() => null);
    if (!r.ok) throw new Error(`A API respondeu ${r.status}: ${d?.message ?? d?.error_code ?? 'sem detalhe'}`);
    if (!d?.parsed?.success) throw new Error(`A pesquisa falhou: ${d?.parsed?.message ?? d?.parsed?.error_code ?? 'sem detalhe'}`);
    return d.parsed.data.results;
  }
}

export function formatar(negocios: Negocio[]): string {
  const abertos = negocios.filter((n) => n.open_status !== 'PERMANENTLY_CLOSED');
  if (!abertos.length) return 'Sem resultados.';
  return abertos.map((n, i) => [
    `${i + 1}. ${n.name ?? 'Sem nome'} (${n.rating ?? 'sem nota'}, ${n.number_of_reviews} avaliações)`,
    `   ${n.address ?? 'Sem morada'}`,
    `   Telefone: ${n.google_phone ?? 'não tem'} | Site: ${n.website ?? 'não tem'}`,
    `   ${n.google_maps_url}`,
  ].join('\n')).join('\n\n');
}

if (import.meta.main) {
  const pesquisa = process.argv.slice(2).join(' ').trim();
  const chave = process.env.CONTEXT_DEV_API_KEY;
  try {
    if (!pesquisa) throw new Error('Falta a pesquisa. Exemplo: "restaurantes em Amarante"');
    if (!chave) throw new Error('Falta a CONTEXT_DEV_API_KEY no .env');
    console.log(formatar(await procurar(pesquisa, chave)));
  } catch (e) {
    console.error((e as Error).message);
    process.exitCode = 1;
  }
}
