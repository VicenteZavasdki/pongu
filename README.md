# Pongu

A Pongu olha o seu negócio de fora, escolhe consigo o que mais lhe custa dinheiro ou sossego, e fica até isso estar tratado.

Site: https://pongu.pt

## Tecnologia

Site estático em [Astro](https://astro.build), alojado em Cloudflare Pages.

## Desenvolvimento

```sh
npm ci
npm run dev      # http://localhost:4321
npm run build    # gera dist/
```

`npm test` verifica o formulário, o CRM e os rascunhos; corre também no GitHub em cada PR. Não há lint.

`npm run deploy` só publica a partir do `main` atualizado, sem alterações por guardar e com os testes a passar. O CRM (`/crm/`), a base de dados e os alertas estão em [`ops/README.md`](ops/README.md).

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `src/pages` | Páginas, `sitemap.xml`, `robots.txt` e `llms.txt` |
| `src/layouts` | Moldura das páginas |
| `src/components` | Uma peça por secção da página |
| `src/data` | Textos (`conteudo.ts`), contactos e opções do formulário (`contacto.ts`) |
| `src/styles` | Estilos partilhados |
| `src/scripts` | Folha que se escreve no topo |
| `public` | Marca, favicon e cabeçalhos de segurança |

## Direitos

© Pongu. Todos os direitos reservados. O código, os textos e a marca não podem ser copiados nem reutilizados sem autorização escrita.
