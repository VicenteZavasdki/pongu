<script lang="ts">
  // Exemplo visual: a ficha de um restaurante no Google, antes e depois da Pongu.
  type Linha = { campo: string; valor: string; nota: string };
  const fichas: Record<'antes' | 'depois', Linha[]> = {
    antes: [
      { campo: 'Horário', valor: 'Domingo: aberto até às 22:00', nota: 'fecha às 15:00 desde maio' },
      { campo: 'Menu', valor: 'pdf · atualizado em 2022', nota: 'preços antigos' },
      { campo: 'Fotos', valor: 'Só a fachada', nota: 'nenhuma dos pratos' },
    ],
    depois: [
      { campo: 'Horário', valor: 'Domingo: das 12:00 às 15:00', nota: 'certo e confirmado' },
      { campo: 'Menu', valor: 'online · desta semana', nota: 'com preços e pratos do dia' },
      { campo: 'Fotos', valor: 'Arroz de pato · Bacalhau à Brás · Pudim', nota: 'fotos dos pratos' },
    ],
  };
  let vista = $state<'antes' | 'depois'>('antes');
</script>

<figure class="m-0 grid gap-4" aria-label="Exemplo do que um cliente vê no Google, antes e depois da Pongu">
  <div class="relative grid w-fit grid-cols-2 rounded-full bg-tinta/6 p-1 text-sm font-medium" role="group" aria-label="Ver a ficha">
    <span class="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-folha shadow-sm transition-[translate] duration-300 ease-suave motion-reduce:transition-none" class:translate-x-full={vista === 'depois'} aria-hidden="true"></span>
    {#each [['antes', 'Antes'], ['depois', 'Com a Pongu']] as [v, t]}
      <button type="button" class="relative min-h-10 px-4" aria-pressed={vista === v} onclick={() => (vista = v as 'antes' | 'depois')}>{t}</button>
    {/each}
  </div>
  <div class="rounded-3xl bg-folha p-6 shadow-[0_1px_2px_rgb(17_17_17/.04),0_12px_32px_rgb(17_17_17/.06)]">
    <p class="m-0 text-xl font-semibold">Tasca do Exemplo</p>
    <p class="m-0 text-sm text-meio">4,3 ★ · 212 avaliações · Restaurante · Amarante</p>
    {#key vista}
      <dl class="m-0 mt-4 grid animate-entra motion-reduce:animate-none" aria-live="polite">
        {#each fichas[vista] as l}
          <div class="grid gap-0.5 border-t py-3">
            <dt class="text-[13px] text-meio">{l.campo}</dt>
            <dd class="m-0">{l.valor}</dd>
            <dd class={['m-0 text-sm font-medium', vista === 'antes' ? 'text-laranja-texto line-through decoration-1' : 'text-[#2f6b3a]']}>{l.nota}</dd>
          </div>
        {/each}
      </dl>
    {/key}
  </div>
  <figcaption class="text-sm text-meio">Restaurante fictício. Carregue em "Com a Pongu" para ver a diferença.</figcaption>
</figure>
