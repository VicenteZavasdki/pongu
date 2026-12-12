<script lang="ts">
  import { FILTROS, quando, resumoHoje, type Filtro, type Lead } from '../../lib/crm.ts';
  import Chip from './Chip.svelte';
  import Blocos from './Blocos.svelte';
  const { leads, abrir }: { leads: Lead[]; abrir: (id: number) => void } = $props();
  let filtro = $state<Filtro | null>(null);
  const r = $derived(resumoHoje(leads, Date.now(), filtro));
</script>

<header class="topo"><h1>Hoje</h1><p>Os próximos passos, por data.</p></header>
<ul class="cartoes" aria-label="Resumo">
  {#each Object.entries(FILTROS) as [k, [rotulo]] (k)}
    <li><button class="cartao" class:destaque={k === 'quentes' && r.contagens.quentes > 0} aria-pressed={filtro === k}
      onclick={() => (filtro = filtro === k ? null : (k as Filtro))}><b>{r.contagens[k as Filtro]}</b><span>{rotulo}</span></button></li>
  {/each}
</ul>
{#if filtro}
  <p class="filtro">A mostrar: {FILTROS[filtro][0]} ({r.total}). <button class="btn sec" onclick={() => (filtro = null)}>Mostrar todos</button></p>
{/if}
{#if r.grupos.length === 0}
  <p class="vazio">{filtro ? 'Nenhum lead nesta lista.' : 'Tudo em dia. Não há passos para os próximos 7 dias.'}</p>
{/if}
{#each r.grupos as g (`${filtro}${g.titulo}`)}
  <h2 class="sec">{g.titulo} <span>{g.itens.length}</span></h2>
  <Blocos itens={g.itens}>{#snippet children(visiveis)}<ol class="lista">
    {#each visiveis as lead (lead.id)}
      <li><button class="linha" onclick={() => abrir(lead.id)}>
        <Chip p={lead.prioridade} />
        <span class="quem"><strong>{lead.negocio}</strong>
          <small><span class:atraso={!!lead.passo_em && lead.passo_em < r.hoje}>{quando(lead.passo_em, r.hoje)}</span> · {lead.passo || 'Sem passo'} · {lead.zona}</small></span>
      </button></li>
    {/each}
  </ol>{/snippet}</Blocos>
{/each}
