// Mostra no talão o que foi escolhido; no telemóvel, uma barra acompanha a escolha.
const dores = document.querySelector<HTMLFieldSetElement>('#dores');
const lista = document.querySelector('#escolhidas');
const barra = document.querySelector<HTMLElement>('#barra');
if (dores && lista && barra) {
  let n = 0;
  const aVista = new Set<Element>();
  const mostrarBarra = () => { barra.hidden = n === 0 || aVista.size > 0; };
  const atualizar = () => {
    const escolhas = [...dores.querySelectorAll<HTMLInputElement>('input:checked')].map((i) => i.value);
    n = escolhas.length;
    document.querySelectorAll('.conta').forEach((c) => { c.textContent = String(n); });
    lista.replaceChildren(...(n ? escolhas : ['Nada escolhido ainda.']).map((e) => Object.assign(document.createElement('li'), { textContent: e })));
    mostrarBarra();
  };
  // A barra esconde-se quando o talão, a marcação ou o rodapé estão no ecrã.
  const olho = new IntersectionObserver((es) => {
    es.forEach((e) => (e.isIntersecting ? aVista.add(e.target) : aVista.delete(e.target)));
    mostrarBarra();
  });
  document.querySelectorAll('#talao, #contacto, .foot').forEach((el) => olho.observe(el));
  dores.addEventListener('change', atualizar);
  atualizar();
}
