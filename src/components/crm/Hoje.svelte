<script lang="ts">
  import { resumoHoje, type Lead } from '../../lib/crm.ts';
  import Chip from './Chip.svelte';
  const { leads, abrir }: { leads: Lead[]; abrir: (id: number) => void } = $props();
  const r = $derived(resumoHoje(leads));
</script>

<header class="topo"><h1>Hoje</h1><p>O que precisa de resposta primeiro.</p></header>
<ul class="cartoes" aria-label="Resumo">
  <li class="cartao"><b>{r.novos}</b><span>Novos</span></li>
  <li class="cartao" class:destaque={r.quentes > 0}><b>{r.quentes}</b><span>Quentes por responder</span></li>
  <li class="cartao"><b>{r.semResposta}</b><span>Sem resposta há mais de 2 dias</span></li>
  <li class="cartao"><b>{r.paradas}</b><span>Propostas paradas há mais de 5 dias</span></li>
</ul>
<h2 class="sec">O que atacar</h2>
{#if r.atacar.length === 0}
  <p class="vazio">Tudo em dia. Não há leads à espera de resposta.</p>
{:else}
  <ol class="lista">
    {#each r.atacar as { lead, motivo } (lead.id)}
      <li><button class="linha" onclick={() => abrir(lead.id)}>
        <Chip p={lead.prioridade} />
        <span class="quem"><strong>{lead.negocio}</strong><small>{motivo} · {lead.zona}</small></span>
      </button></li>
    {/each}
  </ol>
{/if}
