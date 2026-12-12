<script lang="ts">
  import { onMount } from 'svelte';
  import { ESTADOS, ROTULO, dataCurta, lerHistorico, lerNotas, guardarNota, type Lead, type Estado, type Nota, type Mudanca } from '../../lib/crm.ts';
  import Chip from './Chip.svelte';
  const { lead, fechar, mover }: { lead: Lead; fechar: () => void; mover: (id: number, e: Estado) => void } = $props();
  let notas = $state<Nota[]>([]), historico = $state<Mudanca[]>([]);
  let falha = $state(''), texto = $state(''), copiado = $state(false), a_guardar = $state(false);
  let botao: HTMLButtonElement;

  async function carregar(id: number) {
    falha = '';
    try { [notas, historico] = await Promise.all([lerNotas(id), lerHistorico(id)]); }
    catch (e) { falha = `Não foi possível carregar notas e histórico. ${(e as Error).message}`; }
  }
  onMount(() => botao.focus());
  $effect(() => { carregar(lead.id); void lead.estado; });

  async function adicionar(ev: SubmitEvent) {
    ev.preventDefault();
    if (!texto.trim() || a_guardar) return;
    a_guardar = true; falha = '';
    try { notas = [await guardarNota(lead.id, texto.trim()), ...notas]; texto = ''; }
    catch (e) { falha = `Não foi possível guardar a nota. ${(e as Error).message}`; }
    a_guardar = false;
  }
  async function copiar() {
    try { await navigator.clipboard.writeText(lead.contacto); copiado = true; setTimeout(() => (copiado = false), 2000); }
    catch { falha = 'Não foi possível copiar. Selecione o contacto e copie à mão.'; }
  }
  const campos = $derived<[string, string][]>([
    ['Pessoa', lead.nome], ['Tipo', lead.tipo], ['Áreas', lead.areas], ['Zona', lead.zona], ['Prazo', lead.prazo], ['Origem', lead.origem || 'Não indicada'],
    ['Entrou', dataCurta(lead.criado)], ['Mensagem', lead.mensagem || 'Sem mensagem'],
  ]);
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && fechar()} />
<div class="fundo" onclick={fechar} aria-hidden="true"></div>
<aside class="ficha" role="dialog" aria-modal="true" aria-labelledby="ficha-titulo">
  <header>
    <div><h2 id="ficha-titulo">{lead.negocio}</h2><Chip p={lead.prioridade} /></div>
    <button class="fechar" bind:this={botao} onclick={fechar}>Fechar</button>
  </header>

  <label class="campo"><span>Estado</span>
    <select value={lead.estado} onchange={(e) => mover(lead.id, e.currentTarget.value as Estado)}>
      {#each ESTADOS as e}<option value={e}>{ROTULO[e]}</option>{/each}
    </select>
  </label>

  <section aria-labelledby="f-contacto">
    <h3 id="f-contacto">Contacto</h3>
    <p class="copiar"><span>{lead.meio}: <strong>{lead.contacto}</strong></span>
      <button class="btn sec" onclick={copiar}>Copiar contacto</button><span class="msg" role="status">{copiado ? 'Copiado.' : ''}</span></p>
  </section>

  <dl>{#each campos as [k, v]}<dt>{k}</dt><dd>{v}</dd>{/each}</dl>
  {#if falha}<p class="aviso erro" role="alert">{falha}</p>{/if}

  <section class="notas" aria-labelledby="f-notas">
    <h3 id="f-notas">Notas</h3>
    <form onsubmit={adicionar}>
      <label class="campo"><span>Nova nota</span><textarea bind:value={texto} maxlength="2000"></textarea></label>
      <p class="acoes"><button class="btn" disabled={!texto.trim() || a_guardar}>Guardar nota</button></p>
    </form>
    {#if notas.length === 0}<p class="msg" style="margin-top:12px">Ainda sem notas.</p>
    {:else}<ul>{#each notas as n (n.id)}<li><small>{dataCurta(n.criado)}</small>{n.texto}</li>{/each}</ul>{/if}
  </section>

  <section class="hist" aria-labelledby="f-hist">
    <h3 id="f-hist">Histórico de estados</h3>
    {#if historico.length === 0}<p class="msg">Ainda sem mudanças de estado.</p>
    {:else}<ul>{#each historico as h (h.id)}<li><small>{dataCurta(h.criado)}</small>{ROTULO[h.de as Estado] ?? h.de} para {ROTULO[h.para as Estado] ?? h.para}</li>{/each}</ul>{/if}
  </section>
</aside>
