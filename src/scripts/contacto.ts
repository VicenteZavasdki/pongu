// Envia o formulário para /api/contacto (Pages Function). Se falhar, oferece o email directo.
const f = document.querySelector<HTMLFormElement>('#contacto');
const estado = document.querySelector<HTMLElement>('#contacto-estado');
const t = f?.querySelector<HTMLInputElement>('input[name="t"]');
if (t) t.value = String(Date.now());

f?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!estado) return;
  const botao = f.querySelector<HTMLButtonElement>('button[type="submit"]');
  const d = new FormData(f);
  const v = (k: string) => String(d.get(k) ?? '').trim();
  const corpo = `Nome: ${v('nome')}\nEmpresa: ${v('empresa')}\nContacto: ${v('contacto')}\nÁrea: ${v('area')}\n\n${v('mensagem')}`;
  const mailto = `mailto:${f.dataset.email}?subject=${encodeURIComponent(`Conversa: ${v('empresa')}`)}&body=${encodeURIComponent(corpo)}`;

  botao && (botao.disabled = true);
  f.setAttribute('aria-busy', 'true');
  estado.className = 'estado';
  estado.textContent = 'A enviar…';
  try {
    const r = await fetch('/api/contacto', { method: 'POST', body: d, headers: { accept: 'application/json' } });
    const j = await r.json().catch(() => ({ ok: false }));
    if (!r.ok || !j.ok) throw new Error(j.erro || String(r.status));
    f.reset();
    if (t) t.value = String(Date.now());
    estado.className = 'estado ok';
    estado.textContent = 'Mensagem enviada. Obrigado — respondemos em breve, normalmente no próximo dia útil.';
  } catch {
    estado.className = 'estado erro';
    estado.textContent = 'Não foi possível enviar a mensagem. ';
    const a = document.createElement('a');
    a.href = mailto;
    a.textContent = `Envie por email para ${f.dataset.email}`;
    estado.append(a, ' — a mensagem já vai preenchida.');
  } finally {
    botao && (botao.disabled = false);
    f.removeAttribute('aria-busy');
    estado.focus();
  }
});
