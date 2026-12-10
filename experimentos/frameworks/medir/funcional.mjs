// Teste funcional igual para as 3 variantes, contra as pré-visualizações (CSP real da Cloudflare).
// Uso: node funcional.mjs [ts svelte solid]
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const variantes = process.argv.slice(2).length ? process.argv.slice(2) : ['ts', 'svelte', 'solid'];
const url = (v) => `https://exp-form-${v}.pongu.pages.dev`;
const browser = await chromium.launch();

// Pronto = o JS do formulário correu (as ilhas já não têm [ssr]; o campo t passa a '0' nas 3).
const pronto = (page) => page.waitForFunction(() => !document.querySelector('astro-island[ssr]') && document.querySelector('input[name=t]')?.value === '0');
const ativo = (page) => page.evaluate(() => document.querySelector('section[data-ativo]')?.dataset.passo);
const espera = (page, fn, arg) => page.waitForFunction(fn, arg, { timeout: 5000 });
const texto = (page, s) => page.locator(s).textContent();

async function comJs(v) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const consola = [];
  // O 500 simulado no passo 8 gera um "Failed to load resource" esperado: conta-se à parte.
  let esperados = 0;
  page.on('console', (m) => {
    if (/status of 500/.test(m.text())) { esperados++; return; }
    if (m.type() === 'error' || /Content Security Policy/i.test(m.text())) consola.push(m.text());
  });
  page.on('pageerror', (e) => consola.push(String(e)));
  await page.addInitScript(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
    window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  let respostas = [{ status: 500, body: { ok: false, erro: 'envio' } }, { status: 200, body: { ok: true } }];
  const corpos = [];
  await page.route('**/api/contacto', async (r) => {
    corpos.push(JSON.parse(r.request().postData()));
    const x = respostas.shift();
    await r.fulfill({ status: x.status, contentType: 'application/json', body: JSON.stringify(x.body) });
  });
  await page.goto(`${url(v)}/contacto/`, { waitUntil: 'load' });
  await pronto(page);
  await page.waitForTimeout(500);
  const ok = [];
  const passo = (n) => ok.push(n);

  // 1. Erro sem nome; o erro limpa ao escrever; Enter avança.
  assert.equal(await ativo(page), 'nome');
  assert.equal((await texto(page, '[data-avancar] span')).trim(), 'Continuar');
  await page.click('[data-avancar]');
  await espera(page, () => document.querySelector('#e-nome').textContent === 'Escreva o seu nome.');
  assert.equal(await page.getAttribute('#f-nome', 'aria-invalid'), 'true');
  await page.locator('#f-nome').pressSequentially('Ana Teste');
  await espera(page, () => document.querySelector('#e-nome').textContent === '' && !document.querySelector('#f-nome').hasAttribute('aria-invalid'));
  await page.keyboard.press('Enter');
  await espera(page, () => document.querySelector('section[data-ativo]')?.dataset.passo === 'negocio');
  passo('erro sem nome + limpa + Enter avança');

  // 2. Negócio obrigatório.
  await page.click('[data-avancar]');
  await espera(page, () => document.querySelector('#e-negocio').textContent === 'Escolha o tipo de negócio.');
  await page.click('label.card:has(input[value=restauracao])');
  await espera(page, () => document.querySelector('#e-negocio').textContent === '');
  await page.click('[data-avancar]');
  await espera(page, () => document.querySelector('section[data-ativo]')?.dataset.passo === 'areas');
  passo('negócio obrigatório');

  // 3. "Ainda não sei" exclusivo.
  const marcadas = () => page.evaluate(() => [...document.querySelectorAll('input[name=areas]:checked')].map((x) => x.value).join(','));
  await page.click('label.card:has(input[value=presenca])');
  await page.click('label.card:has(input[value=comunicacao])');
  await page.click('label.card:has(input[value=nao-sei])');
  await espera(page, () => [...document.querySelectorAll('input[name=areas]:checked')].map((x) => x.value).join(',') === 'nao-sei');
  await page.click('label.card:has(input[value=presenca])');
  await espera(page, () => [...document.querySelectorAll('input[name=areas]:checked')].map((x) => x.value).join(',') === 'presenca');
  assert.equal(await marcadas(), 'presenca');
  await page.click('[data-avancar]');
  await espera(page, () => document.querySelector('section[data-ativo]')?.dataset.passo === 'meio');
  passo('"não sei" exclusivo');

  // 4. Telefone: campo certo e número inválido.
  await page.click('label.card:has(input[value=telefone])');
  await page.click('[data-avancar]');
  await espera(page, () => document.querySelector('section[data-ativo]')?.dataset.passo === 'contacto');
  await espera(page, () => document.querySelector('[data-campo=telefone]').classList.contains('aberto') && !document.querySelector('[data-campo=email]').classList.contains('aberto'));
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'f-tel');
  await page.locator('#f-tel').pressSequentially('123');
  await page.click('[data-avancar]');
  await espera(page, () => document.querySelector('#e-telefone').textContent === 'Este número não parece válido. Use 9 a 15 dígitos, por exemplo: 912 345 678');
  await page.locator('#f-tel').fill('');
  await page.locator('#f-tel').pressSequentially('912 345 678');
  await espera(page, () => document.querySelector('#e-telefone').textContent === '');
  await page.click('[data-avancar]');
  await espera(page, () => document.querySelector('section[data-ativo]')?.dataset.passo === 'mensagem');
  passo('telefone inválido');

  // 5. Mensagem opcional: "Saltar" passa a "Continuar".
  assert.equal((await texto(page, '[data-avancar] span')).trim(), 'Saltar');
  await page.locator('#f-msg').pressSequentially('Olá');
  await espera(page, () => document.querySelector('[data-avancar] span').textContent.trim() === 'Continuar');
  await page.click('[data-avancar]');
  await espera(page, () => document.querySelector('section[data-ativo]')?.dataset.passo === 'resumo');
  passo('mensagem Saltar/Continuar');

  // 6. Resumo e painel.
  const resumo = () => page.evaluate(() => [...document.querySelectorAll('#resumo > div')].map((d) => `${d.querySelector('dt').textContent}=${d.querySelector('dd').textContent}`).join('|'));
  assert.equal(await resumo(), 'Nome=Ana Teste|Negócio=Restauração|A melhorar=Presença online e website|Telefone=912 345 678|Mensagem=Olá');
  const painel = await page.evaluate(() => [...document.querySelectorAll('#espelho > div')].map((d) => `${d.querySelector('dt').textContent}=${d.querySelector('dd').textContent}`).join('|'));
  assert.equal(painel, 'Nome=Ana Teste|Negócio=Restauração|Melhorar=Presença online e website|Contacto por=Telefone|Contacto=912 345 678|Mensagem=Olá');
  assert.equal(await page.isVisible('#enviar'), true);
  assert.equal(await page.isVisible('[data-avancar]'), false);
  passo('resumo + painel');

  // 7. Editar o nome e voltar ao resumo.
  await page.click('#resumo button[data-editar=nome]');
  await espera(page, () => document.querySelector('section[data-ativo]')?.dataset.passo === 'nome');
  assert.equal((await texto(page, '[data-avancar] span')).trim(), 'Guardar');
  await page.locator('#f-nome').fill('');
  await page.locator('#f-nome').pressSequentially('Ana Maria');
  await page.click('[data-avancar]');
  await espera(page, () => document.querySelector('section[data-ativo]')?.dataset.passo === 'resumo');
  assert.match(await resumo(), /^Nome=Ana Maria\|/);
  passo('editar nome e voltar ao resumo');

  // 8. Erro do servidor (500) e depois envio com sucesso.
  await page.click('#enviar');
  await espera(page, () => document.querySelector('#estado').classList.contains('erro-envio') && document.querySelector('#estado a')?.getAttribute('href') === 'mailto:ola@pongu.pt');
  assert.match(await texto(page, '#estado'), /^Não foi possível enviar o pedido agora\. As suas respostas foram mantidas/);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'estado');
  await page.click('#enviar');
  await espera(page, () => document.querySelector('section[data-passo=feito]')?.hasAttribute('data-ativo') && !document.querySelector('section[data-passo=feito]').hidden);
  assert.equal(await page.isVisible('.acoes'), false);
  const c = corpos.at(-1);
  assert.deepEqual({ ...c, t: typeof c.t }, { nome: 'Ana Maria', negocio: 'restauracao', areas: ['presenca'], meio: 'telefone', contacto: '912 345 678', mensagem: 'Olá', website: '', t: 'number' });
  assert.equal(corpos.length, 2);
  passo('erro do servidor + envio JSON');

  const csp = await page.evaluate(() => window.__csp);
  const cls = await page.evaluate(() => window.__cls);
  await ctx.close();
  assert.deepEqual(consola, [], `erros na consola: ${consola.join(' / ')}`);
  assert.equal(esperados, 1);
  assert.deepEqual(csp, [], `violações de CSP: ${csp.join(' / ')}`);
  passo('0 erros na consola, 0 violações CSP');
  return { ok, cls };
}

async function movimentoReduzido(v) {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(`${url(v)}/contacto/`);
  await pronto(page);
  await page.locator('#f-nome').pressSequentially('Ana');
  await page.click('[data-avancar]');
  await espera(page, () => document.querySelector('section[data-ativo]')?.dataset.passo === 'negocio');
  const anim = await page.evaluate(() => getComputedStyle(document.querySelector('section[data-ativo]')).animationName);
  await ctx.close();
  assert.equal(anim, 'none');
  return 'prefers-reduced-motion: sem animação de passo';
}

async function semJs(v) {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(`${url(v)}/contacto/`);
  const form = await page.evaluate(() => { const f = document.querySelector('#contacto'); return { method: f.getAttribute('method'), action: f.getAttribute('action'), js: f.classList.contains('js') }; });
  assert.deepEqual(form, { method: 'post', action: '/api/contacto', js: false });
  for (const s of ['#f-nome', '#f-email', '#f-tel', '#f-msg', '#enviar', 'label.card:has(input[value=restauracao])', 'label.card:has(input[value=nao-sei])', 'label.card:has(input[value=telefone])'])
    assert.equal(await page.isVisible(s), true, `${s} devia estar visível sem JS`);
  for (const s of ['[data-avancar]', '[data-voltar]', '#progresso', '.painel', 'section[data-passo=resumo]'])
    assert.equal(await page.isVisible(s), false, `${s} devia estar escondido sem JS`);
  const nomes = await page.evaluate(() => [...new Set([...document.querySelectorAll('#contacto [name]')].map((x) => x.name))].join(','));
  assert.equal(nomes, 'nome,negocio,areas,meio,email,telefone,mensagem,website,t');
  await ctx.close();
  // POST real, sem JS (form-urlencoded). O honeypot vai preenchido: a função responde 303 sem enviar email.
  const corpo = new URLSearchParams({ nome: 'Teste', negocio: 'outro', areas: 'presenca', meio: 'email', email: 'teste@exemplo.pt', telefone: '', mensagem: '', website: 'x', t: '' });
  const r = await fetch(`${url(v)}/api/contacto`, { method: 'POST', body: corpo, redirect: 'manual' });
  assert.equal(r.status, 303);
  assert.equal(r.headers.get('location'), '/contacto/#enviado');
  return 'sem JS: form completo, method/action certos, POST real → 303';
}

let falhas = 0;
for (const v of variantes) {
  try {
    const { ok, cls } = await comJs(v);
    ok.push(await movimentoReduzido(v), await semJs(v));
    console.log(`✓ ${v}: ${ok.length} verificações passaram (CLS no carregamento: ${cls.toFixed(4)})\n  - ${ok.join('\n  - ')}`);
  } catch (e) {
    falhas++;
    console.log(`✗ ${v}: ${e.message}`);
  }
}
await browser.close();
process.exit(falhas ? 1 : 0);
