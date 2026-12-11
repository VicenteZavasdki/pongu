// Painel lateral do contacto: espelha as respostas à medida que a pessoa avança.
const f = document.querySelector<HTMLFormElement>('#contacto');
const espelho = document.getElementById('espelho');
if (f && espelho) {
const rotulos: Record<string, string> = { negocio: 'Tipo de negócio', areas: 'Melhorar', zona: 'Onde fica', prazo: 'Para quando', nome: 'Nome', nomeNegocio: 'Nome do negócio', contacto: 'Contacto', origem: 'Como nos conheceu', mensagem: 'Mensagem' };
const txt = (sel: string) => [...f.querySelectorAll<HTMLInputElement>(sel)].filter((i) => i.checked).map((i) => i.closest('label')?.querySelector('b')?.textContent?.trim() ?? i.value).join(', ');
function resposta(p: string): string {
  if (p === 'nome') return (f.elements.namedItem('nome') as HTMLInputElement).value.trim();
  if (p === 'negocio') return txt('input[name=negocio]');
  if (p === 'areas') return txt('input[name=areas]');
  if (p === 'zona' || p === 'prazo' || p === 'origem') return txt(`input[name=${p}]`);
  if (p === 'nomeNegocio') return (f.elements.namedItem('nomeNegocio') as HTMLInputElement).value.trim();
  if (p === 'contacto') { const m = (f.querySelector<HTMLInputElement>('input[name=meio]:checked')?.value) ?? 'email'; return (f.elements.namedItem(m === 'telefone' ? 'telefone' : 'email') as HTMLInputElement).value.trim(); }
  if (p === 'mensagem') return (f.elements.namedItem('mensagem') as HTMLTextAreaElement).value.trim();
  return '';
}
const vistos = new Set<string>();
const el = (tag: string, cls: string, t: string) => { const e = document.createElement(tag); e.className = cls; e.textContent = t; return e; };
function atualizar() {
  espelho.replaceChildren();
  Object.keys(rotulos).forEach((p) => {
    const r = resposta(p); if (!r) return;
    const k = 'esp:' + p; const novo = !vistos.has(k); vistos.add(k);
    const d = document.createElement('div'); if (novo) d.className = 'novo';
    d.append(el('dt', '', rotulos[p]), el('dd', p === 'mensagem' ? 'msg' : '', r)); espelho.append(d);
  });
}
new MutationObserver(atualizar).observe(f, { subtree: true, attributes: true, attributeFilter: ['data-ativo'] });
// Só atualiza ao mudar de pergunta: atualizar ao sair do campo fazia o botão fugir debaixo do dedo no telemóvel.
atualizar();

}
