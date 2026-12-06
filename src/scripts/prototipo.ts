// Seletor do protótipo (spec do picker, versão sem innerHTML: troca data-v e volta a montar).
const stage = document.getElementById('stage')!;
const picker = document.querySelector<HTMLElement>('.proto-picker')!;
const highlight = picker.querySelector<HTMLElement>('.proto-picker-highlight')!;
const items = [...picker.querySelectorAll<HTMLElement>('.proto-picker-item:not(.proto-picker-replay)')];
const replay = picker.querySelector('.proto-picker-replay');
let current = 0;
const moveHighlight = () => { const el = items[current]; highlight.style.width = el.offsetWidth + 'px'; highlight.style.transform = `translateX(${el.offsetLeft}px)`; };
const mount = (i: number) => { stage.removeAttribute('data-v'); void stage.offsetWidth; requestAnimationFrame(() => stage.setAttribute('data-v', String(i + 1))); };
function setActive(i: number) {
  if (i < 0 || i >= items.length) return;
  current = i;
  items.forEach((el, j) => { el.toggleAttribute('data-active', j === i); j === i ? el.setAttribute('aria-current', 'true') : el.removeAttribute('aria-current'); });
  moveHighlight();
  const url = new URL(location.href); url.searchParams.set('v', String(i + 1)); history.replaceState(null, '', url);
  mount(i);
}
items.forEach((el, i) => el.addEventListener('click', () => setActive(i)));
replay?.addEventListener('click', () => mount(current));
addEventListener('resize', moveHighlight);
document.addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= items.length) setActive(n - 1);
  else if (e.key === 'ArrowRight') setActive((current + 1) % items.length);
  else if (e.key === 'ArrowLeft') setActive((current - 1 + items.length) % items.length);
  else if (e.key === 'r' || e.key === 'R') mount(current);
});
const pedido = parseInt(new URLSearchParams(location.search).get('v') ?? '', 10);
setActive(pedido >= 1 && pedido <= items.length ? pedido - 1 : 0);
requestAnimationFrame(() => requestAnimationFrame(() => picker.setAttribute('data-ready', '')));
