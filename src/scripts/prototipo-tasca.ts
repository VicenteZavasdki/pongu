const fig = document.querySelector<HTMLElement>('.ficha')!;
const seg = fig.querySelector<HTMLElement>('.seg')!;
const pill = seg.querySelector<HTMLElement>('i')!;
const set = (e: 'antes' | 'depois') => {
  fig.dataset.estado = e;
  seg.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ir === e)));
  const b = seg.querySelector<HTMLElement>(`[data-ir=${e}]`)!;
  pill.style.width = b.offsetWidth + 'px'; pill.style.transform = `translateX(${b.offsetLeft - 3}px)`;
};
seg.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.addEventListener('click', () => set(b.dataset.ir as 'antes' | 'depois')));
fig.querySelector('[data-alterna]')!.addEventListener('click', () => set(fig.dataset.estado === 'depois' ? 'antes' : 'depois'));
const r = fig.querySelector<HTMLInputElement>('.comparar input')!;
const cartao = fig.querySelector<HTMLElement>('.cartao')!;
const corte = () => {
  fig.style.setProperty('--corte', r.value + '%');
  const cx = cartao.getBoundingClientRect().left + cartao.offsetWidth * Number(r.value) / 100;
  fig.querySelectorAll<HTMLElement>('.x').forEach((x) => {
    const b = x.getBoundingClientRect();
    const c = Math.max(0, Math.min(b.width, cx - b.left));
    x.style.setProperty('--c', c + 'px');
  });
};
addEventListener('resize', corte);
r.addEventListener('input', corte); corte();

const stage = document.getElementById('stage')!;
const picker = document.querySelector<HTMLElement>('.proto-picker')!;
const highlight = picker.querySelector<HTMLElement>('.proto-picker-highlight')!;
const items = [...picker.querySelectorAll<HTMLElement>('.proto-picker-item:not(.proto-picker-replay)')];
const replay = picker.querySelector('.proto-picker-replay');
let current = 0;
const moveHighlight = () => { const e = items[current]; highlight.style.width = e.offsetWidth + 'px'; highlight.style.transform = `translateX(${e.offsetLeft}px)`; };
const mount = (i: number) => { stage.setAttribute('data-v', String(i + 1)); fig.dataset.estado = 'antes'; r.value = '50'; corte(); requestAnimationFrame(() => set('antes')); };
function setActive(i: number) {
  if (i < 0 || i >= items.length) return;
  current = i;
  items.forEach((e, j) => { e.toggleAttribute('data-active', j === i); j === i ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'); });
  moveHighlight();
  const url = new URL(location.href); url.searchParams.set('v', String(i + 1)); history.replaceState(null, '', url);
  mount(i);
}
items.forEach((e, i) => e.addEventListener('click', () => setActive(i)));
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
