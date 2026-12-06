// Interruptor da Tasca do Exemplo: Antes / Com a Pongu.
const fig = document.querySelector<HTMLElement>('.ficha');
const seg = fig?.querySelector<HTMLElement>('.seg');
if (fig && seg) {
  const pill = seg.querySelector<HTMLElement>('i')!;
  const antes = fig.querySelector('.antes')!, depois = fig.querySelector('.depois')!;
  const set = (e: string) => {
    fig.dataset.estado = e;
    seg.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ir === e)));
    antes.setAttribute('aria-hidden', String(e !== 'antes'));
    depois.setAttribute('aria-hidden', String(e !== 'depois'));
    const b = seg.querySelector<HTMLElement>(`[data-ir=${e}]`)!;
    pill.style.width = b.offsetWidth + 'px';
    pill.style.transform = `translateX(${b.offsetLeft - 3}px)`;
  };
  seg.hidden = false;
  seg.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.addEventListener('click', () => set(b.dataset.ir!)));
  // posição inicial sem animar; volta a medir quando a fonte carrega ou a largura muda
  const medir = () => { pill.classList.add('sem'); set(fig.dataset.estado || 'antes'); pill.offsetWidth; pill.classList.remove('sem'); };
  medir();
  document.fonts?.ready.then(medir);
  addEventListener('resize', medir);
}
