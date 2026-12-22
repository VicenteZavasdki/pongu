import { lerLink, RE_EMAIL } from '../data/contacto';
// Mostra uma pergunta de cada vez, guarda as respostas neste separador (2 h) e envia JSON. Sem JS o formulário faz POST normal.
const f = document.querySelector<HTMLFormElement>('#contacto');
if (f) {
  const inicio = Date.now();
  const $ = <T extends HTMLElement>(s: string) => f.querySelector<T>(s)!;
  const passos = [...f.querySelectorAll<HTMLElement>('.passo')];
  const estado = $('#estado'), enviar = $<HTMLButtonElement>('#enviar'), segue = $('#segue'), volta = $('#volta');
  const contacto = $<HTMLInputElement>('[name=contacto]');
  const val = (n: string) => String(new FormData(f).get(n) ?? '').trim();
  let n = 0;

  const mostra = (i: number, foca = true) => {
    n = i;
    passos.forEach((p, k) => p.classList.toggle('ativo', k === i));
    $('.anda').hidden = false;
    volta.hidden = i === 0;
    segue.hidden = i === passos.length - 1 || !passos[i].querySelector('input:checked');
    // quem chega com o problema já escolhido precisa de ver o que ficou respondido
    const ja = $('#ja');
    ja.replaceChildren(...passos.slice(0, i).flatMap((p, k) => {
      const t = p.querySelector('input:checked')?.nextElementSibling?.textContent;
      if (!t) return [];
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', `${t}: mudar a resposta`);
      b.addEventListener('click', () => mostra(k));
      return [b];
    }));
    ja.hidden = !ja.childElementCount;
    $('#onde').textContent = `${i + 1} de ${passos.length}`;
    if (foca) passos[i].querySelector('legend')!.focus();
  };
  const seguinte = () => { if (n < passos.length - 1) mostra(n + 1); };

  // Tocar numa resposta avança. Com o teclado as setas só escolhem, e avança-se com Enter ou "Continuar".
  let toque = false, relogio = 0;
  f.addEventListener('pointerdown', () => { toque = true; });
  f.addEventListener('keydown', () => { toque = false; });
  f.addEventListener('click', (e) => { if (toque && (e.target as HTMLElement).matches('.ops input')) { const de = n; clearTimeout(relogio); relogio = window.setTimeout(() => { if (n === de) seguinte(); }, 180); } });
  segue.addEventListener('click', seguinte);
  volta.addEventListener('click', () => mostra(n - 1));

  const textos = [...f.querySelectorAll<HTMLInputElement>('.campos input')];
  const confere = () => {
    for (const i of textos) i.setCustomValidity(i.value.trim() ? '' : 'Preencha este campo.'); // só espaços não conta
    const v = contacto.value.trim(), d = v.replace(/\D/g, '').length;
    if (v) contacto.setCustomValidity(RE_EMAIL.test(v) || (/^\+?[\d ]+$/.test(v) && d >= 9 && d <= 15) ? '' : 'Escreva um telemóvel com 9 algarismos ou um email.');
  };

  const CHAVE = 'pongu-contacto', TTL = 2 * 60 * 60 * 1000;
  const repoe = (k: string, v: unknown) => { const el = f.elements.namedItem(k) as RadioNodeList | HTMLInputElement | null; if (el && typeof v === 'string') el.value = v; };
  try {
    const s = JSON.parse(sessionStorage.getItem(CHAVE) ?? 'null');
    if (s && Date.now() - s.ts < TTL && s.d) for (const [k, v] of Object.entries(s.d)) repoe(k, v);
  } catch { /* sem armazenamento */ }
  const lk = lerLink(location.search); // o link ganha ao guardado
  repoe('negocio', lk.negocio); repoe('areas', lk.area); repoe('origem', lk.origem); repoe('campanha', lk.campanha);
  const limpa = () => { try { sessionStorage.removeItem(CHAVE); } catch { /* idem */ } };
  f.addEventListener('input', () => {
    confere(); segue.hidden = n === passos.length - 1 || !passos[n].querySelector('input:checked');
    const { website, t, ...d } = Object.fromEntries(new FormData(f));
    try { sessionStorage.setItem(CHAVE, JSON.stringify({ ts: Date.now(), d })); } catch { /* idem */ }
  });
  confere();
  // quem vem de um link que já diz o problema começa na segunda pergunta
  f.classList.add('js');
  mostra(lk.area ? 1 : 0, false);
  if (location.hash === '#enviado') limpa();

  let aEnviar = false;
  f.noValidate = true; // um campo obrigatório escondido bloqueava o envio sem se ver porquê
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (aEnviar) return;
    if (n < passos.length - 1) { if (passos[n].querySelector('input:checked')) seguinte(); return; }
    const falta = passos.findIndex((p) => p.querySelector('input:invalid'));
    if (falta >= 0) { if (falta !== n) mostra(falta); passos[falta].querySelector<HTMLInputElement>('input:invalid')!.reportValidity(); return; }
    aEnviar = enviar.disabled = true;
    estado.textContent = 'A enviar…';
    // abaixo de 3 s a API toma-nos por um robô e finge sucesso: quem volta com tudo preenchido perdia o pedido
    await new Promise((ok) => setTimeout(ok, Math.max(0, 3100 - (Date.now() - inicio))));
    const c = val('contacto'), porEmail = c.includes('@');
    const corpo = {
      nome: val('nome'), nomeNegocio: val('nomeNegocio'), negocio: val('negocio'), areas: [val('areas')], zona: val('zona'),
      meio: porEmail ? 'email' : 'telefone', contacto: c, origem: val('origem'), campanha: val('campanha'), website: val('website'), t: Date.now() - inicio,
    };
    try {
      const r = await fetch('/api/contacto', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(corpo) });
      const j = await r.json().catch(() => ({ ok: false }));
      if (!r.ok || j?.ok !== true) throw Object.assign(new Error(j?.erro || String(r.status)), { campo: j?.campo });
      limpa();
      const feito = $('#enviado');
      feito.querySelector('h2')!.textContent = `Obrigado, ${corpo.nome.split(/\s+/)[0]}.`;
      feito.querySelector('p')!.textContent = `Respondemos normalmente no próximo dia útil, para ${c}.`;
      feito.classList.add('ver');
      feito.focus();
    } catch (err) {
      const { message: cod, campo } = err as Error & { campo?: string };
      const i = campo ? passos.findIndex((p) => p.querySelector(`[name="${campo}"]`)) : -1;
      if (i >= 0 && i !== n) mostra(i);
      estado.textContent = cod === 'limite' ? 'Recebemos vários pedidos seguidos. Tente de novo daqui a uns minutos ou escreva para '
        : cod === 'validacao' ? 'Há uma resposta que não conseguimos validar. Reveja-a ou escreva para '
        : 'Não foi possível enviar agora. As respostas foram mantidas: tente de novo ou escreva para ';
      const a = document.createElement('a'); a.href = 'mailto:ola@pongu.pt'; a.textContent = 'ola@pongu.pt';
      estado.append(a, '.');
    } finally { aEnviar = enviar.disabled = false; }
  });
}
