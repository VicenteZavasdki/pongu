// Protótipo do contacto: seletor (spec do picker) + espelho das respostas para as variantes Conversa e Dividido.
const stage = document.getElementById('stage')!;
const f = document.querySelector<HTMLFormElement>('#contacto')!;
const log = document.getElementById('log')!;
const espelho = document.getElementById('espelho')!;
const ordem = ['nome', 'negocio', 'areas', 'meio', 'contacto', 'mensagem', 'resumo'];
const perguntas: Record<string, string> = { nome: 'Antes de mais, como se chama?', negocio: 'Que tipo de negócio tem?', areas: 'O que gostaria de melhorar?', meio: 'Como prefere que o contactemos?', contacto: 'Onde o podemos contactar?', mensagem: 'Quer acrescentar alguma coisa?' };
const rotulos: Record<string, string> = { nome: 'Nome', negocio: 'Negócio', areas: 'Melhorar', meio: 'Contacto por', contacto: 'Contacto', mensagem: 'Mensagem' };
const txt = (sel: string) => [...f.querySelectorAll<HTMLInputElement>(sel)].filter((i) => i.checked).map((i) => i.closest('label')?.querySelector('b')?.textContent?.trim() ?? i.value).join(', ');
function resposta(p: string): string {
  if (p === 'nome') return (f.elements.namedItem('nome') as HTMLInputElement).value.trim();
  if (p === 'negocio') return txt('input[name=negocio]');
  if (p === 'areas') return txt('input[name=areas]');
  if (p === 'meio') return txt('input[name=meio]');
  if (p === 'contacto') { const m = (f.querySelector<HTMLInputElement>('input[name=meio]:checked')?.value) ?? 'email'; return (f.elements.namedItem(m === 'telefone' ? 'telefone' : 'email') as HTMLInputElement).value.trim(); }
  if (p === 'mensagem') return (f.elements.namedItem('mensagem') as HTMLTextAreaElement).value.trim();
  return '';
}
const vistos = new Set<string>();
const el = (tag: string, cls: string, t: string) => { const e = document.createElement(tag); e.className = cls; e.textContent = t; return e; };
function atualizar() {
  const ativo = f.querySelector<HTMLElement>('section[data-ativo]')?.dataset.passo ?? 'nome';
  const ate = ativo === 'feito' ? ordem.length : ordem.indexOf(ativo);
  log.replaceChildren();
  ordem.slice(0, Math.max(0, ate)).forEach((p) => {
    const r = resposta(p); if (!perguntas[p]) return;
    const novo = !vistos.has('log:' + p); vistos.add('log:' + p);
    log.append(el('p', 'p' + (novo ? ' novo' : ''), perguntas[p]), el('p', 'r' + (novo ? ' novo' : ''), r || '(sem resposta)'));
  });
  espelho.replaceChildren();
  Object.keys(rotulos).forEach((p) => {
    const r = resposta(p); if (!r) return;
    const k = 'esp:' + p; const novo = !vistos.has(k); vistos.add(k);
    const d = document.createElement('div'); if (novo) d.className = 'novo';
    d.append(el('dt', '', rotulos[p]), el('dd', '', r)); espelho.append(d);
  });
}
new MutationObserver(atualizar).observe(f, { subtree: true, attributes: true, attributeFilter: ['data-ativo'] });
f.addEventListener('change', atualizar);
f.addEventListener('focusout', atualizar);
atualizar();

// ---- picker
const picker = document.querySelector<HTMLElement>('.proto-picker')!;
const highlight = picker.querySelector<HTMLElement>('.proto-picker-highlight')!;
const items = [...picker.querySelectorAll<HTMLElement>('.proto-picker-item:not(.proto-picker-replay)')];
const replay = picker.querySelector('.proto-picker-replay');
let current = 0;
const moveHighlight = () => { const e = items[current]; highlight.style.width = e.offsetWidth + 'px'; highlight.style.transform = `translateX(${e.offsetLeft}px)`; };
const mount = (i: number) => { stage.removeAttribute('data-v'); vistos.clear(); void stage.offsetWidth; requestAnimationFrame(() => { stage.setAttribute('data-v', String(i + 1)); atualizar(); }); };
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
