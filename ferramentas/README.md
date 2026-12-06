# Ferramentas para poupar tokens

Regra: **antes de ler um ficheiro pesado, corre a ferramenta e lê o resultado.** O hook `.claude/hooks/media-pesada.sh` trava a leitura direta de vídeo, áudio, documentos >30 KB e imagens >1 MB e diz qual usar.

| Comando | Para quê | Em vez de |
|---|---|---|
| `ferramentas/prep-video <video>` | 2 folhas com 40 imagens + `resumo.md` com transcrição | ler o vídeo frame a frame |
| `ferramentas/transcrever <media> [pt\|en\|auto]` | `.txt` com tempos (whisper-ctranslate2, modelo small, int8) | ouvir/ver o vídeo |
| `ferramentas/prep-imagem <img...>` | tamanho, cópia de 600px e texto por OCR | ler a imagem grande |
| `ferramentas/doc2md <pdf\|docx\|xlsx\|pptx>` | Markdown com tabelas e títulos; PDF digitalizado passa por OCR | ler o documento |
| `ferramentas/pagina <url>` | só o texto principal de uma página web | ler o HTML inteiro |
| `ferramentas/resumo-ficheiro <f>` | linhas, tokens aproximados, títulos/funções e início | abrir o ficheiro inteiro |
| `npm run estado` | resumo do projeto em 20 linhas | reler git log e docs |

Instalação nesta máquina (CachyOS):
- Já: ffmpeg, ImageMagick, pdftotext, `uv tool install whisper-ctranslate2`, `uv tool install 'markitdown[pdf,docx,xlsx,pptx]'`, `uv tool install trafilatura`.
- Falta (precisa de sudo): `sudo pacman -S tesseract tesseract-data-por tesseract-data-eng`.
- O modelo do Whisper (small, ~500 MB) descarrega-se na 1.ª transcrição. `MODELO=tiny` para testes rápidos, `MODELO=medium` se o português sair mal.

Limite: imagens coladas diretamente na conversa já chegam ao Claude como imagem; o hook só atua em ficheiros que ele vai ler do disco. Para poupar, manda o caminho do ficheiro em vez de colar.
