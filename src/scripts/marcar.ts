// Widget de marcação sem servidor: escolhe-se tipo, dia e altura, e o pedido segue por email.
import { diasDisponiveis } from '../data/contacto';

const form = document.querySelector<HTMLFormElement>('#marcar');
if (form) {
  const caixa = form.querySelector<HTMLFieldSetElement>('#dias')!;
  const lista = caixa.querySelector('div')!;
  const formato = new Intl.DateTimeFormat('pt-PT', { weekday: 'short', day: 'numeric', month: 'short' });
  const dia = new Date();
  for (let n = 0, i = 0; n < 8 && i < 30; i++) {
    dia.setDate(dia.getDate() + 1);
    if (!diasDisponiveis.includes(dia.getDay())) continue;
    const texto = formato.format(dia);
    const label = document.createElement('label');
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'dia', value: texto, checked: n === 0 });
    const span = Object.assign(document.createElement('span'), { textContent: texto });
    label.append(input, span);
    lista.append(label);
    n++;
  }
  caixa.hidden = false;

  const botao = form.querySelector<HTMLAnchorElement>('#pedir')!;
  // O que foi escolhido no topo da página segue no mesmo email.
  const dores = () => {
    const l = [...document.querySelectorAll<HTMLInputElement>('input[name=dor]:checked')].map((i) => `- ${i.value}`);
    return l.length ? `\nReconheço-me nisto:\n${l.join('\n')}\n` : '';
  };
  const atualizar = () => {
    const d = new FormData(form);
    const assunto = `Marcação: ${d.get('tipo')}, ${d.get('dia')}`;
    const corpo = `Olá, gostava de marcar: ${d.get('tipo')}.\nDia: ${d.get('dia')}, ${d.get('hora')}.\n${dores()}\nO meu número (se for telefonema):\n`;
    botao.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
  };
  document.addEventListener('change', atualizar);
  atualizar();
}
