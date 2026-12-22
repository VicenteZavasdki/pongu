<script lang="ts">
  import { ESTADOS, ROTULO, quando, type Lead, type Estado } from '../../lib/crm.ts';
  import { hojeLisboa } from '../../lib/passos.ts';
  import Chip from './Chip.svelte';
  import Blocos from './Blocos.svelte';
  const { leads, abrir, mover }: { leads: Lead[]; abrir: (id: number) => void; mover: (id: number, e: Estado) => void } = $props();
  let a_arrastar = $state<number | null>(null);
  let alvo = $state<Estado | null>(null);
  let aba = $state<Estado>('novo'); // só no telemóvel: uma lista de cada vez
  const hoje = hojeLisboa();
  const soltar = (e: Estado) => { if (a_arrastar !== null) mover(a_arrastar, e); a_arrastar = alvo = null; };
</script>

<header class="topo"><h1>Pipeline</h1><p class="so-largo">Arraste um cartão para mudar o estado, ou use o seletor do estado no cartão.</p></header>
<div class="abas" role="group" aria-label="Estado">
  {#each ESTADOS as e (e)}
    <button aria-pressed={aba === e} onclick={() => (aba = e)}><span>{ROTULO[e]}</span><b>{leads.filter((l) => l.estado === e).length}</b></button>
  {/each}
</div>
<div class="colunas">
  {#each ESTADOS as e (e)}
    {@const col = leads.filter((l) => l.estado === e)}
    <section class="coluna" class:ativa={aba === e} class:alvo={alvo === e} aria-labelledby="col-{e}"
      ondragover={(ev) => { ev.preventDefault(); alvo = e; }} ondragleave={() => (alvo = null)} ondrop={(ev) => { ev.preventDefault(); soltar(e); }}>
      <h2 id="col-{e}">{ROTULO[e]} <span>{col.length}</span></h2>
      {#if col.length === 0}
        <p class="vazio">Nada aqui.</p>
      {:else}
        <Blocos itens={col}>{#snippet children(visiveis)}<ul>
          {#each visiveis as l (l.id)}
            <li class="cx" class:a-arrastar={a_arrastar === l.id} draggable="true"
              ondragstart={(ev) => { a_arrastar = l.id; ev.dataTransfer?.setData('text/plain', String(l.id)); }} ondragend={() => (a_arrastar = alvo = null)}>
              <button class="abrir" onclick={() => abrir(l.id)}>{l.negocio}</button>
              <div class="meta"><Chip p={l.prioridade} /><span>{l.zona}</span></div>
              {#if l.areas}<p class="areas">{l.areas}</p>{/if}
              {#if l.passo}<p class="passo"><span class:atraso={!!l.passo_em && l.passo_em < hoje}>{quando(l.passo_em, hoje)}</span> · {l.passo}</p>{/if}
              <label class="mover"><span class="sr">Mudar o estado de {l.negocio}</span>
                <select value={l.estado} onchange={(ev) => mover(l.id, ev.currentTarget.value as Estado)}>
                  {#each ESTADOS as o}<option value={o}>{ROTULO[o]}</option>{/each}
                </select>
              </label>
            </li>
          {/each}
        </ul>{/snippet}</Blocos>
      {/if}
    </section>
  {/each}
</div>
