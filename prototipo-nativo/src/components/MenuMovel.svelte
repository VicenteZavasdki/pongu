<script lang="ts">
  // Menu do telemóvel: abre por cima da página, fecha com Esc e bloqueia o scroll por trás.
  let { links, aqui }: { links: [string, string][]; aqui: string } = $props();
  let aberto = $state(false);
  let botao: HTMLButtonElement;
  $effect(() => { document.documentElement.classList.toggle('overflow-hidden', aberto); });
  function tecla(e: KeyboardEvent) { if (e.key === 'Escape' && aberto) { aberto = false; botao.focus(); } }
</script>

<svelte:window onkeydown={tecla} />
<div class="md:hidden">
  <button bind:this={botao} type="button" class="min-h-11 rounded-full border border-tinta/40 px-4 text-[15px] font-medium" aria-expanded={aberto} aria-controls="menu-movel" onclick={() => (aberto = !aberto)}>{aberto ? 'Fechar' : 'Menu'}</button>
  {#if aberto}
    <div id="menu-movel" class="fixed inset-x-0 top-[72px] bottom-0 z-40 flex flex-col gap-8 bg-papel px-6 pt-6 pb-10 animate-entra motion-reduce:animate-none">
      <ul class="m-0 list-none p-0">
        {#each links as [href, texto], i}
          <li class="border-b animate-entra motion-reduce:animate-none" style:animation-delay={`${i * 30}ms`}><a {href} class="block py-4 text-2xl font-medium no-underline" aria-current={aqui === href ? 'page' : undefined}>{texto}</a></li>
        {/each}
      </ul>
      <a href="/contacto/" class="inline-flex h-12 items-center justify-between rounded-full bg-tinta pl-5 pr-2 font-semibold text-papel no-underline">Falar com a Pongu <i class="grid size-8 place-items-center rounded-full bg-laranja text-tinta" aria-hidden="true">↗</i></a>
    </div>
  {/if}
</div>
