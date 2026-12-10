// Interruptor da Tasca do Exemplo: Antes / Com a Pongu, por toque ou a deslizar a ficha.
const fig = document.querySelector<HTMLElement>('.ficha');
const seg = fig?.querySelector<HTMLElement>('.seg');
const pilha = fig?.querySelector<HTMLElement>('.pilha');
if (fig && seg && pilha) {
  const pill = seg.querySelector<HTMLElement>('i')!;
  const antes = fig.querySelector('.antes')!, depois = fig.querySelector<HTMLElement>('.depois')!;
  const set = (e: string) => {
    fig.dataset.estado = e;
    depois.style.clipPath = '';
    seg.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ir === e)));
    antes.setAttribute('aria-hidden', String(e !== 'antes'));
    depois.setAttribute('aria-hidden', String(e !== 'depois'));
    const b = seg.querySelector<HTMLElement>(`[data-ir=${e}]`)!;
    pill.style.width = b.offsetWidth + 'px';
    pill.style.transform = `translateX(${b.offsetLeft - 4}px)`;
  };
  seg.removeAttribute('data-espera');
  seg.querySelectorAll<HTMLButtonElement>('button').forEach((b) => b.addEventListener('click', () => set(b.dataset.ir!)));
  // posição inicial sem animar; volta a medir quando a fonte carrega ou a largura muda
  const medir = () => { pill.classList.add('sem'); set(fig.dataset.estado || 'antes'); pill.offsetWidth; pill.classList.remove('sem'); };
  medir();
  document.fonts?.ready.then(medir);
  let rq = 0;
  addEventListener('resize', () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; medir(); }); });

  // Gesto: enquanto o dedo está em baixo, o corte segue o dedo 1:1 (sem transição).
  // Ao largar: decide por distância (metade) ou velocidade (piparote), e a transição CSS termina.
  let id: number | null = null, x0 = 0, y0 = 0, t0 = 0, w = 1, p0 = 0, p = 0, lastX = 0, lastT = 0, v = 0, preso = false;
  const corte = (q: number) => { depois.style.clipPath = `inset(0 0 0 ${(1 - q) * 100}% round 16px)`; };
  pilha.addEventListener('pointerdown', (e) => {
    if (id !== null || (e.pointerType === 'mouse' && e.button !== 0)) return; // ignora 2.º dedo
    id = e.pointerId; x0 = lastX = e.clientX; y0 = e.clientY; t0 = lastT = e.timeStamp; v = 0; preso = false;
    w = pilha.offsetWidth; p0 = p = fig.dataset.estado === 'depois' ? 1 : 0;
  });
  pilha.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (!preso) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) { id = null; return; } // é scroll vertical: larga
      preso = true; fig.dataset.arrasto = ''; try { pilha.setPointerCapture(e.pointerId); } catch {}
    }
    const q = p0 - dx / w;
    p = Math.min(1, Math.max(0, q)); // o corte satura nas pontas
    corte(p);
    const dt = e.timeStamp - lastT;
    if (dt > 0) v = (e.clientX - lastX) / dt;
    lastX = e.clientX; lastT = e.timeStamp;
  });
  const largar = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = null;
    if (!preso) return;
    const rapido = Math.abs(v) > 0.11 && e.timeStamp - lastT < 80;
    const alvo = rapido ? (v < 0 ? 'depois' : 'antes') : p > 0.5 ? 'depois' : 'antes';
    delete fig.dataset.arrasto;
    corte(p); depois.offsetWidth; // parte de onde o dedo ficou
    set(alvo);
  };
  pilha.addEventListener('pointerup', largar);
  pilha.addEventListener('pointercancel', largar);
}
