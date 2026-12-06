# Prompt para poupar tokens no Linux

Origem: Reel do **joshuablatch**, "How I cut my Claude tokens 94% by letting my Mac…"

## 1. Transcrição do original (inglês, para Mac)

> Build me a token-saver mod for Claude Code. Start by auditing my setup for token efficiency:
>
> 1. Look through my recent sessions and list the 5 tasks where you spend the most tokens. For each, tell me what you were reading (images, video frames, long files, transcripts, web pages) and roughly how many tokens it costs each time.
>
> 2. For each one, tell me whether my Mac could do the heavy lifting locally, for free, before you ever read it. Check what's built in first: Apple's Vision framework (text recognition, face detection, person cutouts) through a small Swift script, Spotlight (mdfind) for finding files, and sips for image details. Then free local tools: ffmpeg for one contact sheet instead of separate frames, Whisper for transcripts, and simple scripts that summarize long files.
>
> 3. For the top two, build a local prep step that saves a one-page summary and at most two images, so you read that instead of the raw files.
>
> Show me a before-and-after token estimate for each, and wait for my OK before installing anything.

## 2. Versão adaptada para Linux (copiar e colar noutra sessão)

Trocas feitas em relação ao original:

| No Mac | No Linux |
|---|---|
| Apple Vision (ler texto das imagens) | Tesseract |
| Spotlight (mdfind) | `find`, `locate` ou `rg` |
| sips (detalhes das imagens) | ImageMagick (`identify`, `convert`) |

```text
Fala comigo em português de Portugal, simples e curto.

Faz-me um "poupa-tokens" para o Claude Code neste Linux. Começa por analisar
como gasto tokens:

1. Vê as minhas sessões recentes (pasta ~/.claude/projects) e lista as 5
   tarefas onde gastas mais tokens. Para cada uma, diz o que estavas a ler
   (imagens, imagens de vídeo, ficheiros longos, transcrições, páginas web) e
   mais ou menos quantos tokens custa de cada vez.

2. Para cada uma, diz se este Linux pode fazer o trabalho pesado sozinho, de
   graça, antes de tu leres. Vê primeiro o que já está instalado
   (command -v ffmpeg ffprobe tesseract convert identify pdftotext rg locate python3).
   Ferramentas a considerar:
   - ffmpeg: juntar as imagens de um vídeo em 4 a 6 folhas, em vez de ler
     imagens soltas;
   - Whisper (faster-whisper, modelo pequeno): transcrever o áudio;
   - Tesseract (com português, tesseract-ocr-por): ler o texto de capturas
     de ecrã;
   - ImageMagick: reduzir e cortar imagens antes de as leres;
   - find, rg ou locate: encontrar ficheiros sem os abrir;
   - pdftotext e scripts simples: resumir ficheiros longos.

3. Para as 2 tarefas que gastam mais, faz um comando de preparação local
   (por exemplo ~/bin/prep-video e ~/bin/prep-imagem). Cada um guarda um
   resumo de uma página e no máximo 2 imagens, para leres isso em vez dos
   ficheiros originais.

Mostra-me, para cada tarefa, quantos tokens gasta antes e depois.
Espera pelo meu OK antes de instalar seja o que for.
Se estiveres numa máquina na nuvem, avisa-me que o que instalares desaparece
no fim da sessão e propõe guardá-lo para as próximas.
```

## 3. O que já se sabe desta sessão (estimativas)

| Tarefa | Agora | Com a preparação |
|---|---|---|
| Vídeo do Reel lido como 150 imagens soltas | ~225 000 tokens | ~10 000 (6 folhas + transcrição) |
| Capturas de ecrã dos Reels | ~1 500 tokens cada | ~200 tokens cada, só o texto |

Nesta máquina já existem: ffmpeg, ImageMagick, pdftotext e python3.

Falta instalar: Tesseract e Whisper.
