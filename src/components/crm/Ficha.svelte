<script lang="ts">
  import { onMount } from 'svelte';
  import { ESTADOS, ROTULO, dataCurta, foraDoPrazo, quando, lerHistorico, lerNotas, guardarNota, guardarPasso, type Lead, type Estado, type Nota, type Mudanca } from '../../lib/crm.ts';
  import { hojeLisboa, somarDias, passoSeguinte, PASSO_MAX } from '../../lib/passos.ts';
  import { rascunho, LACUNA } from '../../lib/rascunho.ts';
  import Chip from './Chip.svelte';
  const { lead, outros, abrir, fechar, mover }: { lead: Lead; outros: Lead[]; abrir: (id: number) => void; fechar: () => void; mover: (id: number, e: Estado) => Promise<string> } = $props();
  let notas = $state<Nota[]>([]), historico = $state<Mudanca[]>([]);
  let falha = $state(''), texto = $state(''), copiado = $state(false), a_guardar = $state(false);
  let dlg: HTMLDialogElement;
  let passo = $state(''), data = $state(''), msgPasso = $state(''), a_gravar = $state(false), copiadoR = $state(false), texto_r = $state('');
  const r = $derived(rascunho(lead));
  $effect(() => { passo = lead.passo; data = lead.passo_em ?? ''; });
  $effect(() => { texto_r = r?.corpo ?? ''; });
  const porPreencher = $derived(texto_r.includes(LACUNA));
  const mailto = $derived(r && !porPreencher && lead.meio === 'Email'
    ? `mailto:${encodeURIComponent(lead.contacto)}?subject=${encodeURIComponent(r.assunto)}&body=${encodeURIComponent(texto_r)}` : '');

  async function carregar(id: number) {
    falha = '';
    try { [notas, historico] = await Promise.all([lerNotas(id), lerHistorico(id)]); }
    catch (e) { falha = `Não foi possível carregar notas e histórico. ${(e as Error).message}`; }
  }
  // <dialog> nativo: foco preso e Esc de graça; ao sair o foco volta ao elemento que abriu a ficha.
  onMount(() => {
    const origem = document.activeElement as HTMLElement | null;
    dlg.showModal();
    return () => (origem?.isConnected ? origem : document.querySelector<HTMLElement>('.conteudo button'))?.focus();
  });
  $effect(() => { carregar(lead.id); });
  // O histórico só se lê depois de a mudança estar gravada.
  async function mudar(e: Estado) { const erro = await mover(lead.id, e); if (erro) falha = erro; else await carregar(lead.id); }

  async function adicionar(ev: SubmitEvent) {
    ev.preventDefault();
    if (!texto.trim() || a_guardar) return;
    a_guardar = true; falha = '';
    try { const n = await guardarNota(lead.id, texto.trim()); notas = [n, ...notas]; lead.ultima_nota = n.criado; texto = ''; }
    catch (e) { falha = `Não foi possível guardar a nota. ${(e as Error).message}`; }
    a_guardar = false;
  }
  async function copiar() {
    try { await navigator.clipboard.writeText(lead.contacto); copiado = true; setTimeout(() => (copiado = false), 2000); }
    catch { falha = 'Não foi possível copiar. Selecione o contacto e copie à mão.'; }
  }
  async function gravarPasso(p: string, d: string): Promise<boolean> {
    if (a_gravar) return false;
    let ok = false;
    a_gravar = true; msgPasso = '';
    try { Object.assign(lead, await guardarPasso(lead.id, { passo: p.trim(), passo_em: d || null })); msgPasso = 'Passo guardado.'; ok = true; }
    catch (e) { msgPasso = `Não foi possível guardar o passo. ${(e as Error).message}`; }
    a_gravar = false;
    return ok;
  }
  // Cliente: dar o passo por feito grava o seguinte e deixa uma nota com o que ficou feito.
  async function feito() {
    if (a_gravar || (passoAMeio() && !confirm('O passo tem alterações por guardar, que se perdem. Dar o atual por feito mesmo assim?'))) return;
    const antes = lead.passo, s = passoSeguinte(antes);
    if (!(await gravarPasso(s.passo, s.passo_em!))) return;
    msgPasso = `Feito. A seguir: ${s.passo}, ${quando(s.passo_em, hojeLisboa()).toLowerCase()}.`;
    try { notas = [await guardarNota(lead.id, `Feito: ${antes}`), ...notas]; }
    catch (e) { falha = `O passo avançou, mas a nota não ficou guardada. ${(e as Error).message}`; }
  }
  // O atalho muda só a data: texto do passo a meio fica no campo, por guardar.
  const atalho = (n: number) => { if (a_gravar) return; data = somarDias(hojeLisboa(), n); if (lead.passo || passo.trim() || lead.estado === 'perdido') gravarPasso(lead.passo || passo, data); };
  // Nota ou passo a meio: perguntar antes de fechar.
  const passoAMeio = () => passo.trim() !== lead.passo || data !== (lead.passo_em ?? '');
  const podeSair = () => !(texto.trim() || passoAMeio()) || confirm('Há alterações por guardar. Fechar mesmo assim?');
  const tentarFechar = () => { if (podeSair()) dlg.close(); };
  async function copiarRascunho() {
    try { await navigator.clipboard.writeText(texto_r); copiadoR = true; setTimeout(() => (copiadoR = false), 2000); }
    catch { falha = 'Não foi possível copiar. Selecione o texto e copie à mão.'; }
  }
  const campos = $derived<[string, string][]>([
    ['Pessoa', lead.nome || 'Não indicado'], ['Tipo', lead.tipo || 'Não indicado'], ['Áreas', lead.areas || 'Não indicadas'], ['Zona', lead.zona], ['Prazo', lead.prazo || 'Não indicado'], ['Origem', lead.origem || 'Não indicada'], ...(lead.campanha ? [['Campanha', lead.campanha] as [string, string]] : []),
    ['Entrou', dataCurta(lead.criado)], ['Mensagem', lead.mensagem || 'Sem mensagem'],
  ]);
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog class="ficha" bind:this={dlg} aria-labelledby="ficha-titulo" onclose={fechar} oncancel={(e) => { e.preventDefault(); tentarFechar(); }} onclick={(e) => e.target === dlg && tentarFechar()}>
<div class="corpo">
  <header>
    <div><h2 id="ficha-titulo">{lead.negocio}</h2><Chip p={lead.prioridade} /></div>
    <button class="fechar" onclick={tentarFechar}>Fechar</button>
  </header>

  <label class="campo"><span>Estado</span>
    <select value={lead.estado} onchange={(e) => mudar(e.currentTarget.value as Estado)}>
      {#each ESTADOS as e}<option value={e}>{ROTULO[e]}</option>{/each}
    </select>
  </label>

  {#if foraDoPrazo(lead)}<p class="aviso">Há 2 anos sem contacto, o limite da Política de Privacidade. Para apagar o lead n.º {lead.id}, siga o ops/README.md. O CRM não apaga nada.</p>{/if}
  {#if falha}<p class="aviso erro" role="alert">{falha}</p>{/if}
  <section aria-labelledby="f-passo">
    <h3 id="f-passo">Próximo passo</h3>
    <form class="passo-form" onsubmit={(e) => { e.preventDefault(); gravarPasso(passo, data); }}>
      <label class="campo"><span>O que fazer</span><input type="text" bind:value={passo} maxlength={PASSO_MAX} /></label>
      <label class="campo"><span>Data</span><input type="date" bind:value={data} /></label>
      {#if lead.estado === 'cliente'}<p class="acoes"><button type="button" class="btn sec" disabled={a_gravar} onclick={feito}>Marcar como feito</button></p>{/if}
      <p class="acoes">
        <button type="button" class="btn sec" onclick={() => atalho(1)}>Amanhã</button>
        <button type="button" class="btn sec" onclick={() => atalho(3)}>+3 dias</button>
        <button type="button" class="btn sec" onclick={() => atalho(7)}>+1 semana</button>
        <button class="btn" disabled={!passo.trim() && lead.estado !== 'perdido'}>Guardar passo</button>
      </p>
      <p class="msg" role="status">{msgPasso}</p>
    </form>
  </section>

  <section aria-labelledby="f-contacto">
    <h3 id="f-contacto">Contacto</h3>
    {#if lead.contacto}<p class="copiar"><span>{lead.meio}: <strong>{lead.contacto}</strong></span>
      <button class="btn sec" onclick={copiar}>Copiar contacto</button><span class="msg" role="status">{copiado ? 'Copiado.' : ''}</span></p>
    {:else}<p>Sem contacto</p>{/if}
    {#if outros.length}
      <p class="msg">Outros pedidos deste contacto:</p>
      <ul class="outros">{#each outros as o (o.id)}<li><button class="btn sec" onclick={() => { if (podeSair()) abrir(o.id); }}>{o.negocio} · {ROTULO[o.estado]} · {dataCurta(o.criado)}</button></li>{/each}</ul>
    {/if}
  </section>

  <dl>{#each campos as [k, v]}<dt>{k}</dt><dd>{v}</dd>{/each}</dl>

  {#if r}
    <section class="rascunho" aria-labelledby="f-rascunho">
      <h3 id="f-rascunho">Rascunho</h3>
      <label class="campo"><span>Mensagem (editável, nada é enviado)</span><textarea bind:value={texto_r} rows="12"></textarea></label>
      {#if porPreencher}<p class="aviso" role="status">Troque {LACUNA} pelo que viu, ou apague a frase. Só depois pode copiar.</p>{/if}
      <p class="acoes">
        <button class="btn sec" disabled={porPreencher} onclick={copiarRascunho}>Copiar rascunho</button>
        {#if mailto}<a class="btn sec" href={mailto}>Abrir no email</a>{/if}
        <span class="msg" role="status">{copiadoR ? 'Copiado.' : ''}</span>
      </p>
    </section>
  {/if}

  <section class="notas" aria-labelledby="f-notas">
    <h3 id="f-notas">Notas</h3>
    <form onsubmit={adicionar}>
      <label class="campo"><span>Nova nota</span><textarea bind:value={texto} maxlength="2000"></textarea></label>
      <p class="acoes"><button class="btn" disabled={!texto.trim() || a_guardar}>Guardar nota</button></p>
    </form>
    {#if notas.length === 0}<p class="msg">Ainda sem notas.</p>
    {:else}<ul>{#each notas as n (n.id)}<li><small>{dataCurta(n.criado)}</small>{n.texto}</li>{/each}</ul>{/if}
  </section>

  <section class="hist" aria-labelledby="f-hist">
    <h3 id="f-hist">Histórico de estados</h3>
    {#if historico.length === 0}<p class="msg">Ainda sem mudanças de estado.</p>
    {:else}<ul>{#each historico as h (h.id)}<li><small>{dataCurta(h.criado)}</small>{ROTULO[h.de as Estado] ?? h.de} para {ROTULO[h.para as Estado] ?? h.para}</li>{/each}</ul>{/if}
  </section>
</div>
</dialog>
