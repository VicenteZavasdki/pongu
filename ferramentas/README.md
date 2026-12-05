# Ferramentas para poupar tokens

Regra: **antes de ler um ficheiro pesado, corre a ferramenta e lê o resultado.**

| Comando | Para quê | Em vez de | Poupança aproximada |
|---|---|---|---|
| `ferramentas/prep-video <video>` | 2 folhas com 40 imagens + `resumo.md` (com transcrição se houver Whisper) | ler 100+ imagens soltas | ~95% |
| `ferramentas/prep-imagem <img...>` | tamanho, cópia pequena (600px) e texto lido (se houver Tesseract) | ler a imagem grande | 60–85% |
| `ferramentas/resumo-ficheiro <f>` | linhas, tokens aproximados, títulos/funções e início | abrir o ficheiro inteiro | 70–90% em ficheiros grandes |

Já existem na máquina: ffmpeg, ImageMagick, pdftotext, python3.
Instalados nesta sessão: Tesseract (por+eng) e faster-whisper. O modelo do Whisper precisa de acesso a huggingface.co; sem isso não há transcrição. Numa máquina nova reinstalar: `apt-get install -y tesseract-ocr tesseract-ocr-por` e `pip install faster-whisper`.

## Ferramenta nova

Se uma tarefa pesada se repetir e não houver ferramenta: criar aqui um script curto, testar, e acrescentar uma linha a esta tabela.
