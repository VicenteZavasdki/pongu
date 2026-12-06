# Ferramentas para poupar tokens

Regra: **antes de ler um ficheiro pesado, corre a ferramenta e lê o resultado.**

| Comando | Para quê | Em vez de | Poupança aproximada |
|---|---|---|---|
| `ferramentas/prep-video <video>` | 2 folhas com 40 imagens + `resumo.md` (com transcrição se houver Whisper) | ler 100+ imagens soltas | ~95% |
| `ferramentas/prep-imagem <img...>` | tamanho, cópia pequena (600px) e texto lido (se houver Tesseract) | ler a imagem grande | 60–85% |
| `ferramentas/resumo-ficheiro <f>` | linhas, tokens aproximados, títulos/funções e início | abrir o ficheiro inteiro | 70–90% em ficheiros grandes |

Já existem na máquina: ffmpeg, ImageMagick, pdftotext, python3.
Instalados nesta sessão: Tesseract (por+eng) e faster-whisper. O modelo do Whisper (small, ~500 MB) vem do Hugging Face; o acesso já está aberto no ambiente. Para forçar a língua: `LINGUA=pt ferramentas/prep-video video.mp4` (ou `en`). Numa máquina nova reinstalar: `sudo pacman -S tesseract tesseract-data-por` e `uv tool install faster-whisper (ou uv venv + uv pip)`.

## Ferramenta nova

Se uma tarefa pesada se repetir e não houver ferramenta: criar aqui um script curto, testar, e acrescentar uma linha a esta tabela.
