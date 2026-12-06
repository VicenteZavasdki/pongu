// A folha do topo escreve as queixas, uma vez. Sem JavaScript ou com movimento reduzido, fica a primeira.
import { dores } from '../data/conteudo';

const alvo = document.querySelector<HTMLElement>('#escrita');
if (alvo && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const frases = [dores[0], dores[1], dores[4], dores[5]];
  let i = 0;
  let n = 0;
  alvo.textContent = '';
  const escrever = () => {
    if (document.hidden) return void setTimeout(escrever, 500);
    alvo.textContent = frases[i].slice(0, ++n);
    if (n < frases[i].length) return void setTimeout(escrever, 55);
    if (i < frases.length - 1) setTimeout(() => { i++; n = 0; escrever(); }, 1800);
  };
  escrever();
}
