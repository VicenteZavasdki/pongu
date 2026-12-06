// Formulário progressivo: um passo de cada vez. Sem JS, todos os passos ficam visíveis e o form faz POST normal.
const f = document.querySelector<HTMLFormElement>('#contacto');

if (f) {
  const PASSOS = ['nome', 'negocio', 'areas', 'meio', 'contacto', 'mensagem', 'resumo'] as const;
  type Passo = (typeof PASSOS)[number];
  const ROT_NEG: Record<string, string> = { restauracao: 'Restauração', comercio: 'Comércio', servicos: 'Serviços', outro: 'Outro' };
  const ROT_AREA: Record<string, string> = {
    presenca: 'Presença online e website', comunicacao: 'Comunicação com clientes', reservas: 'Reservas e encomendas',
    organizacao: 'Organização do negócio', processos: 'Processos e automação', 'nao-sei': 'Ainda não sei. Preciso de ajuda a identificar.',
  };
  const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const $ = <T extends Element>(s: string) => f.querySelector<T>(s)!;
  const sec = (p: string) => $<HTMLElement>(`section[data-passo="${p}"]`);
  const estado = $<HTMLElement>('#estado');
  const prog = $<HTMLElement>('#progresso');
  const avancar = $<HTMLButtonElement>('[data-avancar]');
  const voltar = $<HTMLButtonElement>('[data-voltar]');
  const enviar = $<HTMLButtonElement>('#enviar');
  const inNome = $<HTMLInputElement>('input[name=nome]');
  const inEmail = $<HTMLInputElement>('input[name=email]');
  const inTel = $<HTMLInputElement>('input[name=telefone]');
  const inMsg = $<HTMLTextAreaElement>('textarea[name=mensagem]');
  const inT = $<HTMLInputElement>('input[name=t]');
  const inicio = Date.now();
  let i = 0;
  let aEnviar = false;
  let voltarAoResumo = false;

  f.classList.add('js');
  prog.hidden = false;
  inT.value = '0';

  const val = (n: string) => (f.querySelector<HTMLInputElement>(`input[name=${n}]:checked`)?.value ?? '');
  const areas = () => [...f.querySelectorAll<HTMLInputElement>('input[name=areas]:checked')].map((x) => x.value);
  const meio = () => val('meio');

  function erro(campo: string, msg: string, alvo?: HTMLElement | null) {
    const e = f!.querySelector<HTMLElement>(`[data-erro="${campo}"]`);
    if (e) e.textContent = msg;
    const el = alvo ?? null;
    if (el) msg ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid');
    return !msg;
  }
  const limpaErros = () => f.querySelectorAll<HTMLElement>('[data-erro]').forEach((e) => (e.textContent = ''));

  function valida(p: Passo, mostrar = true): boolean {
    let m = '';
    let alvo: HTMLElement | null = null;
    let campo: string = p;
    if (p === 'nome') { alvo = inNome; const v = inNome.value.trim(); m = !v ? 'Escreva o seu nome.' : v.length > 80 ? 'O nome tem no máximo 80 caracteres.' : ''; }
    if (p === 'negocio' && !val('negocio')) m = 'Escolha o tipo de negócio.';
    if (p === 'areas' && !areas().length) m = 'Escolha pelo menos uma opção.';
    if (p === 'meio' && !meio()) m = 'Escolha como prefere ser contactado.';
    if (p === 'contacto') {
      if (meio() === 'email') { campo = 'email'; alvo = inEmail; const v = inEmail.value.trim(); m = !v ? 'Escreva o seu email.' : RE_EMAIL.test(v) ? '' : 'Este email não parece válido. Confirme, por exemplo: nome@exemplo.pt'; }
      else { campo = 'telefone'; alvo = inTel; const v = inTel.value.trim(); const d = v.replace(/\D/g, ''); m = !v ? 'Escreva o seu telefone.' : /^\+?[\d\s]+$/.test(v) && d.length >= 9 && d.length <= 15 ? '' : 'Este número não parece válido. Use 9 a 15 dígitos, por exemplo: 912 345 678'; }
    }
    if (mostrar) erro(campo, m, alvo);
    return !m;
  }

  function abreCampo(foco: boolean) {
    const m = meio() || 'email';
    f!.querySelectorAll<HTMLElement>('.campo').forEach((c) => c.classList.toggle('aberto', c.dataset.campo === m));
    erro(m === 'email' ? 'telefone' : 'email', '', m === 'email' ? inTel : inEmail);
    if (foco) (m === 'email' ? inEmail : inTel).focus({ preventScroll: true });
  }

  function resumo() {
    const dl = $<HTMLElement>('#resumo');
    const contacto = meio() === 'email' ? inEmail.value.trim() : inTel.value.trim();
    const linhas: [string, string, Passo][] = [
      ['Nome', inNome.value.trim(), 'nome'],
      ['Negócio', ROT_NEG[val('negocio')] ?? '', 'negocio'],
      ['A melhorar', areas().map((a) => ROT_AREA[a]).join(' · '), 'areas'],
      [meio() === 'email' ? 'Email' : 'Telefone', contacto, 'contacto'],
      ['Mensagem', inMsg.value.trim() || '—', 'mensagem'],
    ];
    dl.replaceChildren(...linhas.map(([k, v, p]) => {
      const d = document.createElement('div');
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      const b = document.createElement('button'); b.type = 'button'; b.dataset.editar = p; b.textContent = 'Editar';
      b.setAttribute('aria-label', `Editar ${k.toLowerCase()}`);
      d.append(dt, dd, b);
      return d;
    }));
  }

  function mostra(n: number, foco = true) {
    const ant = i;
    i = Math.max(0, Math.min(PASSOS.length - 1, n));
    f!.classList.toggle('recua', i < ant);
    f!.querySelectorAll<HTMLElement>('section[data-passo]').forEach((s) => s.removeAttribute('data-ativo'));
    const p = PASSOS[i];
    const s = sec(p);
    s.setAttribute('data-ativo', '');
    if (p === 'contacto') abreCampo(false);
    if (p === 'resumo') resumo();
    voltar.hidden = i === 0;
    avancar.hidden = p === 'resumo';
    enviar.hidden = p !== 'resumo';
    avancar.querySelector('span')!.textContent = p === 'mensagem' && !inMsg.value.trim() ? 'Saltar' : voltarAoResumo ? 'Guardar' : 'Continuar';
    prog.setAttribute('aria-valuenow', String(i + 1));
    prog.setAttribute('aria-valuetext', `Passo ${i + 1} de ${PASSOS.length}`);
    prog.style.setProperty('--p', String((i + 1) / PASSOS.length));
    estado.textContent = '';
    estado.className = 'estado';
    if (!foco) return;
    const alvo =
      p === 'nome' ? inNome :
      p === 'contacto' ? (meio() === 'email' ? inEmail : inTel) :
      p === 'mensagem' ? inMsg :
      p === 'resumo' ? s.querySelector<HTMLElement>('h2') :
      (s.querySelector<HTMLInputElement>('input:checked') ?? s.querySelector<HTMLInputElement>('input'));
    if (alvo === s.querySelector('h2')) alvo?.setAttribute('tabindex', '-1');
    alvo?.focus({ preventScroll: true });
    const r = f!.getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight * 0.6) f!.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function seguinte() {
    const p = PASSOS[i];
    if (!valida(p)) {
      const inv = sec(p).querySelector<HTMLElement>('[aria-invalid=true]') ?? sec(p).querySelector<HTMLElement>('input');
      inv?.focus();
      return;
    }
    if (voltarAoResumo && p !== 'meio') { voltarAoResumo = false; mostra(PASSOS.indexOf('resumo')); return; }
    if (voltarAoResumo && p === 'meio') { mostra(PASSOS.indexOf('contacto')); return; }
    mostra(i + 1);
  }

  avancar.addEventListener('click', seguinte);
  voltar.addEventListener('click', () => { voltarAoResumo = false; mostra(i - 1); });

  f.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-editar]');
    if (!b) return;
    voltarAoResumo = true;
    mostra(PASSOS.indexOf(b.dataset.editar as Passo));
  });

  // Enter avança quando o passo é válido (textarea mantém Enter para nova linha).
  f.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing || e.shiftKey) return;
    const t = e.target as HTMLElement;
    if (t instanceof HTMLTextAreaElement || t instanceof HTMLButtonElement || t instanceof HTMLAnchorElement) return;
    e.preventDefault();
    if (PASSOS[i] === 'resumo') f.requestSubmit(enviar);
    else seguinte();
  });

  // Validação discreta: limpa o erro assim que o valor passa a ser válido; nunca avança sozinho.
  f.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name === 'areas') {
      const so = t.value === 'nao-sei';
      if (t.checked) f.querySelectorAll<HTMLInputElement>('input[name=areas]').forEach((x) => { if ((x.value === 'nao-sei') !== so) x.checked = false; });
    }
    if (t.name === 'meio') abreCampo(false);
    if (t.name === 'mensagem') avancar.querySelector('span')!.textContent = !inMsg.value.trim() ? 'Saltar' : voltarAoResumo ? 'Guardar' : 'Continuar';
    const p = PASSOS[i];
    const errEl = sec(p).querySelector<HTMLElement>('[data-erro]:not(:empty)');
    if (errEl && valida(p, false)) valida(p);
  });

  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (aEnviar) return;
    for (const p of PASSOS) if (!valida(p)) { voltarAoResumo = true; mostra(PASSOS.indexOf(p)); return; }
    aEnviar = true;
    enviar.disabled = true;
    enviar.setAttribute('aria-busy', 'true');
    enviar.querySelector('span')!.textContent = 'A enviar…';
    estado.className = 'estado';
    estado.textContent = 'A enviar o seu pedido…';
    const corpo = {
      nome: inNome.value.trim(),
      negocio: val('negocio'),
      areas: areas(),
      meio: meio(),
      contacto: meio() === 'email' ? inEmail.value.trim() : inTel.value.trim(),
      mensagem: inMsg.value.trim(),
      website: $<HTMLInputElement>('input[name=website]').value,
      t: Date.now() - inicio,
    };
    try {
      const r = await fetch('/api/contacto', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(corpo) });
      const j = await r.json().catch(() => ({ ok: false }));
      if (!r.ok || j?.ok !== true) {
        if (j?.erro === 'validacao' && j.campo) {
          const p = (j.campo === 'email' || j.campo === 'telefone' ? 'contacto' : j.campo) as Passo;
          if (PASSOS.includes(p)) { voltarAoResumo = true; mostra(PASSOS.indexOf(p)); valida(p); }
        }
        throw new Error(j?.erro || String(r.status));
      }
      limpaErros();
      f.querySelector('.palco')!.querySelectorAll<HTMLElement>('section[data-passo]').forEach((s) => s.removeAttribute('data-ativo'));
      const feito = sec('feito');
      feito.hidden = false;
      feito.setAttribute('data-ativo', '');
      f.querySelector<HTMLElement>('.acoes')!.hidden = true;
      prog.setAttribute('aria-valuenow', String(PASSOS.length));
      prog.style.setProperty('--p', '1');
      estado.textContent = '';
      feito.focus();
    } catch (err) {
      const em = f.dataset.email ?? 'ola@pongu.pt';
      estado.className = 'estado erro-envio';
      const cod = String((err as Error).message);
      const msg = cod === 'limite'
        ? 'Recebemos vários pedidos seguidos. Tente de novo daqui a uns minutos ou escreva para '
        : cod === 'validacao'
        ? 'Há um dado que não conseguimos validar. Reveja as respostas e tente novamente. As suas respostas foram mantidas. '
        : 'Não foi possível enviar o pedido agora. As suas respostas foram mantidas: pode tentar novamente ou escrever-nos para ';
      estado.textContent = msg;
      const a = document.createElement('a');
      a.href = `mailto:${em}`;
      a.textContent = em;
      estado.append(a, '.');
      estado.focus();
    } finally {
      aEnviar = false;
      enviar.disabled = false;
      enviar.removeAttribute('aria-busy');
      enviar.querySelector('span')!.textContent = 'Enviar pedido à PONGU';
    }
  });

  mostra(0, false);

  // Regresso do envio sem JS (303 para /contacto/?enviado=1 ou ?erro=1).
  const q = new URLSearchParams(location.search);
  if (q.has('enviado')) {
    f.querySelectorAll<HTMLElement>('section[data-passo]').forEach((s) => s.removeAttribute('data-ativo'));
    const feito = sec('feito');
    feito.hidden = false;
    feito.setAttribute('data-ativo', '');
    f.querySelector<HTMLElement>('.acoes')!.hidden = true;
    prog.style.setProperty('--p', '1');
    feito.focus({ preventScroll: true });
  } else if (q.has('erro')) {
    const em = f.dataset.email ?? 'ola@pongu.pt';
    estado.className = 'estado erro-envio';
    estado.textContent = 'Não foi possível enviar o pedido. Tente novamente ou escreva-nos para ';
    const a = document.createElement('a'); a.href = `mailto:${em}`; a.textContent = em;
    estado.append(a, '.');
  }
}
