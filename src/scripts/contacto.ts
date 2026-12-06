// O formulário não envia nada para servidor: abre o email com a mensagem pronta.
const f = document.querySelector<HTMLFormElement>('#contacto');
f?.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = new FormData(f);
  const v = (k: string) => String(d.get(k) ?? '').trim();
  const corpo = `Nome: ${v('nome')}\nEmpresa: ${v('empresa')}\nContacto: ${v('contacto')}\nÁrea: ${v('area')}\n\n${v('mensagem')}`;
  location.href = `mailto:${f.dataset.email}?subject=${encodeURIComponent(`Conversa: ${v('empresa')}`)}&body=${encodeURIComponent(corpo)}`;
});
