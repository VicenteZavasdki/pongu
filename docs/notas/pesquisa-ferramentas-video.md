# Pesquisa: ferramentas de vídeo com o Claude

Data: 5 de dezembro de 2026.

Origem: comentário fixado do Reel do **nikolassfaria**, "O Claude faz vídeo assim?".

Legenda: ✅ fiável · ⚠️ de um programador sozinho ou não confirmado · ❌ não encontrado

---

## 1. Instruções ("skills") para o Claude fazer vídeos e animações

| Ferramenta | O que faz | Estado |
|---|---|---|
| remotion-dev/skills | Ensina o Claude a fazer vídeos com o Remotion, um programa que monta vídeo a partir de código. Com isto, o Claude faz um vídeo a partir de um pedido escrito. É a mais usada. | ✅ |
| LottieFiles/motion-design-skill | Ensina as regras básicas de animação: ritmo, suavidade e ordem dos movimentos. É de uma empresa conhecida e o uso é livre. | ✅ |
| NiazMorshed2007/reanimate | Copia uma animação de um site, vídeo ou GIF. Vai medindo e corrigindo até ficar igual. O uso é livre. | ⚠️ |
| Tejashmakwana/motionmaxxing | Faz gráficos animados e verifica a qualidade antes de dar por terminado. O uso é livre. | ⚠️ |
| Leonxlnx/cinetic | Não encontrei nada. | ❌ |
| Vincentwei1021/mg-styles-15 | Pelo nome, são 15 estilos de gráficos animados. Não consegui confirmar. | ⚠️ |
| alchaincyf/huashu-art-motion | Animação artística. Não consegui confirmar. | ⚠️ |
| EL4CTEO/blender-skills | Para o Claude trabalhar com o Blender (3D). Não consegui confirmar. | ⚠️ |
| storytold/effectcraft | Efeitos visuais. Não consegui confirmar. | ⚠️ |

## 2. Programas a sério que essas instruções usam

São todos ferramentas reais e muito usadas.

| Ferramenta | Para que serve |
|---|---|
| FFmpeg | Cortar, juntar e converter vídeo e som. |
| Manim | Animações de contas e gráficos, como as de canais de matemática. |
| Blender | Desenho e animação em 3D. |
| whisperX | Faz legendas automáticas a partir da voz. |
| librosa | Analisa a música para acertar os cortes com o ritmo. |
| anidoodle | Animações com ar de desenho à mão. |
| react-postprocessing | Efeitos de luz e brilho em cenas 3D feitas para a internet. |
| three.quarks | Partículas, como fumo, faíscas e fogo, em 3D. |
| tweakpane | Um painel para afinar valores à mão, enquanto se testa. |

## 3. Banco de imagens e sons

| Ferramenta | Para que serve |
|---|---|
| Openverse (api.openverse.org) | Imagens e sons grátis com licença aberta. |

---

## A verdade

- **Não é carregar num botão.** O Reel vende a ideia de que "o Claude faz vídeos assim". Na prática, é preciso instalar Node.js, o Remotion e as instruções, e depois afinar muita coisa.
- **Há risco nas instruções de desconhecidos.** Uma "skill" mal-intencionada pode mexer nos teus ficheiros. Só a Remotion e a LottieFiles são de quem se conhece.
- **A maior parte destas ferramentas não te faz falta.** Para posts da Churrasqueira ou do Pongu, um vídeo de 15 segundos filmado no telemóvel resulta melhor e demora 5 minutos.

## Se um dia quiseres experimentar

Usa só a **Remotion**. Instala-a a partir da página oficial (remotion.dev/docs/ai/skills) e não de um link de um Reel.

## Fontes

- https://www.tella.com/blog/how-to-use-remotion-agent-skills-with-claude-code
- https://github.com/lottiefiles/motion-design-skill
- https://www.ui-skills.com/skills/niazmorshed2007/reanimate
- https://alphasignal.ai/repo/motionmaxxing-turns-4-288-measured-moves-into-an-open-source-agent-skill
