<script lang="ts">
  import { ESTADOS, ROTULO, type Lead, type Estado } from '../../lib/crm.ts';
  import Chip from './Chip.svelte';
  const { leads, abrir, mover }: { leads: Lead[]; abrir: (id: number) => void; mover: (id: number, e: Estado) => void } = $props();
  let a_arrastar = $state<number | null>(null);
  let alvo = $state<Estado | null>(null);
  const soltar = (e: Estado) => { if (a_arrastar !== null) mover(a_arrastar, e); a_arrastar = alvo = null; };
</script>

<header class="topo"><h1>Pipeline</h1><p>Arraste um cartão para mudar o estado, ou use o seletor "Mover para".</p></header>
<div class="colunas">
  {#each ESTADOS as e (e)}
    {@const col = leads.filter((l) => l.estado === e)}
    <section class="coluna" class:alvo={alvo === e} aria-labelledby="col-{e}"
      ondragover={(ev) => { ev.preventDefault(); alvo = e; }} ondragleave={() => (alvo = null)} ondrop={(ev) => { ev.preventDefault(); soltar(e); }}>
      <h2 id="col-{e}">{ROTULO[e]} <span>{col.length}</span></h2>
      {#if col.length === 0}
        <p class="vazio">Nada aqui.</p>
      {:else}
        <ul>
          {#each col as l (l.id)}
            <li class="cx" class:a-arrastar={a_arrastar === l.id} draggable="true"
              ondragstart={(ev) => { a_arrastar = l.id; ev.dataTransfer?.setData('text/plain', String(l.id)); }} ondragend={() => (a_arrastar = alvo = null)}>
              <button class="abrir" onclick={() => abrir(l.id)}>{l.negocio}</button>
              <div class="meta"><Chip p={l.prioridade} /><span>{l.zona}</span></div>
              <p class="areas">{l.areas}</p>
              <label class="mover"><span class="sr">Mover {l.negocio} para</span>
                <select value={l.estado} onchange={(ev) => mover(l.id, ev.currentTarget.value as Estado)}>
                  {#each ESTADOS as o}<option value={o}>Mover para: {ROTULO[o]}</option>{/each}
                </select>
              </label>
            </li>
          {/each}
        </ul>
      {/if}
    </section>
  {/each}
</div>
