<script lang="ts">
  import { onMount } from 'svelte';
  import { criarLead, type DadosLead, lerLeads, mudarEstado, guardarPasso, mesmoContacto, type Lead, type Estado } from '../../lib/crm.ts';
  import Hoje from './Hoje.svelte';
  import Pipeline from './Pipeline.svelte';
  import Tabela from './Tabela.svelte';
  import { passoSugerido, hojeLisboa, somarDias } from '../../lib/passos.ts';
  import Numeros from './Numeros.svelte';
  import Acrescentar from './Acrescentar.svelte';
  import Ficha from './Ficha.svelte';

  const VISTAS = [['hoje', 'Hoje'], ['pipeline', 'Pipeline'], ['leads', 'Leads'], ['clientes', 'Clientes'], ['numeros', 'Números']] as const;
  type Vista = (typeof VISTAS)[number][0];
  let vista = $state<Vista>('hoje');
  let leads = $state<Lead[]>([]);
  let carga = $state<'a-carregar' | 'ok' | 'erro'>('a-carregar');
  let erro = $state('');
  let aviso = $state('');
  let a_acrescentar = $state(false);
  let aberta = $state<number | null>(null);
  const lead = $derived(leads.find((l) => l.id === aberta));
  const clientes = $derived(leads.filter((l) => l.estado === 'cliente'));
  const novos = $derived(leads.filter((l) => l.estado === 'novo').length);

  async function carregar() {
    carga = 'a-carregar';
    try { leads = await lerLeads(); carga = 'ok'; }
    catch (e) { erro = (e as Error).message; carga = 'erro'; }
  }
  onMount(() => {
    const v = new URLSearchParams(location.search).get('vista');
    if (VISTAS.some(([k]) => k === v)) vista = v as Vista;
    carregar();
    document.addEventListener('visibilitychange', atualizar);
    return () => document.removeEventListener('visibilitychange', atualizar);
  });

  // Ao voltar ao separador traz os leads novos. Com a ficha aberta ou uma mudança a meio não mexe, para não apagar o que está a ser feito.
  let mudancas = 0, emCurso = 0;
  async function atualizar() {
    if (document.hidden || carga !== 'ok' || aberta !== null || a_acrescentar || emCurso) return;
    const antes = mudancas;
    try {
      const novos = await lerLeads();
      if (aberta === null && !a_acrescentar && !emCurso && mudancas === antes) leads = novos;
    } catch (e) { aviso = (e as Error).message; }
  }

  async function gravar(dados: DadosLead) {
    mudancas++; emCurso++;
    try { return await criarLead(dados); }
    finally { emCurso--; }
  }
  function gravado(l: Lead) {
    leads = [l, ...leads];
    a_acrescentar = false;
    aberta = l.id;
  }

  // Devolve o erro em texto (ou ''), para a ficha o mostrar: o aviso da página fica tapado pelo diálogo.
  async function mover(id: number, estado: Estado): Promise<string> {
    const l = leads.find((x) => x.id === id);
    if (!l || l.estado === estado) return '';
    const de = l.estado, antes = l.atualizado;
    l.estado = estado; l.atualizado = new Date().toISOString(); aviso = '';
    const { passo, passo_em } = l;
    mudancas++; emCurso++;
    Object.assign(l, passoSugerido(estado, l.prioridade));
    try { Object.assign(l, await mudarEstado(id, estado, de)); }
    catch (e) { Object.assign(l, { estado: de, atualizado: antes, passo, passo_em }); aviso = `Não foi possível mover ${l.negocio}: ${(e as Error).message}`; }
    finally { emCurso--; }
    return aviso;
  }

  // Adiar muda só a data. Só mexe no ecrã depois de gravado.
  async function adiar(id: number, n: number): Promise<string> {
    const l = leads.find((x) => x.id === id);
    if (!l) return '';
    mudancas++; emCurso++;
    try { Object.assign(l, await guardarPasso(id, { passo: l.passo, passo_em: somarDias(hojeLisboa(), n) })); return ''; }
    catch (e) { return (e as Error).message; }
    finally { emCurso--; }
  }
</script>

<div class="app">
  <nav class="lado" aria-label="CRM">
    <img class="marca" src="/brand/pongu-logo-claro.svg" alt="Pongu" />
    <ul class="menu">
      {#each VISTAS as [k, nome]}
        <li><button aria-current={vista === k ? 'page' : undefined} onclick={() => (vista = k)}>
          {nome}{#if k === 'hoje' && novos}<span class="n" aria-label="{novos} novos">{novos}</span>{/if}
        </button></li>
      {/each}
    </ul>
    <p class="nota-lado">Área interna. Só com Cloudflare Access.</p>
  </nav>

  <main class="conteudo">
    {#if carga === 'a-carregar'}
      <h1 class="sr">CRM</h1>
      <p class="aviso" role="status">A carregar leads…</p>
    {:else if carga === 'erro'}
      <h1 class="sr">CRM</h1>
      <div class="aviso erro" role="alert">
        <p>Não foi possível carregar os leads. {erro}</p>
        <p class="acoes"><button class="btn" onclick={() => location.reload()}>Recarregar</button></p>
      </div>
    {:else}
      {#if aviso}<p class="aviso erro topo-aviso" role="alert">{aviso}</p>{/if}
      {#if vista === 'hoje'}<Hoje {leads} abrir={(id) => (aberta = id)} {mover} {adiar} acrescentar={() => (a_acrescentar = true)} />
      {:else if vista === 'pipeline'}<Pipeline {leads} abrir={(id) => (aberta = id)} {mover} />
      {:else if vista === 'leads'}<Tabela titulo="Leads" {leads} abrir={(id) => (aberta = id)} />
      {:else if vista === 'numeros'}<Numeros />
      {:else}<Tabela titulo="Clientes" leads={clientes} fixo abrir={(id) => (aberta = id)} />{/if}
    {/if}
  </main>

  {#if a_acrescentar}<Acrescentar {gravar} {gravado} fechar={() => (a_acrescentar = false)} />
  {:else if lead}{#key lead.id}<Ficha {lead} outros={mesmoContacto(leads, lead)} abrir={(id) => (aberta = id)} fechar={() => (aberta = null)} {mover} />{/key}{/if}
</div>
