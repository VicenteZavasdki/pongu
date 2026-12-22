<script lang="ts">
  import { onMount } from 'svelte';
  import { negocios, zonas } from '../../data/contacto.ts';
  import type { DadosLead, Lead } from '../../lib/crm.ts';

  const { gravar, gravado, fechar }: { gravar: (dados: DadosLead) => Promise<Lead>; gravado: (lead: Lead) => void; fechar: () => void } = $props();
  const iniciais: DadosLead = { negocio: '', tipo: 'restauracao', zona: 'amarante', prioridade: 'Morno', nome: '', contacto: '' };
  let dados = $state({ ...iniciais }), a_gravar = $state(false), erro = $state('');
  let dlg: HTMLDialogElement;

  onMount(() => { dlg.showModal(); });
  function tentarFechar() {
    if (a_gravar) return;
    if (Object.keys(iniciais).some((k) => dados[k as keyof DadosLead] !== iniciais[k as keyof DadosLead])
      && !confirm('Há alterações por guardar. Fechar mesmo assim?')) return;
    dlg.close();
  }
  async function acrescentar(e: SubmitEvent) {
    e.preventDefault();
    if (a_gravar) return;
    if (!dados.negocio.trim()) { erro = 'Indique o nome do negócio.'; return; }
    a_gravar = true; erro = '';
    try {
      const lead = await gravar({ ...dados });
      dlg.close();
      gravado(lead);
    } catch (e) { erro = (e as Error).message; }
    finally { a_gravar = false; }
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog class="ficha" bind:this={dlg} aria-labelledby="acrescentar-titulo" onclose={fechar} oncancel={(e) => { e.preventDefault(); tentarFechar(); }} onclick={(e) => e.target === dlg && tentarFechar()}>
  <div class="corpo">
    <header>
      <h2 id="acrescentar-titulo">Acrescentar negócio</h2>
      <button class="fechar" disabled={a_gravar} onclick={tentarFechar}>Fechar</button>
    </header>
    <form class="passo-form" onsubmit={acrescentar}>
      <label class="campo"><span>Nome do negócio</span><input bind:value={dados.negocio} required maxlength="80" readonly={a_gravar} /></label>
      <label class="campo"><span>Tipo</span><select bind:value={dados.tipo} disabled={a_gravar}>
        {#each negocios as [k, rotulo]}<option value={k}>{rotulo}</option>{/each}
      </select></label>
      <label class="campo"><span>Zona</span><select bind:value={dados.zona} disabled={a_gravar}>
        {#each zonas as [k, rotulo]}<option value={k}>{rotulo}</option>{/each}
      </select></label>
      <label class="campo"><span>Prioridade</span><select bind:value={dados.prioridade} disabled={a_gravar}><option>Morno</option><option>Quente</option></select></label>
      <label class="campo"><span>Pessoa (opcional)</span><input bind:value={dados.nome} maxlength="80" readonly={a_gravar} /></label>
      <label class="campo"><span>Email ou telefone (opcional)</span><input bind:value={dados.contacto} maxlength="160" readonly={a_gravar} /></label>
      {#if erro}<p class="aviso erro" role="alert">{erro}</p>{/if}
      <p class="acoes"><button class="btn" disabled={a_gravar}>Acrescentar</button></p>
    </form>
  </div>
</dialog>
