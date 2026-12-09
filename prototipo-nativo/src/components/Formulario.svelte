<script lang="ts">
  // Formulário de contacto em passos. Cada passo é descrito numa lista: pergunta, campo e validação.
  import { tick } from 'svelte';
  import { fly } from 'svelte/transition';
  import { negocios, areas, RE_EMAIL } from '../lib/contacto';

  let { email }: { email: string } = $props();

  type Dados = { nome: string; negocio: string; areas: string[]; meio: 'email' | 'telefone' | ''; email: string; telefone: string; mensagem: string };
  type Passo = { id: string; pergunta: string; rotulo: string; valida: (d: Dados) => string; resposta: (d: Dados) => string };

  const nomeDe = (lista: readonly (readonly string[])[], v: string) => lista.find(([x]) => x === v)?.[1] ?? '';
  const telefoneValido = (v: string) => /^\+?[\d\s]+$/.test(v) && v.replace(/\D/g, '').length >= 9 && v.replace(/\D/g, '').length <= 15;

  const passos: Passo[] = [
    { id: 'nome', pergunta: 'Antes de mais, como se chama?', rotulo: 'Nome',
      valida: (d) => (!d.nome.trim() ? 'Escreva o seu nome.' : ''), resposta: (d) => d.nome.trim() },
    { id: 'negocio', pergunta: 'Que tipo de negócio tem?', rotulo: 'Negócio',
      valida: (d) => (d.negocio ? '' : 'Escolha o tipo de negócio.'), resposta: (d) => nomeDe(negocios, d.negocio) },
    { id: 'areas', pergunta: 'O que gostaria de melhorar no seu negócio?', rotulo: 'A melhorar',
      valida: (d) => (d.areas.length ? '' : 'Escolha pelo menos uma opção.'), resposta: (d) => d.areas.map((a) => nomeDe(areas, a)).join(' · ') },
    { id: 'meio', pergunta: 'Como prefere que entremos em contacto consigo?', rotulo: 'Contacto por',
      valida: (d) => (d.meio ? '' : 'Escolha como prefere ser contactado.'), resposta: (d) => (d.meio === 'email' ? 'Email' : d.meio === 'telefone' ? 'Telefone' : '') },
    { id: 'contacto', pergunta: 'Onde o podemos contactar?', rotulo: 'Contacto',
      valida: (d) => d.meio === 'telefone'
        ? (!d.telefone.trim() ? 'Escreva o seu telefone.' : telefoneValido(d.telefone.trim()) ? '' : 'Este número não parece válido. Use 9 a 15 dígitos, por exemplo: 912 345 678')
        : (!d.email.trim() ? 'Escreva o seu email.' : RE_EMAIL.test(d.email.trim()) ? '' : 'Este email não parece válido. Confirme, por exemplo: nome@exemplo.pt'),
      resposta: (d) => (d.meio === 'telefone' ? d.telefone : d.email).trim() },
    { id: 'mensagem', pergunta: 'Quer acrescentar alguma coisa?', rotulo: 'Mensagem', valida: () => '', resposta: (d) => d.mensagem.trim() },
    { id: 'resumo', pergunta: 'Confirme o seu pedido', rotulo: '', valida: () => '', resposta: () => '' },
  ];

  let d = $state<Dados>({ nome: '', negocio: '', areas: [], meio: '', email: '', telefone: '', mensagem: '' });
  let website = $state(''); // isco para robôs
  let atual = $state(0);
  let direcao = $state(1);
  let erro = $state('');
  let editarDoResumo = $state(false);
  let fase = $state<'a-preencher' | 'a-enviar' | 'enviado' | 'falhou'>('a-preencher');
  let respondidos = $state(0); // o painel só mostra passos já ultrapassados
  const inicio = Date.now();
  let palco: HTMLElement;

  const passo = $derived(passos[atual]);
  const ultimo = passos.length - 1;
  const textoSeguinte = $derived(passo.id === 'mensagem' && !d.mensagem.trim() ? 'Saltar' : editarDoResumo ? 'Guardar' : 'Continuar');
  const painel = $derived(passos.slice(0, respondidos).filter((p) => p.rotulo && p.resposta(d)));

  // Erro some assim que a resposta passa a ser válida
  $effect(() => { if (erro && !passo.valida(d)) erro = ''; });

  async function ir(n: number) {
    direcao = n >= atual ? 1 : -1;
    atual = n;
    respondidos = Math.max(respondidos, n);
    erro = '';
    await tick();
    palco?.querySelector<HTMLElement>('input:checked, input:not([type=hidden]), textarea, h2[tabindex]')?.focus({ preventScroll: true });
  }

  function seguinte() {
    erro = passo.valida(d);
    if (erro) return;
    if (editarDoResumo && passo.id !== 'meio') { editarDoResumo = false; return ir(ultimo); }
    ir(atual + 1);
  }

  function editar(id: string) { editarDoResumo = true; ir(passos.findIndex((p) => p.id === id)); }

  function escolherArea(v: string, marcada: boolean) {
    if (marcada) d.areas = d.areas.filter((a) => (a === 'nao-sei') === (v === 'nao-sei'));
  }

  function teclaEnter(e: KeyboardEvent) {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLButtonElement) return;
    e.preventDefault();
    passo.id === 'resumo' ? enviar() : seguinte();
  }

  async function enviar() {
    const falha = passos.findIndex((p) => p.valida(d));
    if (falha >= 0) { editarDoResumo = true; await ir(falha); erro = passos[falha].valida(d); return; }
    fase = 'a-enviar';
    try {
      const r = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ nome: d.nome.trim(), negocio: d.negocio, areas: d.areas, meio: d.meio, contacto: passos[4].resposta(d), mensagem: d.mensagem.trim(), website, t: Date.now() - inicio }),
      });
      const j = await r.json().catch(() => ({}));
      fase = r.ok && j?.ok ? 'enviado' : 'falhou';
    } catch { fase = 'falhou'; }
  }

  const caixa = 'w-full min-h-13 rounded-xl border border-borda bg-folha px-4 py-3 text-base transition-colors focus-visible:border-tinta focus-visible:outline-2 focus-visible:outline-offset-2 aria-invalid:border-laranja-texto';
  const cartao = 'group relative flex min-h-14 cursor-pointer items-center gap-4 rounded-2xl border border-borda bg-folha p-4 transition-[border-color,box-shadow,transform] duration-200 active:scale-[.985] has-checked:border-tinta has-checked:shadow-[inset_0_0_0_1px_var(--color-tinta)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-laranja-texto pointer-fine:hover:border-meio';
  const marca = 'grid size-6 flex-none place-items-center border-[1.5px] border-borda transition-colors group-has-checked:border-tinta group-has-checked:bg-laranja';
  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
</script>

{#snippet visto()}
  <svg class="size-3.5 scale-60 fill-none stroke-tinta stroke-[2.5] opacity-0 transition duration-200 group-has-checked:scale-100 group-has-checked:opacity-100" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5" /></svg>
{/snippet}

{#snippet opcoes(nome: string, tipo: 'radio' | 'checkbox', lista: readonly (readonly string[])[])}
  <div class="grid gap-3 sm:grid-cols-2">
    {#each lista as [v, t, s]}
      <label class={[cartao, v === 'nao-sei' && 'sm:col-span-2']}>
        {#if tipo === 'checkbox'}
          <input class="absolute inset-0 cursor-pointer opacity-0" type="checkbox" name={nome} value={v} bind:group={d.areas} onchange={(e) => escolherArea(v, e.currentTarget.checked)} />
        {:else if nome === 'negocio'}
          <input class="absolute inset-0 cursor-pointer opacity-0" type="radio" name={nome} value={v} bind:group={d.negocio} />
        {:else}
          <input class="absolute inset-0 cursor-pointer opacity-0" type="radio" name={nome} value={v} bind:group={d.meio} />
        {/if}
        <span class={[marca, tipo === 'radio' ? 'rounded-full' : 'rounded-[7px]']}>{@render visto()}</span>
        <span class="grid gap-0.5"><b class="font-semibold">{t}</b>{#if s}<small class="text-sm text-meio">{s}</small>{/if}</span>
      </label>
    {/each}
  </div>
{/snippet}

<div class="grid items-start gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,1fr)] lg:gap-x-16">
  <aside class={['self-start rounded-3xl bg-tinta p-5 text-papel lg:sticky lg:top-24 lg:col-start-2 lg:p-7', (passo.id === 'resumo' || fase === 'enviado') && 'max-lg:hidden']} aria-hidden="true">
    <p class="m-0 mb-4 text-xl font-medium">O seu pedido</p>
    {#if painel.length}
      <dl class="m-0 grid">
        {#each painel as p (p.id)}
          <div class="border-t border-linha-escura py-3 animate-surge motion-reduce:animate-none">
            <dt class="text-[13px] text-claro">{p.rotulo}</dt>
            <dd class={['m-0 mt-0.5 wrap-anywhere', p.id === 'mensagem' && 'line-clamp-3']}>{p.resposta(d)}</dd>
          </div>
        {/each}
      </dl>
    {:else}
      <p class="m-0 text-[15px] text-claro">Ainda vazio. Vai-se preenchendo à medida que responde.</p>
    {/if}
  </aside>

  <div class="grid max-w-[600px] gap-6 pb-16 lg:col-start-1 lg:row-start-1">
    <div class="h-[3px] overflow-hidden rounded-full bg-tinta/10" role="progressbar" aria-label="Progresso do formulário" aria-valuemin={1} aria-valuemax={passos.length} aria-valuenow={atual + 1} aria-valuetext={`Passo ${atual + 1} de ${passos.length}`}>
      <div class="h-full origin-left bg-laranja transition-transform duration-300 ease-suave motion-reduce:transition-none" style:transform={`scaleX(${fase === 'enviado' ? 1 : (atual + 1) / passos.length})`}></div>
    </div>

    {#if fase === 'enviado'}
      <section class="grid gap-3 animate-entra motion-reduce:animate-none" aria-live="polite">
        <h2 class="m-0 text-pergunta">Pedido recebido.</h2>
        <p class="m-0 max-w-[44ch] text-lg">Obrigado pelo seu contacto. Vamos analisar a informação e entraremos em contacto através do meio que escolheu.</p>
      </section>
    {:else}
      <form class="grid gap-6" novalidate onsubmit={(e) => { e.preventDefault(); enviar(); }} onkeydown={teclaEnter}>
        <div class="grid" bind:this={palco}>
          {#key atual}
            <section class="col-start-1 row-start-1 grid min-w-0 gap-3" in:fly={{ y: 12 * direcao, duration: reduz ? 0 : 240 }} aria-labelledby={`q-${passo.id}`}>
              <h2 id={`q-${passo.id}`} class="m-0 mb-2 text-pergunta leading-tight" tabindex={passo.id === 'resumo' ? -1 : undefined}>
                {#if passo.id === 'nome'}<label for="f-nome">{passo.pergunta}</label>
                {:else if passo.id === 'mensagem'}<label for="f-msg">{passo.pergunta} <span class="text-[15px] font-normal text-meio">(opcional)</span></label>
                {:else}{passo.pergunta}{/if}
              </h2>

              {#if passo.id === 'nome'}
                <input id="f-nome" class={caixa} bind:value={d.nome} maxlength="80" autocomplete="name" autocapitalize="words" enterkeyhint="next" aria-invalid={!!erro} aria-describedby="erro" />
              {:else if passo.id === 'negocio'}
                {@render opcoes('negocio', 'radio', negocios)}
              {:else if passo.id === 'areas'}
                <p class="-mt-3 mb-1 text-[15px] text-meio">Pode escolher mais do que uma opção.</p>
                {@render opcoes('areas', 'checkbox', areas)}
              {:else if passo.id === 'meio'}
                {@render opcoes('meio', 'radio', [['email', 'Email'], ['telefone', 'Telefone']])}
              {:else if passo.id === 'contacto'}
                {#if d.meio === 'telefone'}
                  <label for="f-tel" class="font-medium">Telefone</label>
                  <input id="f-tel" class={caixa} type="tel" bind:value={d.telefone} maxlength="20" autocomplete="tel" inputmode="tel" placeholder="912 345 678" enterkeyhint="next" aria-invalid={!!erro} aria-describedby="erro" />
                {:else}
                  <label for="f-email" class="font-medium">Email</label>
                  <input id="f-email" class={caixa} type="email" bind:value={d.email} maxlength="160" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" placeholder="nome@exemplo.pt" enterkeyhint="next" aria-invalid={!!erro} aria-describedby="erro" />
                {/if}
              {:else if passo.id === 'mensagem'}
                <textarea id="f-msg" class={[caixa, 'resize-y']} rows="4" maxlength="2000" bind:value={d.mensagem} placeholder="Por exemplo: o que o levou a contactar-nos."></textarea>
              {:else}
                <dl class="m-0 grid border-t">
                  {#each passos.slice(0, -1).filter((p) => p.id !== 'meio') as p}
                    <div class="grid grid-cols-[1fr_auto] items-start gap-x-3 gap-y-0.5 border-b py-3">
                      <dt class="text-sm text-meio">{p.id === 'contacto' ? (d.meio === 'telefone' ? 'Telefone' : 'Email') : p.rotulo}</dt>
                      <dd class="col-start-1 m-0 wrap-anywhere">{p.resposta(d) || '—'}</dd>
                      <button type="button" class="col-start-2 row-span-2 row-start-1 min-h-11 min-w-11 px-1 font-medium underline decoration-laranja decoration-[1.5px] underline-offset-[5px]" aria-label={`Editar ${p.rotulo.toLowerCase()}`} onclick={() => editar(p.id)}>Editar</button>
                    </div>
                  {/each}
                </dl>
              {/if}

              <p id="erro" class="m-0 font-medium text-laranja-texto empty:hidden" role="alert">{erro}</p>
            </section>
          {/key}
        </div>

        <div class="absolute -left-[9999px] size-px overflow-hidden" aria-hidden="true"><label>Website<input bind:value={website} tabindex="-1" autocomplete="off" /></label></div>

        {#if fase === 'falhou'}
          <p class="m-0 rounded-xl border border-laranja-texto bg-folha p-4 animate-surge" role="alert">Não foi possível enviar o pedido agora. As suas respostas foram mantidas: pode tentar novamente ou escrever-nos para <a class="font-semibold" href={`mailto:${email}`}>{email}</a>.</p>
        {/if}

        <div class="flex flex-wrap items-center gap-3">
          {#if atual > 0}
            <button type="button" class="min-h-11 rounded-full border border-tinta/40 px-5 text-[15px] font-semibold" onclick={() => { editarDoResumo = false; ir(atual - 1); }}>Voltar</button>
          {/if}
          {#if passo.id === 'resumo'}
            <button type="submit" class="ml-auto inline-flex min-h-11 items-center gap-3 rounded-full bg-tinta pr-2 pl-5 text-[15px] font-semibold text-papel disabled:cursor-wait disabled:opacity-60 max-[480px]:order-first max-[480px]:ml-0 max-[480px]:w-full max-[480px]:justify-between" disabled={fase === 'a-enviar'} aria-busy={fase === 'a-enviar'}>
              {fase === 'a-enviar' ? 'A enviar…' : 'Enviar pedido'}<i class="grid size-8 place-items-center rounded-full bg-laranja text-tinta" aria-hidden="true">↗</i>
            </button>
          {:else}
            <button type="button" class="ml-auto inline-flex min-h-11 items-center gap-3 rounded-full border border-tinta/40 pr-2 pl-5 text-[15px] font-semibold" onclick={seguinte}>
              {textoSeguinte}<i class="grid size-8 place-items-center rounded-full bg-laranja text-tinta" aria-hidden="true">→</i>
            </button>
          {/if}
        </div>
      </form>
    {/if}
    <p class="m-0 text-sm text-meio">Usamos estes dados apenas para responder ao seu pedido.</p>
  </div>
</div>
