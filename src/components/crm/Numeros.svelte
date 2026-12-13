<script lang="ts">
  import { lerFunil } from '../../lib/crm.ts';
  import { funil, parte, duracao, MINIMO } from '../../lib/funil.ts';
  const dados = lerFunil().then(funil);
</script>

<header class="topo"><h1>Números</h1><p>Desde o primeiro lead</p></header>
{#await dados}
  <p class="aviso" role="status">A carregar números…</p>
{:then d}
  {#if d.total.entraram === 0}
    <p class="vazio">Ainda não há leads. Os números aparecem aqui com o primeiro pedido.</p>
  {:else}
    <p class="resposta">{#if d.resposta !== null}Primeira resposta: <strong>{duracao(d.resposta)}</strong>, valor do meio de {d.comResposta} {d.comResposta === 1 ? 'lead respondido' : 'leads respondidos'}.{:else}Ainda sem tempos de resposta.{/if}</p>
    <div class="tabela numeros">
      <table>
        <caption>Até onde chegaram os leads, por origem{d.total.entraram < MINIMO ? `. Percentagens só a partir de ${MINIMO} leads` : ''}</caption>
        <thead><tr><th scope="col">Origem</th><th scope="col">Entraram</th><th scope="col">Respondidos</th><th scope="col">Proposta</th><th scope="col">Clientes</th></tr></thead>
        <tbody>
          {#each [d.total, ...d.origens] as o, i (i)}
            <tr><th scope="row">{o.origem}</th><td class="num">{o.entraram}</td><td class="num">{parte(o.responderam, o.entraram)}</td><td class="num">{parte(o.proposta, o.entraram)}</td><td class="num">{parte(o.clientes, o.entraram)}</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
{:catch e}
  <p class="aviso erro" role="alert">Não foi possível carregar os números. {(e as Error).message}</p>
{/await}
