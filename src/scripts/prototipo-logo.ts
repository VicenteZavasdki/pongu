// Seletor do protótipo de logo: preenche cada sítio com a variante escolhida.
const stage = document.getElementById('stage')!;
const icone: Record<number, string> = {
  1: '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="42" fill="none" stroke="currentColor" stroke-width="13"/><rect x="18" y="60" width="13" height="56" rx="6.5" fill="currentColor"/><circle cx="60" cy="60" r="13" fill="#FF5A1F"/></svg>',
  2: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-width="14"/><circle cx="50" cy="50" r="13" fill="#FF5A1F"/></svg>',
  3: '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" stroke-width="5"/><g transform="translate(22 22) scale(.64)"><circle cx="60" cy="60" r="42" fill="none" stroke="currentColor" stroke-width="13"/><rect x="18" y="60" width="13" height="56" rx="6.5" fill="currentColor"/><circle cx="60" cy="60" r="13" fill="#FF5A1F"/></g></svg>',
};
function render(v: number) {
  const t = document.getElementById('t' + v) as HTMLTemplateElement;
  stage.setAttribute('data-v', String(v));
  stage.querySelectorAll<HTMLElement>('[data-slot]').forEach((s) => s.replaceChildren(t.content.cloneNode(true)));
  stage.querySelectorAll<HTMLElement>('[data-ic]').forEach((s) => (s.innerHTML = icone[v]));
}
const picker = document.querySelector<HTMLElement>('.proto-picker')!;
const highlight = picker.querySelector<HTMLElement>('.proto-picker-highlight')!;
const items = [...picker.querySelectorAll<HTMLElement>('.proto-picker-item')];
let current = 0;
const moveHighlight = () => { const e = items[current]; highlight.style.width = e.offsetWidth + 'px'; highlight.style.transform = `translateX(${e.offsetLeft}px)`; };
function setActive(i: number) {
  if (i < 0 || i >= items.length) return;
  current = i;
  items.forEach((e, j) => { e.toggleAttribute('data-active', j === i); j === i ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'); });
  moveHighlight();
  const url = new URL(location.href); url.searchParams.set('v', String(i + 1)); history.replaceState(null, '', url);
  render(i + 1);
}
items.forEach((e, i) => e.addEventListener('click', () => setActive(i)));
addEventListener('resize', moveHighlight);
document.addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= items.length) setActive(n - 1);
  else if (e.key === 'ArrowRight') setActive((current + 1) % items.length);
  else if (e.key === 'ArrowLeft') setActive((current - 1 + items.length) % items.length);
});
const pedido = parseInt(new URLSearchParams(location.search).get('v') ?? '', 10);
setActive(pedido >= 1 && pedido <= items.length ? pedido - 1 : 0);
requestAnimationFrame(() => requestAnimationFrame(() => picker.setAttribute('data-ready', '')));
