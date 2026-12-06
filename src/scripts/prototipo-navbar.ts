// Protótipo navbar: indicador deslizante (1 e 2), esconder ao descer (3) e o seletor.
function indicador(ul: HTMLElement) {
  const ind = ul.querySelector<HTMLElement>('.ind')!;
  const atual = ul.querySelector<HTMLElement>('a[aria-current]');
  const ir = (a: HTMLElement | null) => {
    if (!a) { ind.style.opacity = '0'; return; }
    ind.style.opacity = '1';
    ind.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth})`;
  };
  ul.querySelectorAll<HTMLElement>('a').forEach((a) => { a.addEventListener('pointerenter', () => ir(a)); a.addEventListener('focus', () => ir(a)); });
  ul.addEventListener('pointerleave', () => ir(atual));
  ul.addEventListener('focusout', (e) => { if (!ul.contains(e.relatedTarget as Node)) ir(atual); });
  return () => { ind.style.transition = 'none'; ir(atual); void ind.offsetWidth; ind.style.transition = ''; };
}
const repor = [...document.querySelectorAll<HTMLElement>('[data-indicador]')].map(indicador);
const nv3 = document.querySelector<HTMLElement>('[data-esconde]')!;
let ultimo = scrollY;
addEventListener('scroll', () => { const y = scrollY; nv3.classList.toggle('fora', y > ultimo && y > 120); ultimo = y; }, { passive: true });

const stage = document.getElementById('stage')!;
const picker = document.querySelector<HTMLElement>('.proto-picker')!;
const highlight = picker.querySelector<HTMLElement>('.proto-picker-highlight')!;
const items = [...picker.querySelectorAll<HTMLElement>('.proto-picker-item:not(.proto-picker-replay)')];
const replay = picker.querySelector('.proto-picker-replay');
let current = 0;
const moveHighlight = () => { const e = items[current]; highlight.style.width = e.offsetWidth + 'px'; highlight.style.transform = `translateX(${e.offsetLeft}px)`; };
const mount = (i: number) => { stage.setAttribute('data-v', String(i + 1)); scrollTo({ top: 0, behavior: 'instant' }); nv3.classList.remove('fora'); document.querySelectorAll('.nv details').forEach((d) => d.removeAttribute('open')); requestAnimationFrame(() => repor.forEach((r) => r())); };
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
addEventListener('resize', () => { moveHighlight(); repor.forEach((r) => r()); });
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
