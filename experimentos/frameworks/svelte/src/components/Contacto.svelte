<script lang="ts">
  // Formulário progressivo (ilha Svelte 5). Sem JS, o HTML do servidor é o formulário completo e faz POST normal.
  import { onMount, flushSync } from 'svelte';
  import { email, negocios, areas as AREAS_OPC, RE_EMAIL } from '../data/contacto';

  const PASSOS = ['nome', 'negocio', 'areas', 'meio', 'contacto', 'mensagem', 'resumo'] as const;
  type Passo = (typeof PASSOS)[number];
  const ROT_NEG: Record<string, string> = Object.fromEntries(negocios.map(([v, t]) => [v, t]));
  const ROT_MEIO: Record<string, string> = { email: 'Email', telefone: 'Telefone' };
  const ROTULOS: Record<string, string> = { nome: 'Nome', negocio: 'Negócio', areas: 'Melhorar', meio: 'Contacto por', contacto: 'Contacto', mensagem: 'Mensagem' };

  // No browser começa já em modo passo-a-passo, que o script inline aplicou antes de hidratar (sem CLS).
  let js = $state(typeof window !== 'undefined');
  let i = $state(0);
  let recua = $state(false);
  let feito = $state(false);
  let nome = $state('');
  let negocio = $state('');
  let areas = $state<string[]>([]);
  let meio = $state('');
  let emailV = $state('');
  let tel = $state('');
  let msg = $state('');
  let website = $state('');
  let erros = $state<Record<string, string>>({});
  let voltarAoResumo = $state(false);
  let aEnviar = $state(false);
  let estado = $state({ txt: '', erro: false, link: false });
  let painel = $state<{ k: string; dt: string; dd: string; novo: boolean }[]>([]);
  let inicio = 0;
  const vistos = new Set<string>();

  let f: HTMLFormElement;
  let estadoEl: HTMLElement;
  let feitoEl: HTMLElement;
  let enviarEl: HTMLButtonElement;

  const passo = $derived(PASSOS[i]);
  const rotulo = $derived(passo === 'mensagem' && !msg.trim() ? 'Saltar' : voltarAoResumo ? 'Guardar' : 'Continuar');
  const contacto = $derived(meio === 'email' ? emailV.trim() : tel.trim());
  const linhas = $derived<[string, string, Passo][]>([
    ['Nome', nome.trim(), 'nome'],
    ['Negócio', ROT_NEG[negocio] ?? '', 'negocio'],
    ['A melhorar', AREAS_OPC.filter(([v]) => areas.includes(v)).map(([, t]) => t).join(' · '), 'areas'],
    [meio === 'email' ? 'Email' : 'Telefone', contacto, 'contacto'],
    ['Mensagem', msg.trim() || '—', 'mensagem'],
  ]);

  const sec = (p: string) => f.querySelector<HTMLElement>(`section[data-passo="${p}"]`)!;
  const camposDe = (p: string) => (p === 'contacto' ? ['email', 'telefone'] : [p]);

  function valida(p: Passo, mostrar = true): boolean {
    let m = '';
    let campo: string = p;
    if (p === 'nome') { const v = nome.trim(); m = !v ? 'Escreva o seu nome.' : v.length > 80 ? 'O nome tem no máximo 80 caracteres.' : ''; }
    if (p === 'negocio' && !negocio) m = 'Escolha o tipo de negócio.';
    if (p === 'areas' && !areas.length) m = 'Escolha pelo menos uma opção.';
    if (p === 'meio' && !meio) m = 'Escolha como prefere ser contactado.';
    if (p === 'contacto') {
      if (meio === 'email') { campo = 'email'; const v = emailV.trim(); m = !v ? 'Escreva o seu email.' : RE_EMAIL.test(v) ? '' : 'Este email não parece válido. Confirme, por exemplo: nome@exemplo.pt'; }
      else { campo = 'telefone'; const v = tel.trim(); const d = v.replace(/\D/g, ''); m = !v ? 'Escreva o seu telefone.' : /^\+?[\d\s]+$/.test(v) && d.length >= 9 && d.length <= 15 ? '' : 'Este número não parece válido. Use 9 a 15 dígitos, por exemplo: 912 345 678'; }
    }
    if (mostrar) erros[campo] = m;
    return !m;
  }

  // Painel lateral: só muda ao mudar de pergunta (atualizar a cada tecla fazia o botão fugir no telemóvel).
  function atualizaPainel() {
    const r: Record<string, string> = {
      nome: nome.trim(),
      negocio: ROT_NEG[negocio] ?? '',
      areas: AREAS_OPC.filter(([v]) => areas.includes(v)).map(([, t]) => t).join(', '),
      meio: ROT_MEIO[meio] ?? '',
      contacto: (meio === 'telefone' ? tel : emailV).trim(),
      mensagem: msg.trim(),
    };
    painel = Object.keys(ROTULOS).filter((p) => r[p]).map((p) => {
      const novo = !vistos.has(p);
      vistos.add(p);
      return { k: p, dt: ROTULOS[p], dd: r[p], novo };
    });
  }

  function mostra(n: number, foco = true) {
    const ant = i;
    i = Math.max(0, Math.min(PASSOS.length - 1, n));
    recua = i < ant;
    estado = { txt: '', erro: false, link: false };
    atualizaPainel();
    if (!foco) return;
    flushSync(); // o passo novo tem de estar no DOM antes de lhe dar foco
    const p = PASSOS[i];
    const s = sec(p);
    const alvo =
      p === 'nome' ? s.querySelector<HTMLElement>('input') :
      p === 'contacto' ? s.querySelector<HTMLElement>(meio === 'email' ? '#f-email' : '#f-tel') :
      p === 'mensagem' ? s.querySelector<HTMLElement>('textarea') :
      p === 'resumo' ? s.querySelector<HTMLElement>('h2') :
      (s.querySelector<HTMLElement>('input:checked') ?? s.querySelector<HTMLElement>('input'));
    if (alvo === s.querySelector('h2')) alvo?.setAttribute('tabindex', '-1');
    alvo?.focus({ preventScroll: true });
    const r = f.getBoundingClientRect();
    if (r.top < 0 || r.top > innerHeight * 0.6) f.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  function seguinte() {
    const p = PASSOS[i];
    if (!valida(p)) {
      flushSync();
      (sec(p).querySelector<HTMLElement>('[aria-invalid=true]') ?? sec(p).querySelector<HTMLElement>('input'))?.focus();
      return;
    }
    if (voltarAoResumo && p !== 'meio') { voltarAoResumo = false; mostra(PASSOS.indexOf('resumo')); return; }
    if (voltarAoResumo && p === 'meio') { mostra(PASSOS.indexOf('contacto')); return; }
    mostra(i + 1);
  }

  function editar(p: Passo) { voltarAoResumo = true; mostra(PASSOS.indexOf(p)); }

  // Enter avança quando o passo é válido (textarea mantém Enter para nova linha).
  function tecla(e: KeyboardEvent) {
    if (e.key !== 'Enter' || e.isComposing || e.shiftKey) return;
    const t = e.target as HTMLElement;
    if (t instanceof HTMLTextAreaElement || t instanceof HTMLButtonElement || t instanceof HTMLAnchorElement) return;
    e.preventDefault();
    if (PASSOS[i] === 'resumo') f.requestSubmit(enviarEl);
    else seguinte();
  }

  // Validação discreta: limpa o erro assim que o valor passa a ser válido; nunca avança sozinho.
  // Corre em input e change porque o bind:group dos cartões só atualiza no change.
  function revalida() {
    const p = PASSOS[i];
    if (camposDe(p).some((c) => erros[c]) && valida(p, false)) valida(p);
  }

  // "Ainda não sei" é exclusivo.
  function exclusivo(e: Event) {
    const t = e.currentTarget as HTMLInputElement;
    const so = t.value === 'nao-sei';
    if (t.checked) areas = areas.filter((a) => (a === 'nao-sei') === so);
  }

  function mudaMeio() { erros[meio === 'email' ? 'telefone' : 'email'] = ''; }

  function erroEnvio(txt: string) {
    estado = { txt, erro: true, link: true };
    flushSync();
    estadoEl.focus();
  }

  async function submeter(e: SubmitEvent) {
    e.preventDefault();
    if (aEnviar) return;
    for (const p of PASSOS) if (!valida(p)) { voltarAoResumo = true; mostra(PASSOS.indexOf(p)); return; }
    aEnviar = true;
    estado = { txt: 'A enviar o seu pedido…', erro: false, link: false };
    const corpo = { nome: nome.trim(), negocio, areas: [...areas], meio, contacto, mensagem: msg.trim(), website, t: Date.now() - inicio };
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
      erros = {};
      estado = { txt: '', erro: false, link: false };
      feito = true;
      flushSync();
      feitoEl.focus();
    } catch (err) {
      const cod = String((err as Error).message);
      erroEnvio(cod === 'limite'
        ? 'Recebemos vários pedidos seguidos. Tente de novo daqui a uns minutos ou escreva para '
        : cod === 'validacao'
        ? 'Há um dado que não conseguimos validar. Reveja as respostas e tente novamente (foram mantidas) ou escreva-nos para '
        : 'Não foi possível enviar o pedido agora. As suas respostas foram mantidas: pode tentar novamente ou escrever-nos para ');
    } finally {
      aEnviar = false;
    }
  }

  onMount(() => {
    clearTimeout(Number(f.dataset.t)); // hidratou: cancela o regresso ao modo simples do script inline
    js = true;
    inicio = Date.now();
    mostra(0, false);
    // Regresso do envio sem JS (303 para /contacto/#enviado ou #erro).
    if (location.hash === '#enviado') { feito = true; flushSync(); feitoEl.focus({ preventScroll: true }); }
    else if (location.hash === '#erro') estado = { txt: 'Não foi possível enviar o pedido. Tente novamente ou escreva-nos para ', erro: true, link: true };
  });
</script>

<aside class="painel" aria-hidden="true"><p class="pt">O seu pedido</p><dl id="espelho">{#each painel as l (l.k)}<div class={{ novo: l.novo }}><dt>{l.dt}</dt><dd class={{ msg: l.k === 'mensagem' }}>{l.dd}</dd></div>{/each}</dl></aside>
<form class={['pf', { js, recua }]} id="contacto" data-email={email} method="post" action="/api/contacto" novalidate bind:this={f} onsubmit={submeter} onkeydown={tecla} oninput={revalida} onchange={revalida}>
  <div id="progresso" class="prog" role="progressbar" aria-label="Progresso do formulário" aria-valuemin="0" aria-valuemax="7" aria-valuenow={feito ? 7 : i + 1} aria-valuetext={js ? `Passo ${i + 1} de ${PASSOS.length}` : undefined} hidden={!js} style:--p={js ? (feito ? 1 : (i + 1) / PASSOS.length) : undefined}><i></i></div>

  <p id="enviado" class="aviso">Pedido recebido. Obrigado pelo seu contacto: vamos responder através do meio que escolheu.</p>
  <p id="erro" class="aviso estado erro-envio">Não foi possível enviar o pedido. Confirme que respondeu a todas as perguntas e tente novamente, ou escreva-nos para <a href="mailto:{email}">{email}</a>.</p>

  <div class="palco">
  <section data-passo="nome" data-ativo={!feito && passo === 'nome' ? '' : undefined} aria-labelledby="q-nome">
    <h2 id="q-nome" class="q"><label for="f-nome">Antes de mais, como se chama?</label></h2>
    <input id="f-nome" name="nome" required maxlength="80" autocomplete="name" autocapitalize="words" enterkeyhint="next" aria-describedby="e-nome" aria-invalid={erros.nome ? 'true' : undefined} bind:value={nome} />
    <p class="erro" role="alert" id="e-nome" data-erro="nome">{erros.nome ?? ''}</p>
  </section>

  <section data-passo="negocio" data-ativo={!feito && passo === 'negocio' ? '' : undefined} aria-labelledby="q-negocio">
    <fieldset aria-describedby="e-negocio">
      <legend id="q-negocio" class="q">Que tipo de negócio tem?</legend>
      <div class="cards">
        {#each negocios as [v, t, s]}
          <label class="card"><input type="radio" name="negocio" value={v} required bind:group={negocio} /><span class="ck"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg></span><span class="tx"><b>{t}</b><small>{s}</small></span></label>
        {/each}
      </div>
    </fieldset>
    <p class="erro" role="alert" id="e-negocio" data-erro="negocio">{erros.negocio ?? ''}</p>
  </section>

  <section data-passo="areas" data-ativo={!feito && passo === 'areas' ? '' : undefined} aria-labelledby="q-areas">
    <fieldset aria-describedby="h-areas e-areas">
      <legend id="q-areas" class="q">O que gostaria de melhorar no seu negócio?</legend>
      <p class="ajuda" id="h-areas">Pode escolher mais do que uma opção.</p>
      <div class="cards">
        {#each AREAS_OPC as [v, t]}
          <label class={['card', { so: v === 'nao-sei' }]}><input type="checkbox" name="areas" value={v} bind:group={areas} onchange={exclusivo} /><span class="ck"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg></span><span class="tx"><b>{t}</b></span></label>
        {/each}
      </div>
    </fieldset>
    <p class="erro" role="alert" id="e-areas" data-erro="areas">{erros.areas ?? ''}</p>
  </section>

  <section data-passo="meio" data-ativo={!feito && passo === 'meio' ? '' : undefined} aria-labelledby="q-meio">
    <fieldset aria-describedby="e-meio">
      <legend id="q-meio" class="q">Como prefere que entremos em contacto consigo?</legend>
      <div class="cards duas">
        <label class="card"><input type="radio" name="meio" value="email" required bind:group={meio} onchange={mudaMeio} /><span class="ck"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg></span><span class="tx"><b>Email</b></span></label>
        <label class="card"><input type="radio" name="meio" value="telefone" bind:group={meio} onchange={mudaMeio} /><span class="ck"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg></span><span class="tx"><b>Telefone</b></span></label>
      </div>
    </fieldset>
    <p class="erro" role="alert" id="e-meio" data-erro="meio">{erros.meio ?? ''}</p>
  </section>

  <section data-passo="contacto" data-ativo={!feito && passo === 'contacto' ? '' : undefined} aria-labelledby="q-contacto">
    <h2 id="q-contacto" class="q">Onde o podemos contactar?</h2>
    <div class={['campo', { aberto: js && meio !== 'telefone' }]} data-campo="email">
      <div><label for="f-email">Email</label>
      <input id="f-email" name="email" type="email" maxlength="160" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" inputmode="email" placeholder="nome@exemplo.pt" aria-describedby="e-email" aria-invalid={erros.email ? 'true' : undefined} bind:value={emailV} /></div>
    </div>
    <div class={['campo', { aberto: js && meio === 'telefone' }]} data-campo="telefone">
      <div><label for="f-tel">Telefone</label>
      <input id="f-tel" name="telefone" type="tel" maxlength="20" autocomplete="tel" enterkeyhint="next" inputmode="tel" placeholder="912 345 678" aria-describedby="e-telefone" aria-invalid={erros.telefone ? 'true' : undefined} bind:value={tel} /></div>
    </div>
    <p class="erro" role="alert" id="e-email" data-erro="email">{erros.email ?? ''}</p>
    <p class="erro" role="alert" id="e-telefone" data-erro="telefone">{erros.telefone ?? ''}</p>
  </section>

  <section data-passo="mensagem" data-ativo={!feito && passo === 'mensagem' ? '' : undefined} aria-labelledby="q-mensagem">
    <h2 id="q-mensagem" class="q"><label for="f-msg">Quer acrescentar alguma coisa? <span class="opc">(opcional)</span></label></h2>
    <textarea id="f-msg" name="mensagem" rows="4" maxlength="2000" placeholder="Por exemplo: o que o levou a contactar-nos." bind:value={msg}></textarea>
  </section>

  <section data-passo="resumo" data-ativo={!feito && passo === 'resumo' ? '' : undefined} aria-labelledby="q-resumo">
    <h2 id="q-resumo" class="q">Confirme o seu pedido</h2>
    <dl class="resumo" id="resumo">{#if passo === 'resumo'}{#each linhas as [k, v, p]}<div><dt>{k}</dt><dd>{v}</dd><button type="button" data-editar={p} aria-label="Editar {k.toLowerCase()}" onclick={() => editar(p)}>Editar</button></div>{/each}{/if}</dl>
  </section>

  <section data-passo="feito" class="feito" tabindex="-1" aria-labelledby="q-feito" hidden={!feito} data-ativo={feito ? '' : undefined} bind:this={feitoEl}>
    <h2 id="q-feito" class="q">Pedido recebido.</h2>
    <p>Obrigado pelo seu contacto. Vamos analisar a informação e entraremos em contacto através do meio que escolheu.</p>
  </section>
  </div>

  <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off" bind:value={website} /></label></div>
  <input type="hidden" name="t" value={js ? '0' : ''} />

  <p class={['estado', { 'erro-envio': estado.erro }]} id="estado" role="status" aria-live="polite" tabindex="-1" bind:this={estadoEl}>{estado.txt}{#if estado.link}<a href="mailto:{email}">{email}</a>.{/if}</p>

  <div class="acoes" hidden={feito}>
    <button class="cta sec" type="button" data-voltar hidden={!js || i === 0} onclick={() => { voltarAoResumo = false; mostra(i - 1); }}>Voltar</button>
    <button class="cta" type="button" data-avancar hidden={!js || passo === 'resumo'} onclick={seguinte}><span>{rotulo}</span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></button>
    <button class="cta" type="submit" id="enviar" hidden={js && passo !== 'resumo'} disabled={aEnviar} aria-busy={aEnviar ? 'true' : undefined} bind:this={enviarEl}><span>{aEnviar ? 'A enviar…' : 'Enviar pedido'}</span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg></i></button>
  </div>
  <p class="nota">Usamos estes dados apenas para responder ao seu pedido. <a href="/privacidade/">Política de Privacidade</a>.</p>
</form>
