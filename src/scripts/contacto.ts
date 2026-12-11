import { lerLink, negocios, areas as AREAS, zonas, prazos } from '../data/contacto';
// Contacto em frase: liga a ficha ao lado, guarda as respostas (sessionStorage, 2 h), envia JSON.
// Sem JS o formulário faz POST normal; nada aqui é necessário para enviar.
const f = document.querySelector<HTMLFormElement>('#contacto');
if (f) {
  const inicio = Date.now();
  const $ = <T extends Element>(s: string) => f.querySelector<T>(s)!;
  const ficha = document.querySelector<HTMLElement>('.ficha-p')!;
  const estado = $<HTMLElement>('#estado');
  const enviar = $<HTMLButtonElement>('#enviar');
  const contacto = $<HTMLInputElement>('#f-contacto');
  const meio = $<HTMLSelectElement>('#f-meio');
  const nome = (l: readonly (readonly string[])[], v: string) => l.find((x) => x[0] === v)?.[1] ?? '';
  const val = (n: string) => (f.elements.namedItem(n) as HTMLInputElement | HTMLSelectElement | null)?.value.trim() ?? '';
  const areas = () => [...f.querySelectorAll<HTMLInputElement>('input[name=areas]:checked')].map((i) => i.value);

  // email ou telefone: o mesmo campo muda de tipo e de teclado
  const trocaMeio = () => {
    const tel = meio.value === 'telefone';
    Object.assign(contacto, tel ? { type: 'tel', inputMode: 'tel', autocomplete: 'tel', placeholder: '912 345 678' } : { type: 'email', inputMode: 'email', autocomplete: 'email', placeholder: 'nome@exemplo.pt' });
  };
  meio.addEventListener('change', trocaMeio);

  // "Ainda não sei" exclui as outras áreas e vice-versa
  f.addEventListener('change', (e) => {
    const i = e.target as HTMLInputElement;
    if (i.name !== 'areas' || !i.checked) return;
    f.querySelectorAll<HTMLInputElement>('input[name=areas]').forEach((o) => { if (o !== i && (o.value === 'nao-sei' || i.value === 'nao-sei')) o.checked = false; });
  });

  // ficha: cada linha passa de "por preencher" a escrita à mão quando a resposta chega
  const escreve = (k: string, texto: string) => {
    const el = ficha.querySelector<HTMLElement>(`[data-f="${k}"]`);
    if (!el) return;
    const vazio = !texto;
    const antes = el.textContent;
    el.toggleAttribute('data-vazio', vazio);
    el.textContent = vazio ? (el.dataset.ph ??= antes ?? '') : texto;
    if (!vazio && antes !== texto) { el.classList.remove('acabou'); void el.offsetWidth; el.classList.add('acabou'); }
  };
  const obrigatorios = ['nome', 'negocio', 'zona', 'areas', 'prazo', 'contacto'];
  const atualiza = () => {
    ficha.querySelectorAll<HTMLElement>('[data-f]').forEach((el) => { el.dataset.ph ??= el.textContent ?? ''; });
    const n = val('nome'), nn = val('nomeNegocio');
    escreve('quem', nn || n);
    escreve('meta', [nome(negocios, val('negocio')), nome(zonas, val('zona')), nome(prazos, val('prazo'))].filter(Boolean).join(' · '));
    escreve('nome', n);
    escreve('areas', areas().map((a) => nome(AREAS, a)).join(', '));
    escreve('contacto', val('contacto') ? `${meio.value === 'email' ? 'Email' : 'Telefone'}: ${val('contacto')}` : '');
    const m = val('mensagem');
    ficha.querySelector<HTMLElement>('[data-msg]')!.hidden = !m;
    escreve('mensagem', m);
    const falta = obrigatorios.filter((k) => (k === 'areas' ? !areas().length : !val(k))).length;
    const fl = ficha.querySelector<HTMLElement>('#faltam')!;
    fl.hidden = falta === 0;
    fl.textContent = falta === 1 ? 'falta 1 resposta' : `faltam ${falta} respostas`;
    ficha.classList.toggle('pronta', falta === 0);
  };

  // guardar e repor (só neste separador; com armazenamento bloqueado funciona na mesma)
  const CHAVE = 'pongu-contacto', TTL = 2 * 60 * 60 * 1000;
  const guarda = () => {
    const d: Record<string, string | string[]> = {};
    for (const [k, v] of new FormData(f)) if (k !== 'website' && k !== 't') d[k] = k === 'areas' ? areas() : String(v);
    try { sessionStorage.setItem(CHAVE, JSON.stringify({ ts: Date.now(), d })); } catch { /* sem armazenamento */ }
  };
  const limpa = () => { try { sessionStorage.removeItem(CHAVE); } catch { /* idem */ } };
  const repoe = (k: string, v: string | string[]) => {
    if (k === 'areas') f.querySelectorAll<HTMLInputElement>('input[name=areas]').forEach((i) => { i.checked = ([] as string[]).concat(v).includes(i.value); });
    else { const el = f.elements.namedItem(k) as HTMLInputElement | HTMLSelectElement | null; if (el && typeof v === 'string') el.value = v; }
  };
  try {
    const s = JSON.parse(sessionStorage.getItem(CHAVE) ?? 'null');
    if (s && Date.now() - s.ts < TTL && s.d) for (const [k, v] of Object.entries(s.d)) repoe(k, v as string | string[]);
  } catch { /* ignora */ }
  // o link ganha ao guardado
  const lk = lerLink(location.search);
  if (lk.negocio) repoe('negocio', lk.negocio);
  if (lk.area) repoe('areas', [lk.area]);
  if (lk.origem) repoe('origem', lk.origem);
  trocaMeio();
  atualiza();
  f.addEventListener('input', () => { atualiza(); guarda(); });
  f.addEventListener('change', () => { atualiza(); guarda(); });

  if (location.hash === '#enviado') limpa();

  let aEnviar = false;
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (aEnviar) return;
    if (!f.reportValidity()) return;
    if (!areas().length) { estado.className = 'estado erro'; estado.textContent = 'Escolha pelo menos uma coisa que gostava de melhorar.'; f.querySelector<HTMLInputElement>('input[name=areas]')!.focus(); return; }
    aEnviar = true;
    enviar.disabled = true;
    enviar.setAttribute('aria-busy', 'true');
    estado.className = 'estado';
    estado.textContent = 'A enviar…';
    const corpo = {
      nome: val('nome'), nomeNegocio: val('nomeNegocio'), negocio: val('negocio'), areas: areas(), zona: val('zona'), prazo: val('prazo'),
      meio: meio.value, contacto: val('contacto'), origem: val('origem'), mensagem: val('mensagem'),
      website: val('website'), t: Date.now() - inicio,
    };
    try {
      const r = await fetch('/api/contacto', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(corpo) });
      const j = await r.json().catch(() => ({ ok: false }));
      if (!r.ok || j?.ok !== true) throw Object.assign(new Error(j?.erro || String(r.status)), { campo: j?.campo });
      limpa();
      const primeiro = corpo.nome.split(/\s+/)[0];
      estado.className = 'estado';
      estado.textContent = '';
      f.querySelector<HTMLElement>('#enviado')!.textContent = `Obrigado${primeiro ? `, ${primeiro}` : ''}. Pedido recebido: respondemos normalmente no próximo dia útil, ${corpo.meio === 'email' ? `por email${' '}(enviámos uma confirmação para ${corpo.contacto})` : 'por telefone'}.`;
      f.querySelector<HTMLElement>('#enviado')!.classList.add('ver');
      f.querySelectorAll<HTMLElement>('.linha, .mais, .enviar').forEach((el) => { el.hidden = true; });
      f.querySelector<HTMLElement>('#enviado')!.focus?.();
      ficha.querySelector('.fp-cab')!.firstChild!.textContent = 'Chegou à Pongu ';
    } catch (err) {
      const cod = (err as Error).message;
      const campo = (err as { campo?: string }).campo;
      if (campo) f.querySelector<HTMLElement>(`[name="${campo === 'email' || campo === 'telefone' ? 'contacto' : campo}"]`)?.focus();
      estado.className = 'estado erro';
      estado.textContent = cod === 'limite'
        ? 'Recebemos vários pedidos seguidos. Tente de novo daqui a uns minutos ou escreva para '
        : cod === 'validacao'
        ? 'Há uma resposta que não conseguimos validar. Reveja-a (as respostas foram mantidas) ou escreva para '
        : 'Não foi possível enviar agora. As respostas foram mantidas: tente de novo ou escreva para ';
      const a = document.createElement('a'); a.href = 'mailto:ola@pongu.pt'; a.textContent = 'ola@pongu.pt';
      estado.append(a, '.');
    } finally {
      aEnviar = false;
      enviar.disabled = false;
      enviar.removeAttribute('aria-busy');
    }
  });
}
