import { negocios, areas as AREAS_OPC, zonas, prazos, origens, RE_EMAIL, PASSOS, lerLink, contador, type Passo } from '../data/contacto';
// Formulário progressivo: um passo de cada vez. Sem JS, todos os passos ficam visíveis e o form faz POST normal.
const f = document.querySelector<HTMLFormElement>('#contacto');

if (f) {
  const ROT_NEG: Record<string, string> = Object.fromEntries(negocios.map(([v, t]) => [v, t]));
  const ROT_AREA: Record<string, string> = Object.fromEntries(AREAS_OPC);
  const ROT_ZONA: Record<string, string> = Object.fromEntries(zonas);
  const ROT_PRAZO: Record<string, string> = Object.fromEntries(prazos);
  const ROT_ORIGEM: Record<string, string> = Object.fromEntries(origens);

  const $ = <T extends Element>(s: string) => f.querySelector<T>(s)!;
  const sec = (p: string) => $<HTMLElement>(`section[data-passo="${p}"]`);
  const estado = $<HTMLElement>('#estado');
  const prog = $<HTMLElement>('#progresso');
  const avancar = $<HTMLButtonElement>('[data-avancar]');
  const voltar = $<HTMLButtonElement>('[data-voltar]');
  const enviar = $<HTMLButtonElement>('#enviar');
  const inNome = $<HTMLInputElement>('input[name=nome]');
  const inNegNome = $<HTMLInputElement>('input[name=nomeNegocio]');
  const inEmail = $<HTMLInputElement>('input[name=email]');
  const inTel = $<HTMLInputElement>('input[name=telefone]');
  const inMsg = $<HTMLTextAreaElement>('textarea[name=mensagem]');
  const inT = $<HTMLInputElement>('input[name=t]');
  const inicio = Date.now();
  let i = 0;
  let aEnviar = false;
  let campanha = ''; // vem do link, nunca é mostrada
  let voltarAoResumo = false;
  // Passos que não se perguntam porque o link já trouxe a resposta (?negocio=). O envio valida-os na mesma.
  let saltados: Passo[] = [];
  const visiveis = () => PASSOS.filter((p) => !saltados.includes(p));

  clearTimeout(Number(f.dataset.t)); // o script carregou: cancela o regresso ao modo simples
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
    if (p === 'nome') {
      alvo = inNome; const v = inNome.value.trim();
      m = !v ? 'Escreva o seu nome.' : v.length > 80 ? 'O nome tem no máximo 80 caracteres.' : '';
      const m2 = inNegNome.value.trim().length > 80 ? 'O nome do negócio tem no máximo 80 caracteres.' : '';
      if (mostrar) erro('nomeNegocio', m2, inNegNome);
      if (m2) { if (mostrar) erro('nome', m, alvo); return false; }
    }
    if (p === 'negocio' && !val('negocio')) m = 'Escolha o tipo de negócio.';
    if (p === 'areas' && !areas().length) m = 'Escolha pelo menos uma opção.';
    if (p === 'zona' && !val('zona')) m = 'Escolha onde fica o seu negócio.';
    if (p === 'prazo' && !val('prazo')) m = 'Escolha para quando precisa.';
    if (p === 'contacto') {
      const sem = !meio();
      if (mostrar) erro('meio', sem ? 'Escolha como prefere ser contactado.' : '');
      if (sem) return false;
      if (meio() === 'email') { campo = 'email'; alvo = inEmail; const v = inEmail.value.trim(); m = !v ? 'Escreva o seu email.' : RE_EMAIL.test(v) ? '' : 'Este email não parece válido. Confirme, por exemplo: nome@exemplo.pt'; }
      else { campo = 'telefone'; alvo = inTel; const v = inTel.value.trim(); const d = v.replace(/\D/g, ''); m = !v ? 'Escreva o seu telefone.' : /^\+?[\d\s]+$/.test(v) && d.length >= 9 && d.length <= 15 ? '' : 'Este número não parece válido. Use 9 a 15 dígitos, por exemplo: 912 345 678'; }
    }
    if (p === 'extra') { campo = 'mensagem'; alvo = inMsg; m = inMsg.value.trim().length > 2000 ? 'A mensagem tem no máximo 2000 caracteres.' : ''; }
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
      ['Tipo de negócio', ROT_NEG[val('negocio')] ?? '', 'negocio'],
      ['A melhorar', areas().map((a) => ROT_AREA[a]).join(' · '), 'areas'],
      ['Onde fica', ROT_ZONA[val('zona')] ?? '', 'zona'],
      ['Para quando', ROT_PRAZO[val('prazo')] ?? '', 'prazo'],
      ['Nome', inNome.value.trim(), 'nome'],
      ['Nome do negócio', inNegNome.value.trim() || 'Não indicado', 'nome'],
      [meio() === 'email' ? 'Email' : 'Telefone', contacto, 'contacto'],
      ['Como nos conheceu', ROT_ORIGEM[val('origem')] ?? 'Não indicado', 'extra'],
      ['Mensagem', inMsg.value.trim() || 'Sem mensagem', 'extra'],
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

  const textoAvancar = () => {
    const vazio = PASSOS[i] === 'extra' && !val('origem') && !inMsg.value.trim();
    avancar.querySelector('span')!.textContent = vazio ? 'Saltar' : voltarAoResumo ? 'Guardar' : 'Continuar';
  };

  function mostra(n: number, foco = true) {
    const ant = i;
    i = Math.max(0, Math.min(PASSOS.length - 1, n));
    f!.classList.toggle('recua', i < ant);
    f!.querySelectorAll<HTMLElement>('section[data-passo]').forEach((s) => s.removeAttribute('data-ativo'));
    const p = PASSOS[i];
    const s = sec(p);
    s.setAttribute('data-ativo', '');
    f!.querySelectorAll<HTMLElement>('[data-n]').forEach((e) => { e.textContent = ''; e.hidden = true; });
    const c = contador(p, saltados);
    const nEl = s.querySelector<HTMLElement>('[data-n]');
    if (c && nEl) { nEl.textContent = `Pergunta ${c.x} de ${c.n}`; nEl.hidden = false; }
    if (p === 'contacto') abreCampo(false);
    if (p === 'resumo') resumo();
    const vis = visiveis();
    const pos = Math.max(1, vis.indexOf(p) + 1);
    voltar.hidden = i <= PASSOS.indexOf(vis[0]);
    avancar.hidden = p === 'resumo';
    enviar.hidden = p !== 'resumo';
    textoAvancar();
    prog.setAttribute('aria-valuemax', String(vis.length));
    prog.setAttribute('aria-valuenow', String(pos));
    prog.setAttribute('aria-valuetext', p === 'resumo' ? 'Confirme o seu pedido' : c ? `Pergunta ${c.x} de ${c.n}` : `Passo ${pos} de ${vis.length}`);
    prog.style.setProperty('--p', String(pos / vis.length));
    estado.textContent = '';
    estado.className = 'estado';
    guardar();
    if (!foco) return;
    const alvo =
      p === 'nome' ? inNome :
      p === 'contacto' ? (meio() ? (meio() === 'email' ? inEmail : inTel) : s.querySelector<HTMLInputElement>('input[name=meio]')) :
      p === 'extra' ? (inMsg.value.trim() ? inMsg : (s.querySelector<HTMLInputElement>('input[name=origem]:checked') ?? s.querySelector<HTMLInputElement>('input[name=origem]'))) :
      p === 'resumo' ? s.querySelector<HTMLElement>('h2') :
      (s.querySelector<HTMLInputElement>('input:checked') ?? s.querySelector<HTMLInputElement>('input'));
    if (alvo === s.querySelector('h2')) alvo?.setAttribute('tabindex', '-1');
    alvo?.focus({ preventScroll: true });
    const r = f!.getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight * 0.6) f!.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  // Vizinho visível do passo atual (um passo saltado aberto a partir do resumo volta ao resumo, não passa por aqui).
  const vizinho = (d: 1 | -1) => {
    for (let k = i + d; k >= 0 && k < PASSOS.length; k += d) if (!saltados.includes(PASSOS[k])) return k;
    return i;
  };

  function seguinte() {
    const p = PASSOS[i];
    if (!valida(p)) {
      const inv = sec(p).querySelector<HTMLElement>('[aria-invalid=true]') ?? sec(p).querySelector<HTMLElement>('input');
      inv?.focus();
      return;
    }
    if (voltarAoResumo) { voltarAoResumo = false; mostra(PASSOS.indexOf('resumo')); return; }
    mostra(vizinho(1));
  }

  avancar.addEventListener('click', seguinte);
  voltar.addEventListener('click', () => { voltarAoResumo = false; mostra(vizinho(-1)); });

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
    if (t.name === 'mensagem' || t.name === 'origem') textoAvancar();
    const p = PASSOS[i];
    const errEl = sec(p).querySelector<HTMLElement>('[data-erro]:not(:empty)');
    if (errEl && valida(p, false)) valida(p);
  });

  // F7: respostas em sessionStorage (só neste separador, 2 h, apagadas ao enviar). Tudo em try/catch: com o armazenamento bloqueado o formulário funciona na mesma.
  const CHAVE = 'pongu:contacto:v1';
  const TTL = 2 * 60 * 60 * 1000;
  const CAMPOS = ['nome', 'nomeNegocio', 'email', 'telefone', 'mensagem'] as const;
  const RADIOS = ['negocio', 'zona', 'prazo', 'meio', 'origem'] as const;
  let pronto = false;
  let enviado = false;
  let tg: ReturnType<typeof setTimeout> | undefined;
  function guardar() {
    if (!pronto || enviado) return;
    try {
      const d: Record<string, unknown> = { areas: areas() };
      for (const n of RADIOS) d[n] = val(n);
      for (const n of CAMPOS) d[n] = (f!.elements.namedItem(n) as HTMLInputElement).value;
      sessionStorage.setItem(CHAVE, JSON.stringify({ ts: Date.now(), i, d }));
    } catch { /* armazenamento indisponível */ }
  }
  const guardarDepois = () => { clearTimeout(tg); tg = setTimeout(guardar, 300); };
  function limpar() {
    enviado = true;
    clearTimeout(tg);
    try { sessionStorage.removeItem(CHAVE); } catch { /* idem */ }
  }
  const marca = (n: string, v: unknown) => f!.querySelectorAll<HTMLInputElement>(`input[name=${n}]`).forEach((x) => { x.checked = Array.isArray(v) ? v.includes(x.value) : x.value === v; });
  function restaurar(): number {
    try {
      const bruto = sessionStorage.getItem(CHAVE);
      if (!bruto) return 0;
      const s = JSON.parse(bruto);
      if (!s || typeof s.ts !== 'number' || Date.now() - s.ts > TTL || typeof s.d !== 'object' || !s.d) { sessionStorage.removeItem(CHAVE); return 0; }
      marca('areas', s.d.areas);
      for (const n of RADIOS) marca(n, s.d[n]);
      for (const n of CAMPOS) if (typeof s.d[n] === 'string') (f!.elements.namedItem(n) as HTMLInputElement).value = s.d[n].slice(0, n === 'mensagem' ? 2000 : 160);
      return Number.isInteger(s.i) ? s.i : 0;
    } catch { return 0; }
  }
  f.addEventListener('input', guardarDepois);
  f.addEventListener('change', guardarDepois);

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
      nomeNegocio: inNegNome.value.trim(),
      negocio: val('negocio'),
      areas: areas(),
      zona: val('zona'),
      prazo: val('prazo'),
      meio: meio(),
      contacto: meio() === 'email' ? inEmail.value.trim() : inTel.value.trim(),
      origem: val('origem'),
      campanha,
      mensagem: inMsg.value.trim(),
      website: $<HTMLInputElement>('input[name=website]').value,
      t: Date.now() - inicio,
    };
    try {
      const r = await fetch('/api/contacto', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(corpo) });
      const j = await r.json().catch(() => ({ ok: false }));
      if (!r.ok || j?.ok !== true) {
        if (j?.erro === 'validacao' && j.campo) {
          const MAPA: Record<string, Passo> = { email: 'contacto', telefone: 'contacto', contacto: 'contacto', meio: 'contacto', nomeNegocio: 'nome', origem: 'extra', mensagem: 'extra' };
          const p = (MAPA[j.campo] ?? j.campo) as Passo;
          if (PASSOS.includes(p)) { voltarAoResumo = true; mostra(PASSOS.indexOf(p)); valida(p); }
        }
        throw new Error(j?.erro || String(r.status));
      }
      limpar();
      limpaErros();
      mostraFeito({ nome: corpo.nome, meio: corpo.meio, email: corpo.contacto, prazo: corpo.prazo, negocio: corpo.negocio, confirmacao: j.confirmacao === true });
    } catch (err) {
      const em = f.dataset.email ?? 'ola@pongu.pt';
      estado.className = 'estado erro-envio';
      const cod = String((err as Error).message);
      const msg = cod === 'limite'
        ? 'Recebemos vários pedidos seguidos. Tente de novo daqui a uns minutos ou escreva para '
        : cod === 'validacao'
        ? 'Há um dado que não conseguimos validar. Reveja as respostas e tente novamente (foram mantidas) ou escreva-nos para '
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
      enviar.querySelector('span')!.textContent = 'Enviar pedido';
    }
  });

  // Ecrã final (F10): um só passo seguinte. Sem dados (regresso de #enviado) fica o texto genérico do HTML.
  function mostraFeito(r?: { nome: string; meio: string; email: string; prazo: string; negocio: string; confirmacao: boolean }) {
    f!.querySelectorAll<HTMLElement>('section[data-passo]').forEach((s) => s.removeAttribute('data-ativo'));
    const feito = sec('feito');
    if (r) {
      const primeiro = r.nome.split(/\s+/)[0];
      feito.querySelector('[data-feito-texto]')!.textContent = `Obrigado${primeiro ? `, ${primeiro}` : ''}. Respondemos normalmente no próximo dia útil, ${r.meio === 'email' ? 'pelo meio que escolheu' : 'por telefone'}.`;
      const conf = feito.querySelector<HTMLElement>('[data-feito-conf]')!;
      conf.hidden = !r.confirmacao;
      conf.textContent = `Enviámos uma confirmação para ${r.email}. Se não a encontrar, veja a pasta de spam.`;
      const a = feito.querySelector<HTMLAnchorElement>('[data-feito-link]')!;
      if (r.prazo === 'ja') { a.href = f!.dataset.wa ?? '/contacto/'; a.rel = 'noopener'; a.textContent = `Se é urgente, escreva-nos por WhatsApp: ${f!.dataset.waTexto ?? ''}`; }
      else if (r.negocio === 'restauracao') { a.href = '/projetos/menu-digital/'; a.textContent = 'Enquanto espera, veja a Tasca do Exemplo, uma demonstração de menu digital.'; }
    }
    feito.hidden = false;
    feito.setAttribute('data-ativo', '');
    f!.querySelector<HTMLElement>('.acoes')!.hidden = true;
    prog.setAttribute('aria-valuenow', prog.getAttribute('aria-valuemax') ?? '8');
    prog.style.setProperty('--p', '1');
    estado.textContent = '';
    feito.focus({ preventScroll: !r });
  }

  // Regresso do envio sem JS (303 para /contacto/#enviado ou #erro).
  if (location.hash === '#enviado') {
    limpar();
    mostraFeito();
  } else {
    // Ordem: respostas guardadas, depois o link (o link ganha ao guardado).
    let alvo = restaurar();
    const lk = lerLink(location.search);
    if (lk.negocio) { marca('negocio', lk.negocio); saltados = ['negocio']; }
    if (lk.area) marca('areas', [lk.area]);
    if (lk.origem) marca('origem', lk.origem);
    campanha = lk.campanha ?? '';
    alvo = Math.max(0, Math.min(PASSOS.length - 1, alvo));
    alvo = Math.max(alvo, PASSOS.indexOf(visiveis()[0]));
    // Nunca abrir o resumo com respostas em falta: vai ao primeiro passo inválido.
    if (PASSOS[alvo] === 'resumo') alvo = PASSOS.findIndex((p) => !valida(p, false));
    if (alvo < 0) alvo = PASSOS.indexOf('resumo');
    pronto = true;
    mostra(alvo, false);
    if (location.hash === '#erro') {
      const em = f.dataset.email ?? 'ola@pongu.pt';
      estado.className = 'estado erro-envio';
      estado.textContent = 'Não foi possível enviar o pedido. Tente novamente ou escreva-nos para ';
      const a = document.createElement('a'); a.href = `mailto:${em}`; a.textContent = em;
      estado.append(a, '.');
    }
  }
}
