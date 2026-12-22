<script lang="ts">
  import { tick, type Snippet } from 'svelte';
  import type { Lead } from '../../lib/crm.ts';
  const BLOCO = 50;
  const { itens, children }: { itens: Lead[]; children: Snippet<[Lead[]]> } = $props();
  let limite = $state(BLOCO);
  let caixa: HTMLElement;
  const faltam = $derived(itens.length - limite);
  // O foco segue para o primeiro lead novo: no último bloco o botão desaparece.
  async function mais() {
    const antes = limite;
    limite += BLOCO;
    await tick();
    caixa.querySelectorAll('li, tbody tr')[antes]?.querySelector<HTMLElement>('button, input')?.focus();
  }
</script>

<div bind:this={caixa}>
  {@render children(itens.slice(0, limite))}
  {#if faltam > 0}
    <p class="mais"><button class="btn sec" onclick={mais}>Mostrar mais {Math.min(BLOCO, faltam)}</button> <span>{limite} de {itens.length}</span></p>
  {/if}
</div>
