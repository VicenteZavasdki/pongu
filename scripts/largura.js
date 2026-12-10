// Corre no chrome-devtools (evaluate_script com sourcePath) numa página do preview local.
// Mede scroll horizontal em todas as páginas do sitemap a várias larguras. Devolve só o que falha.
async () => {
  const paginas = ['/', '/o-que-fazemos/', '/como-trabalhamos/', '/restauracao/', '/perfil-google/', '/menu-digital/', '/projetos/', '/projetos/menu-digital/', '/projetos/website-restaurante/', '/projetos/organizacao-pedidos/', '/projetos/processo-atendimento/', '/sobre/', '/contacto/', '/privacidade/', '/termos/', '/cookies/'];
  const falhas = {};
  for (const w of [360, 390, 412, 1280]) for (const p of paginas) {
    const f = document.createElement('iframe');
    f.style.cssText = `width:${w}px;height:700px;border:0;position:absolute;left:-9999px`;
    f.src = p + '?w=' + w; document.body.append(f);
    await new Promise((x) => (f.onload = x));
    const d = f.contentDocument, sw = d.documentElement.scrollWidth;
    if (sw > w) {
      const culpados = [...d.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > w + 1)
        .filter((e, _, a) => !a.some((o) => o !== e && e.contains(o))).slice(0, 3)
        .map((e) => e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ')[0] : ''));
      falhas[`${w}px ${p}`] = { scrollWidth: sw, culpados };
    }
    f.remove();
  }
  return Object.keys(falhas).length ? falhas : 'ok: nenhuma página passa da largura';
}
