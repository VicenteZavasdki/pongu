// Formulário progressivo (ilha Solid 2). Sem JS, o HTML do servidor é o formulário completo e faz POST normal.
import { createSignal, createMemo, onSettled, flush, For, Show } from 'solid-js';
import { email, negocios, areas as AREAS_OPC, RE_EMAIL } from '../data/contacto';

const PASSOS = ['nome', 'negocio', 'areas', 'meio', 'contacto', 'mensagem', 'resumo'] as const;
type Passo = (typeof PASSOS)[number];
const ROT_NEG: Record<string, string> = Object.fromEntries(negocios.map(([v, t]) => [v, t]));
const ROT_MEIO: Record<string, string> = { email: 'Email', telefone: 'Telefone' };
const ROTULOS: Record<string, string> = { nome: 'Nome', negocio: 'Negócio', areas: 'Melhorar', meio: 'Contacto por', contacto: 'Contacto', mensagem: 'Mensagem' };
const ESTADO_VAZIO = { txt: '', erro: false, link: false };
const Check = () => <span class="ck"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5" /></svg></span>;
const textoAreas = (a: string[], sep: string) => AREAS_OPC.filter(([v]) => a.includes(v)).map(([, t]) => t).join(sep);

export default function Contacto() {
  // Começa igual ao servidor; o script inline já aplicou o modo passo-a-passo, e onSettled liga-o no estado.
  const [js, setJs] = createSignal(false);
  const [i, setI] = createSignal(0);
  const [recua, setRecua] = createSignal(false);
  const [feito, setFeito] = createSignal(false);
  const [nome, setNome] = createSignal('');
  const [negocio, setNegocio] = createSignal('');
  const [areas, setAreas] = createSignal<string[]>([]);
  const [meio, setMeio] = createSignal('');
  const [emailV, setEmailV] = createSignal('');
  const [tel, setTel] = createSignal('');
  const [msg, setMsg] = createSignal('');
  const [website, setWebsite] = createSignal('');
  const [erros, setErros] = createSignal<Record<string, string>>({});
  const [voltarAoResumo, setVoltarAoResumo] = createSignal(false);
  const [aEnviar, setAEnviar] = createSignal(false);
  const [estado, setEstado] = createSignal(ESTADO_VAZIO);
  const [painel, setPainel] = createSignal<{ k: string; dt: string; dd: string; novo: boolean }[]>([]);
  let inicio = 0;
  const vistos = new Set<string>();

  let f!: HTMLFormElement;
  let estadoEl!: HTMLElement;
  let feitoEl!: HTMLElement;
  let enviarEl!: HTMLButtonElement;

  const passo = createMemo(() => PASSOS[i()]);
  const ativo = (p: string) => (!feito() && passo() === p ? '' : undefined);
  const rotulo = createMemo(() => (passo() === 'mensagem' && !msg().trim() ? 'Saltar' : voltarAoResumo() ? 'Guardar' : 'Continuar'));
  const contacto = () => (meio() === 'email' ? emailV().trim() : tel().trim());
  const linhas = createMemo<[string, string, Passo][]>(() => [
    ['Nome', nome().trim(), 'nome'],
    ['Negócio', ROT_NEG[negocio()] ?? '', 'negocio'],
    ['A melhorar', textoAreas(areas(), ' · '), 'areas'],
    [meio() === 'email' ? 'Email' : 'Telefone', contacto(), 'contacto'],
    ['Mensagem', msg().trim() || '—', 'mensagem'],
  ]);

  const sec = (p: string) => f.querySelector<HTMLElement>(`section[data-passo="${p}"]`)!;
  const camposDe = (p: string) => (p === 'contacto' ? ['email', 'telefone'] : [p]);
  const poeErro = (campo: string, m: string) => setErros((e) => ({ ...e, [campo]: m }));

  function valida(p: Passo, mostrar = true): boolean {
    let m = '';
    let campo: string = p;
    if (p === 'nome') { const v = nome().trim(); m = !v ? 'Escreva o seu nome.' : v.length > 80 ? 'O nome tem no máximo 80 caracteres.' : ''; }
    if (p === 'negocio' && !negocio()) m = 'Escolha o tipo de negócio.';
    if (p === 'areas' && !areas().length) m = 'Escolha pelo menos uma opção.';
    if (p === 'meio' && !meio()) m = 'Escolha como prefere ser contactado.';
    if (p === 'contacto') {
      if (meio() === 'email') { campo = 'email'; const v = emailV().trim(); m = !v ? 'Escreva o seu email.' : RE_EMAIL.test(v) ? '' : 'Este email não parece válido. Confirme, por exemplo: nome@exemplo.pt'; }
      else { campo = 'telefone'; const v = tel().trim(); const d = v.replace(/\D/g, ''); m = !v ? 'Escreva o seu telefone.' : /^\+?[\d\s]+$/.test(v) && d.length >= 9 && d.length <= 15 ? '' : 'Este número não parece válido. Use 9 a 15 dígitos, por exemplo: 912 345 678'; }
    }
    if (mostrar) poeErro(campo, m);
    return !m;
  }

  // Painel lateral: só muda ao mudar de pergunta (atualizar a cada tecla fazia o botão fugir no telemóvel).
  function atualizaPainel() {
    const r: Record<string, string> = {
      nome: nome().trim(),
      negocio: ROT_NEG[negocio()] ?? '',
      areas: textoAreas(areas(), ', '),
      meio: ROT_MEIO[meio()] ?? '',
      contacto: (meio() === 'telefone' ? tel() : emailV()).trim(),
      mensagem: msg().trim(),
    };
    setPainel(Object.keys(ROTULOS).filter((p) => r[p]).map((p) => {
      const novo = !vistos.has(p);
      vistos.add(p);
      return { k: p, dt: ROTULOS[p], dd: r[p], novo };
    }));
  }

  function mostra(n: number, foco = true) {
    const ant = i();
    const novo = Math.max(0, Math.min(PASSOS.length - 1, n));
    setI(novo);
    setRecua(novo < ant);
    setEstado(ESTADO_VAZIO);
    atualizaPainel();
    if (!foco) return;
    flush(); // no Solid 2 as escritas só chegam ao DOM no flush; o passo novo tem de lá estar antes do foco
    const p = PASSOS[novo];
    const s = sec(p);
    const alvo =
      p === 'nome' ? s.querySelector<HTMLElement>('input') :
      p === 'contacto' ? s.querySelector<HTMLElement>(meio() === 'email' ? '#f-email' : '#f-tel') :
      p === 'mensagem' ? s.querySelector<HTMLElement>('textarea') :
      p === 'resumo' ? s.querySelector<HTMLElement>('h2') :
      (s.querySelector<HTMLElement>('input:checked') ?? s.querySelector<HTMLElement>('input'));
    if (alvo === s.querySelector('h2')) alvo?.setAttribute('tabindex', '-1');
    alvo?.focus({ preventScroll: true });
    const r = f.getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight * 0.6) f.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  function seguinte() {
    const p = PASSOS[i()];
    if (!valida(p)) {
      flush();
      (sec(p).querySelector<HTMLElement>('[aria-invalid=true]') ?? sec(p).querySelector<HTMLElement>('input'))?.focus();
      return;
    }
    if (voltarAoResumo() && p !== 'meio') { setVoltarAoResumo(false); mostra(PASSOS.indexOf('resumo')); return; }
    if (voltarAoResumo() && p === 'meio') { mostra(PASSOS.indexOf('contacto')); return; }
    mostra(i() + 1);
  }

  function editar(p: Passo) { setVoltarAoResumo(true); mostra(PASSOS.indexOf(p)); }

  // Enter avança quando o passo é válido (textarea mantém Enter para nova linha).
  function tecla(e: KeyboardEvent) {
    if (e.key !== 'Enter' || e.isComposing || e.shiftKey) return;
    const t = e.target as HTMLElement;
    if (t instanceof HTMLTextAreaElement || t instanceof HTMLButtonElement || t instanceof HTMLAnchorElement) return;
    e.preventDefault();
    if (PASSOS[i()] === 'resumo') f.requestSubmit(enviarEl);
    else seguinte();
  }

  // Cada campo grava o valor e revalida: limpa o erro assim que o valor passa a ser válido; nunca avança sozinho.
  // flush() antes de validar porque no Solid 2 a leitura logo a seguir à escrita ainda devolve o valor antigo.
  function muda(grava: () => void) {
    grava();
    flush();
    const p = PASSOS[i()];
    if (camposDe(p).some((c) => erros()[c]) && valida(p, false)) valida(p);
  }

  // "Ainda não sei" é exclusivo.
  function marcaArea(v: string, on: boolean) {
    const so = v === 'nao-sei';
    setAreas((a) => (on ? [...a.filter((x) => (x === 'nao-sei') === so), v] : a.filter((x) => x !== v)));
  }

  function erroEnvio(txt: string) {
    setEstado({ txt, erro: true, link: true });
    flush();
    estadoEl.focus();
  }

  async function submeter(e: SubmitEvent) {
    e.preventDefault();
    if (aEnviar()) return;
    for (const p of PASSOS) if (!valida(p)) { setVoltarAoResumo(true); mostra(PASSOS.indexOf(p)); return; }
    setAEnviar(true);
    setEstado({ txt: 'A enviar o seu pedido…', erro: false, link: false });
    const corpo = { nome: nome().trim(), negocio: negocio(), areas: areas(), meio: meio(), contacto: contacto(), mensagem: msg().trim(), website: website(), t: Date.now() - inicio };
    try {
      const r = await fetch('/api/contacto', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(corpo) });
      const j = await r.json().catch(() => ({ ok: false }));
      if (!r.ok || j?.ok !== true) {
        if (j?.erro === 'validacao' && j.campo) {
          const p = (j.campo === 'email' || j.campo === 'telefone' ? 'contacto' : j.campo) as Passo;
          if (PASSOS.includes(p)) { setVoltarAoResumo(true); mostra(PASSOS.indexOf(p)); valida(p); }
        }
        throw new Error(j?.erro || String(r.status));
      }
      setErros({});
      setEstado(ESTADO_VAZIO);
      setFeito(true);
      flush();
      feitoEl.focus();
    } catch (err) {
      const cod = String((err as Error).message);
      erroEnvio(cod === 'limite'
        ? 'Recebemos vários pedidos seguidos. Tente de novo daqui a uns minutos ou escreva para '
        : cod === 'validacao'
        ? 'Há um dado que não conseguimos validar. Reveja as respostas e tente novamente (foram mantidas) ou escreva-nos para '
        : 'Não foi possível enviar o pedido agora. As suas respostas foram mantidas: pode tentar novamente ou escrever-nos para ');
    } finally {
      setAEnviar(false);
    }
  }

  onSettled(() => {
    clearTimeout(Number(f.dataset.t)); // hidratou: cancela o regresso ao modo simples do script inline
    setJs(true);
    inicio = Date.now();
    mostra(0, false);
    // Regresso do envio sem JS (303 para /contacto/#enviado ou #erro).
    if (location.hash === '#enviado') { setFeito(true); flush(); feitoEl.focus({ preventScroll: true }); }
    else if (location.hash === '#erro') setEstado({ txt: 'Não foi possível enviar o pedido. Tente novamente ou escreva-nos para ', erro: true, link: true });
  });

  return (
    <>
      <aside class="painel" aria-hidden="true"><p class="pt">O seu pedido</p><dl id="espelho"><For each={painel()} keyed={(l) => l.k}>{(l) => <div class={{ novo: l().novo }}><dt>{l().dt}</dt><dd class={{ msg: l().k === 'mensagem' }}>{l().dd}</dd></div>}</For></dl></aside>
      <form class={['pf', { js: js(), recua: recua() }]} id="contacto" data-email={email} method="post" action="/api/contacto" novalidate ref={f} onSubmit={submeter} onKeyDown={tecla}>
        <div id="progresso" class="prog" role="progressbar" aria-label="Progresso do formulário" aria-valuemin="0" aria-valuemax="7" aria-valuenow={feito() ? 7 : i() + 1} aria-valuetext={js() ? `Passo ${i() + 1} de ${PASSOS.length}` : undefined} hidden={!js()} style={js() ? { '--p': String(feito() ? 1 : (i() + 1) / PASSOS.length) } : undefined}><i></i></div>

        <p id="enviado" class="aviso">Pedido recebido. Obrigado pelo seu contacto: vamos responder através do meio que escolheu.</p>
        <p id="erro" class="aviso estado erro-envio">Não foi possível enviar o pedido. Confirme que respondeu a todas as perguntas e tente novamente, ou escreva-nos para <a href={`mailto:${email}`}>{email}</a>.</p>

        <div class="palco">
          <section data-passo="nome" data-ativo={ativo('nome')} aria-labelledby="q-nome">
            <h2 id="q-nome" class="q"><label for="f-nome">Antes de mais, como se chama?</label></h2>
            <input id="f-nome" name="nome" required maxlength="80" autocomplete="name" autocapitalize="words" enterkeyhint="next" aria-describedby="e-nome" aria-invalid={erros().nome ? 'true' : undefined} value={nome()} onInput={(e) => muda(() => setNome(e.currentTarget.value))} />
            <p class="erro" role="alert" id="e-nome" data-erro="nome">{erros().nome ?? ''}</p>
          </section>

          <section data-passo="negocio" data-ativo={ativo('negocio')} aria-labelledby="q-negocio">
            <fieldset aria-describedby="e-negocio">
              <legend id="q-negocio" class="q">Que tipo de negócio tem?</legend>
              <div class="cards">
                {negocios.map(([v, t, s]) => (
                  <label class="card"><input type="radio" name="negocio" value={v} required checked={negocio() === v} onInput={() => muda(() => setNegocio(v))} /><Check /><span class="tx"><b>{t}</b><small>{s}</small></span></label>
                ))}
              </div>
            </fieldset>
            <p class="erro" role="alert" id="e-negocio" data-erro="negocio">{erros().negocio ?? ''}</p>
          </section>

          <section data-passo="areas" data-ativo={ativo('areas')} aria-labelledby="q-areas">
            <fieldset aria-describedby="h-areas e-areas">
              <legend id="q-areas" class="q">O que gostaria de melhorar no seu negócio?</legend>
              <p class="ajuda" id="h-areas">Pode escolher mais do que uma opção.</p>
              <div class="cards">
                {AREAS_OPC.map(([v, t]) => (
                  <label class={['card', { so: v === 'nao-sei' }]}><input type="checkbox" name="areas" value={v} checked={areas().includes(v)} onInput={(e) => muda(() => marcaArea(v, e.currentTarget.checked))} /><Check /><span class="tx"><b>{t}</b></span></label>
                ))}
              </div>
            </fieldset>
            <p class="erro" role="alert" id="e-areas" data-erro="areas">{erros().areas ?? ''}</p>
          </section>

          <section data-passo="meio" data-ativo={ativo('meio')} aria-labelledby="q-meio">
            <fieldset aria-describedby="e-meio">
              <legend id="q-meio" class="q">Como prefere que entremos em contacto consigo?</legend>
              <div class="cards duas">
                {(['email', 'telefone'] as const).map((v, k) => (
                  <label class="card"><input type="radio" name="meio" value={v} required={k === 0} checked={meio() === v} onInput={() => muda(() => { setMeio(v); poeErro(v === 'email' ? 'telefone' : 'email', ''); })} /><Check /><span class="tx"><b>{ROT_MEIO[v]}</b></span></label>
                ))}
              </div>
            </fieldset>
            <p class="erro" role="alert" id="e-meio" data-erro="meio">{erros().meio ?? ''}</p>
          </section>

          <section data-passo="contacto" data-ativo={ativo('contacto')} aria-labelledby="q-contacto">
            <h2 id="q-contacto" class="q">Onde o podemos contactar?</h2>
            <div class={['campo', { aberto: js() && meio() !== 'telefone' }]} data-campo="email">
              <div><label for="f-email">Email</label>
              <input id="f-email" name="email" type="email" maxlength="160" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" inputmode="email" placeholder="nome@exemplo.pt" aria-describedby="e-email" aria-invalid={erros().email ? 'true' : undefined} value={emailV()} onInput={(e) => muda(() => setEmailV(e.currentTarget.value))} /></div>
            </div>
            <div class={['campo', { aberto: js() && meio() === 'telefone' }]} data-campo="telefone">
              <div><label for="f-tel">Telefone</label>
              <input id="f-tel" name="telefone" type="tel" maxlength="20" autocomplete="tel" enterkeyhint="next" inputmode="tel" placeholder="912 345 678" aria-describedby="e-telefone" aria-invalid={erros().telefone ? 'true' : undefined} value={tel()} onInput={(e) => muda(() => setTel(e.currentTarget.value))} /></div>
            </div>
            <p class="erro" role="alert" id="e-email" data-erro="email">{erros().email ?? ''}</p>
            <p class="erro" role="alert" id="e-telefone" data-erro="telefone">{erros().telefone ?? ''}</p>
          </section>

          <section data-passo="mensagem" data-ativo={ativo('mensagem')} aria-labelledby="q-mensagem">
            <h2 id="q-mensagem" class="q"><label for="f-msg">Quer acrescentar alguma coisa? <span class="opc">(opcional)</span></label></h2>
            <textarea id="f-msg" name="mensagem" rows="4" maxlength="2000" placeholder="Por exemplo: o que o levou a contactar-nos." value={msg()} onInput={(e) => setMsg(e.currentTarget.value)}></textarea>
          </section>

          <section data-passo="resumo" data-ativo={ativo('resumo')} aria-labelledby="q-resumo">
            <h2 id="q-resumo" class="q">Confirme o seu pedido</h2>
            <dl class="resumo" id="resumo"><Show when={passo() === 'resumo'}><For each={linhas()} keyed={false}>{(l) => <div><dt>{l()[0]}</dt><dd>{l()[1]}</dd><button type="button" data-editar={l()[2]} aria-label={`Editar ${l()[0].toLowerCase()}`} onClick={() => editar(l()[2])}>Editar</button></div>}</For></Show></dl>
          </section>

          <section data-passo="feito" class="feito" tabindex="-1" aria-labelledby="q-feito" hidden={!feito()} data-ativo={feito() ? '' : undefined} ref={feitoEl}>
            <h2 id="q-feito" class="q">Pedido recebido.</h2>
            <p>Obrigado pelo seu contacto. Vamos analisar a informação e entraremos em contacto através do meio que escolheu.</p>
          </section>
        </div>

        <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off" value={website()} onInput={(e) => setWebsite(e.currentTarget.value)} /></label></div>
        <input type="hidden" name="t" value={js() ? '0' : ''} />

        <p class={['estado', { 'erro-envio': estado().erro }]} id="estado" role="status" aria-live="polite" tabindex="-1" ref={estadoEl}>{estado().txt}<Show when={estado().link}><a href={`mailto:${email}`}>{email}</a>.</Show></p>

        <div class="acoes" hidden={feito()}>
          <button class="cta sec" type="button" data-voltar hidden={!js() || i() === 0} onClick={() => { setVoltarAoResumo(false); mostra(i() - 1); }}>Voltar</button>
          <button class="cta" type="button" data-avancar hidden={!js() || passo() === 'resumo'} onClick={seguinte}><span>{rotulo()}</span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg></i></button>
          <button class="cta" type="submit" id="enviar" hidden={js() && passo() !== 'resumo'} disabled={aEnviar()} aria-busy={aEnviar() ? 'true' : undefined} ref={enviarEl}><span>{aEnviar() ? 'A enviar…' : 'Enviar pedido'}</span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></svg></i></button>
        </div>
        <p class="nota">Usamos estes dados apenas para responder ao seu pedido. <a href="/privacidade/">Política de Privacidade</a>.</p>
      </form>
    </>
  );
}
