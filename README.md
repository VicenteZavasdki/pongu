# Pongu

A Pongu olha o seu negócio de fora, escolhe consigo o que mais lhe custa dinheiro ou sossego, e fica até isso estar tratado.

Site: https://pongu.pages.dev

## Tecnologia

Site estático em [Astro](https://astro.build), com um elemento 3D em Three.js, alojado em Cloudflare Pages.

## Desenvolvimento

```sh
npm ci
npm run dev      # http://localhost:4321
npm run build    # gera dist/
```

Ainda não há testes nem lint automáticos.

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `src/pages` | Páginas, `sitemap.xml`, `robots.txt` e `llms.txt` |
| `src/conteudo.ts` | Textos da página principal |
| `src/contacto.ts` | Contactos e identificação legal |
| `public` | Marca, favicon e cabeçalhos de segurança |

## Direitos

© Pongu. Todos os direitos reservados. O código, os textos e a marca não podem ser copiados nem reutilizados sem autorização escrita.
