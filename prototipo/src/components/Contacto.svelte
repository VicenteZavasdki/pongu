<script lang="ts">
  import { tick } from 'svelte';
  import { negocios, areas as AREAS, RE_EMAIL } from '../data/contacto';

  let { email }: { email: string } = $props();

  const PASSOS = ['nome', 'negocio', 'areas', 'meio', 'contacto', 'mensagem', 'resumo'] as const;
  type Passo = (typeof PASSOS)[number];
  const ROT_NEG = Object.fromEntries(negocios.map(([v, t]) => [v, t])) as Record<string, string>;
  const ROT_AREA = Object.fromEntries(AREAS) as Record<string, string>;
  const ROT_PAINEL: Record<string, string> = { nome: 'Nome', negocio: 'Negócio', areas: 'Melhorar', meio: 'Contacto por', contacto: 'Contacto', mensagem: 'Mensagem' };

  // Estado
  let js = $state(false); // false até hidratar: sem JS, todos os passos visíveis e POST normal
  let i = $state(0);
  let recua = $state(false);
  let voltarAoResumo = $state(false);
  let aEnviar = $state(false);
  let feito = $state(false);
  let estado = $state<{ tipo: '' | 'info' | 'erro'; texto: string }>({ tipo: '', texto: '' });
  let erros = $state<Record<string, string>>({});
  let r = $state({ nome: '', negocio: '', areas: [] as string[], meio: '', email: '', telefone: '', mensagem: '', website: '' });
  // O painel só muda ao trocar de passo (não a cada tecla), como no original.
  let painel = $state<[string, string][]>([]);
  const inicio = Date.now();
  let formEl: HTMLFormElement;
  let estadoEl: HTMLElement;
  let feitoEl: HTMLElement;

  $effect(() => { js = true; });

  const passo = $derived(PASSOS[i]);
  const contacto = $derived(r.meio === 'telefone' ? r.telefone.trim() : r.email.trim());
  const textoAvancar = $derived(passo === 'mensagem' && !r.mensagem.trim() ? 'Saltar' : voltarAoResumo ? 'Guardar' : 'Continuar');
  const resumo = $derived<[string, string, Passo][]>([
    ['Nome', r.nome.trim(), 'nome'],
    ['Negócio', ROT_NEG[r.negocio] ?? '', 'negocio'],
    ['A melhorar', r.areas.map((a) => ROT_AREA[a]).join(' · '), 'areas'],
    [r.meio === 'email' ? 'Email' : 'Telefone', contacto, 'contacto'],
    ['Mensagem', r.mensagem.trim() || '—', 'mensagem'],
  ]);

  function erroDe(p: Passo): [string, string] {
    if (p === 'nome') { const v = r.nome.trim(); return ['nome', !v ? 'Escreva o seu nome.' : v.length > 80 ? 'O nome tem no máximo 80 caracteres.' : '']; }
    if (p === 'negocio') return ['negocio', r.negocio ? '' : 'Escolha o tipo de negócio.'];
    if (p === 'areas') return ['areas', r.areas.length ? '' : 'Escolha pelo menos uma opção.'];
    if (p === 'meio') return ['meio', r.meio ? '' : 'Escolha como prefere ser contactado.'];
    if (p === 'contacto') {
      if (r.meio !== 'telefone') { const v = r.email.trim(); return ['email', !v ? 'Escreva o seu email.' : RE_EMAIL.test(v) ? '' : 'Este email não parece válido. Confirme, por exemplo: nome@exemplo.pt']; }
      const v = r.telefone.trim(); const d = v.replace(/\D/g, '');
      return ['telefone', !v ? 'Escreva o seu telefone.' : /^\+?[\d\s]+$/.test(v) && d.length >= 9 && d.length <= 15 ? '' : 'Este número não parece válido. Use 9 a 15 dígitos, por exemplo: 912 345 678'];
    }
    return [p, ''];
  }
  function valida(p: Passo) { const [c, m] = erroDe(p); erros[c] = m; return !m; }

  // Limpa o erro assim que o valor passa a ser válido; nunca avança sozinho.
  $effect(() => { const [c, m] = erroDe(passo); if (!m && erros[c]) erros[c] = ''; });

  function atualizaPainel() {
    const nomes = (lista: readonly (readonly string[])[], vs: string[]) => lista.filter(([v]) => vs.includes(v)).map(([, t]) => t).join(', ');
    const vals: Record<string, string> = {
      nome: r.nome.trim(), negocio: nomes(negocios, [r.negocio]), areas: nomes(AREAS, r.areas),
      meio: r.meio === 'email' ? 'Email' : r.meio === 'telefone' ? 'Telefone' : '', contacto, mensagem: r.mensagem.trim(),
    };
    painel = Object.keys(ROT_PAINEL).filter((k) => vals[k]).map((k) => [k, vals[k]]);
  }
  const vistos = new Set<string>();
  const novo = (k: string) => { const n = !vistos.has(k); vistos.add(k); return n; };

  async function mostra(n: number, foco = true) {
    const ant = i;
    i = Math.max(0, Math.min(PASSOS.length - 1, n));
    recua = i < ant;
    estado = { tipo: '', texto: '' };
    atualizaPainel();
    if (!foco) return;
    await tick();
    const s = formEl.querySelector<HTMLElement>(`section[data-passo="${passo}"]`)!;
    const alvo = passo === 'resumo' ? s.querySelector<HTMLElement>('h2')
      : s.querySelector<HTMLElement>('input:checked, .aberto input, input:not([type=radio]):not([type=checkbox]), textarea, input');
    alvo?.focus({ preventScroll: true });
    const b = formEl.getBoundingClientRect();
    if (b.top < 0 || b.top > innerHeight * 0.6) formEl.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  async function seguinte() {
    if (!valida(passo)) { await tick(); formEl.querySelector<HTMLElement>('[data-ativo] [aria-invalid=true], [data-ativo] input')?.focus(); return; }
    if (voltarAoResumo && passo === 'meio') return mostra(PASSOS.indexOf('contacto'));
    if (voltarAoResumo) { voltarAoResumo = false; return mostra(PASSOS.indexOf('resumo')); }
    mostra(i + 1);
  }
  function editar(p: Passo) { voltarAoResumo = true; mostra(PASSOS.indexOf(p)); }

  function areasMudou(v: string, marcado: boolean) {
    if (!marcado) return;
    const so = v === 'nao-sei';
    r.areas = r.areas.filter((x) => (x === 'nao-sei') === so);
  }

  function tecla(e: KeyboardEvent) {
    if (e.key !== 'Enter' || e.isComposing || e.shiftKey) return;
    const t = e.target as HTMLElement;
    if (t instanceof HTMLTextAreaElement || t instanceof HTMLButtonElement || t instanceof HTMLAnchorElement) return;
    e.preventDefault();
    if (passo === 'resumo') formEl.requestSubmit(); else seguinte();
  }

  async function submeter(e: SubmitEvent) {
    e.preventDefault();
    if (aEnviar) return;
    for (const p of PASSOS) if (!valida(p)) { voltarAoResumo = true; return mostra(PASSOS.indexOf(p)); }
    aEnviar = true;
    estado = { tipo: 'info', texto: 'A enviar o seu pedido…' };
    const corpo = { nome: r.nome.trim(), negocio: r.negocio, areas: r.areas, meio: r.meio, contacto, mensagem: r.mensagem.trim(), website: r.website, t: Date.now() - inicio };
    try {
      const res = await fetch('/api/contacto', { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(corpo) });
      const j = await res.json().catch(() => ({ ok: false }));
      if (!res.ok || j?.ok !== true) {
        if (j?.erro === 'validacao' && j.campo) {
          const p = (j.campo === 'email' || j.campo === 'telefone' ? 'contacto' : j.campo) as Passo;
          if (PASSOS.includes(p)) { voltarAoResumo = true; mostra(PASSOS.indexOf(p)); valida(p); }
        }
        throw new Error(j?.erro || String(res.status));
      }
      erros = {};
      feito = true;
      estado = { tipo: '', texto: '' };
      await tick(); feitoEl.focus();
    } catch (err) {
      const cod = (err as Error).message;
      estado = { tipo: 'erro', texto: cod === 'limite'
        ? 'Recebemos vários pedidos seguidos. Tente de novo daqui a uns minutos ou escreva para '
        : cod === 'validacao'
        ? 'Há um dado que não conseguimos validar. Reveja as respostas e tente novamente (foram mantidas) ou escreva-nos para '
        : 'Não foi possível enviar o pedido agora. As suas respostas foram mantidas: pode tentar novamente ou escrever-nos para ' };
      await tick(); estadoEl.focus();
    } finally { aEnviar = false; }
  }

  $effect(() => {
    if (location.hash === '#enviado') feito = true;
    else if (location.hash === '#erro') estado = { tipo: 'erro', texto: 'Não foi possível enviar o pedido. Tente novamente ou escreva-nos para ' };
    atualizaPainel();
  });

  // Classes partilhadas
  const q = 'text-[clamp(1.375rem,5vw,1.75rem)] leading-[1.2] tracking-[-.01em] font-semibold m-0 mb-2 p-0 text-balance';
  const campoTx = 'w-full font-[inherit] text-[max(16px,1rem)] min-h-[52px] px-4 py-3 border border-borda rounded-xl bg-folha text-k transition-colors scroll-mb-24 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ot focus-visible:border-k aria-[invalid=true]:!border-ot';
  const card = 'group relative flex items-center gap-4 min-h-14 p-4 border border-borda rounded-2xl bg-folha cursor-pointer transition-[border-color,box-shadow,transform] duration-200 ease-p active:scale-[.985] motion-reduce:active:scale-100 has-checked:border-k has-checked:shadow-[inset_0_0_0_1px_var(--color-k)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ot pointer-fine:hover:border-meio [-webkit-tap-highlight-color:transparent]';
  const cardIn = 'peer absolute inset-0 m-0 opacity-0 cursor-pointer';
  const ck = 'flex-none size-6 border-[1.5px] border-borda grid place-items-center transition-colors peer-checked:bg-o peer-checked:border-k';
  const ckSvg = 'size-3.5 fill-none stroke-k stroke-[2.5] [stroke-linecap:round] [stroke-linejoin:round] opacity-0 scale-60 transition duration-200 ease-p group-has-checked:opacity-100 group-has-checked:scale-100 motion-reduce:transition-none';
  const erroCls = 'm-0 text-ot font-medium text-[.9375rem] empty:hidden animate-linha';
  const cta = 'cta bg-transparent cursor-pointer font-[inherit] disabled:bg-cinza disabled:text-meio disabled:border-linha disabled:cursor-wait';
  const visivel = (p: string) => !js || (!feito && passo === p);
  const ssr = (p: string) => !js && p !== 'nome' && 'ssr-so-sem-js';
  const anim = $derived(recua ? 'animate-entra-r' : 'animate-entra');
</script>

{#snippet visto()}<svg class={ckSvg} viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg>{/snippet}

<div class="min-[900px]:grid min-[900px]:items-start min-[900px]:grid-cols-[minmax(0,1.3fr)_minmax(280px,1fr)] min-[900px]:gap-x-16">
  <aside class={['bg-k text-c rounded-3xl p-5 mb-8 self-start min-[900px]:p-7 min-[900px]:mb-0 min-[900px]:col-start-2 min-[900px]:row-span-2 min-[900px]:sticky min-[900px]:top-6', 'ssr-so-com-js', (passo === 'resumo' || feito) && 'max-[899px]:hidden']} aria-hidden="true">
    <p class="m-0 mb-4 text-xl font-medium">O seu pedido</p>
    {#if painel.length}
      <dl class="m-0 grid">
        {#each painel as [k, v] (k)}
          <div class={['py-3 border-t border-linha-escura', novo(k) && 'animate-linha motion-reduce:animate-none']}>
            <dt class="text-[13px] text-claro">{ROT_PAINEL[k]}</dt>
            <dd class={['mt-0.5 mx-0 mb-0 wrap-anywhere', k === 'mensagem' && 'line-clamp-3']}>{v}</dd>
          </div>
        {/each}
      </dl>
    {:else}
      <p class="m-0 text-[15px] text-claro">Ainda vazio. Vai-se preenchendo à medida que responde.</p>
    {/if}
  </aside>

  <form bind:this={formEl} class="grid gap-6 max-w-[600px] pb-16 min-[900px]:col-start-1" method="post" action="/api/contacto" novalidate onsubmit={submeter} onkeydown={tecla}>
    {#if true}
      <div class="ssr-so-com-js h-[3px] rounded-[3px] bg-[rgb(17_17_17/.1)] overflow-hidden" role="progressbar" aria-label="Progresso do formulário" aria-valuemin="0" aria-valuemax="7" aria-valuenow={feito ? 7 : i + 1} aria-valuetext={`Passo ${i + 1} de ${PASSOS.length}`}>
        <i class="block h-full w-full bg-o origin-left transition-transform duration-240 ease-p motion-reduce:transition-none" style:transform={`scaleX(${feito ? 1 : (i + 1) / PASSOS.length})`}></i>
      </div>
    {/if}

    <div class="grid gap-10">
      {#if visivel('nome')}
      <section data-passo="nome" data-ativo class={['grid gap-3 min-w-0', js && anim]} aria-labelledby="q-nome">
        <h2 id="q-nome" class={q}><label for="f-nome" class="font-[inherit]">Antes de mais, como se chama?</label></h2>
        <input id="f-nome" name="nome" bind:value={r.nome} required maxlength="80" autocomplete="name" autocapitalize="words" enterkeyhint="next" aria-describedby="e-nome" aria-invalid={erros.nome ? 'true' : undefined} class={campoTx} />
        <p class={erroCls} role="alert" id="e-nome">{erros.nome ?? ''}</p>
      </section>
      {/if}

      {#if visivel('negocio')}
      <section data-passo="negocio" data-ativo class={[ssr('negocio'), 'grid gap-3 min-w-0', js && anim]} aria-labelledby="q-negocio">
        <fieldset class="border-0 m-0 p-0 min-w-0 grid gap-3" aria-describedby="e-negocio">
          <legend id="q-negocio" class={q}>Que tipo de negócio tem?</legend>
          <div class="grid gap-3 min-[560px]:grid-cols-2">
            {#each negocios as [v, t, s]}
              <label class={card}><input class={cardIn} type="radio" name="negocio" value={v} bind:group={r.negocio} required /><span class={[ck, 'rounded-full']}>{@render visto()}</span><span class="grid gap-0.5"><b class="font-semibold">{t}</b><small class="text-meio text-sm">{s}</small></span></label>
            {/each}
          </div>
        </fieldset>
        <p class={erroCls} role="alert" id="e-negocio">{erros.negocio ?? ''}</p>
      </section>
      {/if}

      {#if visivel('areas')}
      <section data-passo="areas" data-ativo class={[ssr('areas'), 'grid gap-3 min-w-0', js && anim]} aria-labelledby="q-areas">
        <fieldset class="border-0 m-0 p-0 min-w-0 grid gap-3" aria-describedby="h-areas e-areas">
          <legend id="q-areas" class={q}>O que gostaria de melhorar no seu negócio?</legend>
          <p class="text-meio text-[.9375rem] -mt-3 mb-1" id="h-areas">Pode escolher mais do que uma opção.</p>
          <div class="grid gap-3 min-[560px]:grid-cols-2">
            {#each AREAS as [v, t]}
              <label class={[card, v === 'nao-sei' && 'col-span-full']}><input class={cardIn} type="checkbox" name="areas" value={v} bind:group={r.areas} onchange={(e) => areasMudou(v, e.currentTarget.checked)} /><span class={[ck, 'rounded-[7px]']}>{@render visto()}</span><span class="grid gap-0.5"><b class="font-semibold">{t}</b></span></label>
            {/each}
          </div>
        </fieldset>
        <p class={erroCls} role="alert" id="e-areas">{erros.areas ?? ''}</p>
      </section>
      {/if}

      {#if visivel('meio')}
      <section data-passo="meio" data-ativo class={[ssr('meio'), 'grid gap-3 min-w-0', js && anim]} aria-labelledby="q-meio">
        <fieldset class="border-0 m-0 p-0 min-w-0 grid gap-3" aria-describedby="e-meio">
          <legend id="q-meio" class={q}>Como prefere que entremos em contacto consigo?</legend>
          <div class="grid gap-3 min-[560px]:grid-cols-2">
            {#each [['email', 'Email'], ['telefone', 'Telefone']] as [v, t]}
              <label class={card}><input class={cardIn} type="radio" name="meio" value={v} bind:group={r.meio} required /><span class={[ck, 'rounded-full']}>{@render visto()}</span><span class="grid gap-0.5"><b class="font-semibold">{t}</b></span></label>
            {/each}
          </div>
        </fieldset>
        <p class={erroCls} role="alert" id="e-meio">{erros.meio ?? ''}</p>
      </section>
      {/if}

      {#if visivel('contacto')}
      <section data-passo="contacto" data-ativo class={[ssr('contacto'), 'grid min-w-0', js ? ['gap-0', anim] : 'gap-3']} aria-labelledby="q-contacto">
        <h2 id="q-contacto" class={q}>Onde o podemos contactar?</h2>
        {#each [['email', 'f-email', 'Email'], ['telefone', 'f-tel', 'Telefone']] as [c, id, rot]}
          {@const aberto = !js || (r.meio || 'email') === c}
          <div class={['grid transition-[grid-template-rows,opacity] duration-240 ease-p motion-reduce:transition-none', aberto ? 'grid-rows-[1fr] opacity-100 [&+&]:mt-3' : 'grid-rows-[0fr] opacity-0 invisible']} class:aberto>
            <div class="overflow-hidden min-h-0 p-0.5 -m-0.5">
              <label for={id} class="block font-medium mb-2">{rot}</label>
              {#if c === 'email'}
                <input {id} name="email" type="email" bind:value={r.email} maxlength="160" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" inputmode="email" placeholder="nome@exemplo.pt" aria-describedby="e-email" aria-invalid={erros.email ? 'true' : undefined} class={campoTx} />
              {:else}
                <input {id} name="telefone" type="tel" bind:value={r.telefone} maxlength="20" autocomplete="tel" enterkeyhint="next" inputmode="tel" placeholder="912 345 678" aria-describedby="e-telefone" aria-invalid={erros.telefone ? 'true' : undefined} class={campoTx} />
              {/if}
            </div>
          </div>
        {/each}
        <p class={[erroCls, 'not-empty:mt-3']} role="alert" id="e-email">{erros.email ?? ''}</p>
        <p class={[erroCls, 'not-empty:mt-3']} role="alert" id="e-telefone">{erros.telefone ?? ''}</p>
      </section>
      {/if}

      {#if visivel('mensagem')}
      <section data-passo="mensagem" data-ativo class={[ssr('mensagem'), 'grid gap-3 min-w-0', js && anim]} aria-labelledby="q-mensagem">
        <h2 id="q-mensagem" class={q}><label for="f-msg" class="font-[inherit]">Quer acrescentar alguma coisa? <span class="text-meio font-normal text-[.9375rem]">(opcional)</span></label></h2>
        <textarea id="f-msg" name="mensagem" bind:value={r.mensagem} rows="4" maxlength="2000" placeholder="Por exemplo: o que o levou a contactar-nos." class={[campoTx, 'resize-y']}></textarea>
      </section>
      {/if}

      {#if js && !feito && passo === 'resumo'}
      <section data-passo="resumo" data-ativo class={['grid gap-3 min-w-0', anim]} aria-labelledby="q-resumo">
        <h2 id="q-resumo" class={q} tabindex="-1">Confirme o seu pedido</h2>
        <dl class="m-0 grid border-t border-linha">
          {#each resumo as [k, v, p]}
            <div class="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 py-3 border-b border-linha items-start">
              <dt class="text-meio text-sm col-start-1">{k}</dt>
              <dd class="m-0 col-start-1 wrap-anywhere">{v}</dd>
              <button type="button" class="col-start-2 row-span-2 row-start-1 font-[inherit] font-medium bg-transparent border-0 text-k underline decoration-o decoration-[1.5px] underline-offset-[5px] min-h-11 min-w-11 px-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ot focus-visible:rounded" aria-label={`Editar ${k.toLowerCase()}`} onclick={() => editar(p)}>Editar</button>
            </div>
          {/each}
        </dl>
      </section>
      {/if}

      {#if feito}
      <section data-passo="feito" data-ativo bind:this={feitoEl} class="grid gap-3 min-w-0 animate-entra focus:outline-none" tabindex="-1" aria-labelledby="q-feito">
        <h2 id="q-feito" class={q}>Pedido recebido.</h2>
        <p class="m-0 text-lg max-w-[44ch]">Obrigado pelo seu contacto. Vamos analisar a informação e entraremos em contacto através do meio que escolheu.</p>
      </section>
      {/if}
    </div>

    <div class="absolute -left-[9999px] size-px overflow-hidden" aria-hidden="true"><label>Website<input name="website" bind:value={r.website} tabindex="-1" autocomplete="off" /></label></div>
    <input type="hidden" name="t" value={js ? '0' : ''} />

    <p bind:this={estadoEl} class={['m-0 empty:hidden focus:outline-none', estado.tipo === 'erro' && 'animate-linha p-4 rounded-xl border border-ot bg-folha']} role="status" aria-live="polite" tabindex="-1">{#if estado.texto}{estado.texto}{#if estado.tipo === 'erro'}<a class="text-inherit font-semibold inline-block py-3" href={`mailto:${email}`}>{email}</a>.{/if}{/if}</p>

    {#if !feito}
    <div class="flex flex-wrap gap-3 items-center">
      {#if js && i > 0}<button class={[cta, 'sec']} type="button" onclick={() => { voltarAoResumo = false; mostra(i - 1); }}>Voltar</button>{/if}
      {#if passo !== 'resumo'}
        <button class={[cta, 'ml-auto ssr-so-com-js']} type="button" onclick={seguinte}><span>{textoAvancar}</span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></button>
      {/if}
      {#if !js || passo === 'resumo'}
        <button class={[cta, !js && 'ssr-so-sem-js', 'ml-auto max-[480px]:order-first max-[480px]:w-full max-[480px]:ml-0 max-[480px]:justify-between']} type="submit" disabled={aEnviar} aria-busy={aEnviar || undefined}><span>{aEnviar ? 'A enviar…' : 'Enviar pedido'}</span><i aria-hidden="true" class={aEnviar ? 'animate-spin motion-reduce:animate-none' : ''}><svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg></i></button>
      {/if}
    </div>
    {/if}
    <p class="text-[14px] text-meio m-0">Usamos estes dados apenas para responder ao seu pedido. <a class="text-inherit inline-block py-3" href="/privacidade/">Política de Privacidade</a>.</p>
  </form>

</div>
