<script lang="ts">
  import { ESTADOS, ROTULO, haDias, type Lead } from '../../lib/crm.ts';
  import Chip from './Chip.svelte';
  import Blocos from './Blocos.svelte';
  const { titulo, leads, abrir, fixo = false }: { titulo: string; leads: Lead[]; abrir: (id: number) => void; fixo?: boolean } = $props();
  let q = $state(''), estado = $state(''), prioridade = $state(''), zona = $state('');
  const zonas = $derived([...new Set(leads.map((l) => l.zona))].sort());
  const vistas = $derived(leads.filter((l) =>
    (!estado || l.estado === estado) && (!prioridade || l.prioridade === prioridade) && (!zona || l.zona === zona)
    && (!q.trim() || [l.negocio, l.nome, l.contacto, l.areas].join(' ').toLowerCase().includes(q.trim().toLowerCase()))));
</script>

<header class="topo"><h1>{titulo}</h1><p>{leads.length} no total</p></header>
<form class="filtros" role="search" aria-label="Filtrar {titulo.toLowerCase()}" onsubmit={(e) => e.preventDefault()}>
  <label class="campo"><span>Pesquisar</span><input type="search" bind:value={q} placeholder="Negócio, nome ou contacto" /></label>
  {#if !fixo}
    <label class="campo"><span>Estado</span><select bind:value={estado}><option value="">Todos</option>{#each ESTADOS as e}<option value={e}>{ROTULO[e]}</option>{/each}</select></label>
  {/if}
  <label class="campo"><span>Prioridade</span><select bind:value={prioridade}><option value="">Todas</option><option>Quente</option><option>Morno</option><option>Fora</option></select></label>
  <label class="campo"><span>Zona</span><select bind:value={zona}><option value="">Todas</option>{#each zonas as z}<option>{z}</option>{/each}</select></label>
</form>
{#if leads.length === 0}
  <p class="vazio">{fixo ? 'Ainda não há clientes. Quando um lead passar a cliente, aparece aqui.' : 'Ainda não há leads. Aparecem aqui quando alguém preencher o formulário de contacto. Também pode acrescentar um negócio no Hoje.'}</p>
{:else if vistas.length === 0}
  <p class="vazio">Nenhum lead corresponde aos filtros.</p>
{:else}
  {#key [q, estado, prioridade, zona].join("|")}
  <Blocos itens={vistas}>{#snippet children(visiveis)}<div class="tabela">
    <table>
      <caption>{vistas.length} {vistas.length === 1 ? 'lead' : 'leads'}, mais recentes primeiro</caption>
      <thead><tr><th scope="col">Negócio</th><th scope="col">Prioridade</th><th scope="col">Estado</th><th scope="col" class="esconde">Zona</th><th scope="col" class="esconde">Contacto</th><th scope="col">Entrada</th></tr></thead>
      <tbody>
        {#each visiveis as l (l.id)}
          <tr>
            <th scope="row"><button onclick={() => abrir(l.id)}>{l.negocio}</button></th>
            <td><Chip p={l.prioridade} /></td>
            <td><span class="chip estado">{ROTULO[l.estado]}</span></td>
            <td class="esconde">{l.zona}</td>
            <td class="esconde">{l.contacto}</td>
            <td class="num">{haDias(l.criado)}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>{/snippet}</Blocos>
  {/key}
{/if}
