<script lang="ts">
  import { ESTADOS, FILTROS, ROTULO, quando, resumoHoje, type Estado, type Filtro, type Lead } from '../../lib/crm.ts';
  import Chip from './Chip.svelte';
  import Blocos from './Blocos.svelte';
  const { leads, abrir, mover, adiar, acrescentar }: { leads: Lead[]; abrir: (id: number) => void; mover: (id: number, e: Estado) => Promise<string>; adiar: (id: number, n: number) => Promise<string>; acrescentar: () => void } = $props();
  let filtro = $state<Filtro | null>(null);
  const r = $derived(resumoHoje(leads, Date.now(), filtro));

  let a_escolher = $state(false), escolhidos = $state<number[]>([]), msg = $state(''), a_correr = $state(false);
  const filtrar = (f: Filtro | null) => { if (a_correr) return; filtro = f; escolhidos = []; msg = ''; };
  const juntar = (v: Lead[]) => { escolhidos = [...new Set([...escolhidos, ...v.map((l) => l.id)])]; };
  // Um de cada vez. Para no primeiro erro: os que faltam continuam escolhidos, para repetir.
  async function emGrupo(acao: (id: number) => Promise<string>) {
    if (a_correr) return;
    const ids = [...escolhidos];
    a_correr = true;
    let erro = '', feitos = 0;
    for (const id of ids) {
      msg = `A gravar ${feitos + 1} de ${ids.length}…`;
      erro = await acao(id);
      if (erro) break;
      feitos++;
      escolhidos = escolhidos.filter((x) => x !== id);
    }
    msg = erro ? `Gravados ${feitos} de ${ids.length}. Os outros continuam escolhidos. ${erro}` : `${feitos} ${feitos === 1 ? 'lead alterado' : 'leads alterados'}.`;
    a_correr = false;
  }
  function estadoEmGrupo(sel: HTMLSelectElement) {
    const e = sel.value as Estado;
    sel.value = '';
    if (confirm(`Mudar ${escolhidos.length} ${escolhidos.length === 1 ? 'lead' : 'leads'} para ${ROTULO[e]}?`)) emGrupo((id) => mover(id, e));
  }
</script>

<header class="topo"><h1>Hoje</h1><p>Os próximos passos, por data.</p>
  <div class="botoes"><button class="btn" onclick={acrescentar}>Acrescentar negócio</button>
  {#if r.grupos.length || a_escolher}<button class="btn sec" aria-pressed={a_escolher} disabled={a_correr} onclick={() => { a_escolher = !a_escolher; escolhidos = []; msg = ''; }}>{a_escolher ? 'Terminar' : 'Escolher vários'}</button>{/if}</div>
</header>
<ul class="cartoes" aria-label="Resumo">
  {#each Object.entries(FILTROS) as [k, [rotulo]] (k)}
    {#if k !== 'prazo' || r.contagens.prazo || filtro === 'prazo'}<li><button class="cartao" class:destaque={k === 'quentes' && r.contagens.quentes > 0} aria-pressed={filtro === k}
      onclick={() => filtrar(filtro === k ? null : (k as Filtro))}><b>{r.contagens[k as Filtro]}</b><span>{rotulo}</span></button></li>{/if}
  {/each}
</ul>
{#if filtro}
  <p class="filtro">A mostrar: {FILTROS[filtro][0]} ({r.total}). <button class="btn sec" onclick={() => filtrar(null)}>Mostrar todos</button></p>
{/if}
{#if a_escolher}
  <div class="em-grupo" role="group" aria-label="Ações para os leads escolhidos">
    <strong>{escolhidos.length} {escolhidos.length === 1 ? 'escolhido' : 'escolhidos'}</strong>
    <button class="btn sec" disabled={!escolhidos.length || a_correr} onclick={() => emGrupo((id) => adiar(id, 1))}>Adiar para amanhã</button>
    <button class="btn sec" disabled={!escolhidos.length || a_correr} onclick={() => emGrupo((id) => adiar(id, 7))}>Adiar 1 semana</button>
    <select aria-label="Mudar o estado dos escolhidos" disabled={!escolhidos.length || a_correr} onchange={(ev) => estadoEmGrupo(ev.currentTarget)}>
      <option value="">Mudar para…</option>{#each ESTADOS as e}<option value={e}>{ROTULO[e]}</option>{/each}
    </select>
    <span role="status">{msg}</span>
  </div>
{/if}
{#if r.grupos.length === 0}
  <p class="vazio">{filtro ? 'Nenhum lead nesta lista.' : 'Tudo em dia. Não há passos para os próximos 7 dias.'}</p>
{/if}
{#snippet dados(lead: Lead)}
  {@const n = r.repetidos.get(lead.id)}
  <Chip p={lead.prioridade} />
  <span class="quem"><strong>{lead.negocio}</strong>
    <small><span class:atraso={!!lead.passo_em && lead.passo_em < r.hoje}>{quando(lead.passo_em, r.hoje)}</span>{#if n}{' · +'}{n} {n === 1 ? 'pedido' : 'pedidos'}{/if} · {lead.passo || 'Sem passo'} · {lead.zona}</small></span>
{/snippet}
{#each r.grupos as g (`${filtro}${g.titulo}`)}
  <h2 class="sec">{g.titulo} <span>{g.itens.length}</span></h2>
  <Blocos itens={g.itens}>{#snippet children(visiveis)}
    {#if a_escolher}<p class="sel-grupo"><button class="btn sec" disabled={a_correr} onclick={() => juntar(visiveis)}>Escolher {visiveis.length === 1 ? 'este' : `estes ${visiveis.length}`}</button></p>{/if}
    <ol class="lista">
    {#each visiveis as lead (lead.id)}
      <li>{#if a_escolher}
        <label class="linha escolha"><input type="checkbox" value={lead.id} bind:group={escolhidos} disabled={a_correr} />{@render dados(lead)}</label>
      {:else}
        <button class="linha" onclick={() => abrir(lead.id)}>{@render dados(lead)}</button>
      {/if}</li>
    {/each}
  </ol>{/snippet}</Blocos>
{/each}
