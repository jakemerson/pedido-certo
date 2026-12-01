# Pedido Certo

O profissional monta um cardápio, compartilha um link e recebe o pedido preenchido pelo WhatsApp. O cliente escolhe as opções no próprio navegador.

**Status** 🚀 Lançado na Semana 10 do Desafio 12x12. Aplicação gratuita e estática com React, TypeScript, Vite, Tailwind e Lucide.

[Abrir o Pedido Certo](https://jakemerson.github.io/desafio-12x12/pedido-certo/)

## Rodar localmente

Requer Node.js 22.13 ou posterior.

```sh
npm ci
npm run dev
```

Use `npm run build` para gerar `dist/`. Hospede essa pasta em um endereço HTTPS para entregar links que abram no celular dos clientes. No Railway, `npm start` serve o build na porta configurada por `PORT`.

## Validação

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

A geração dos links, a leitura dos cardápios e a montagem dos pedidos ocorrem no navegador. O WhatsApp abre com o texto preenchido e o cliente confirma o envio. Cada link contém a versão do cardápio do momento em que foi gerado. Para compartilhar alterações, gere um novo link.

O rascunho do profissional inclui nome, WhatsApp, categoria, forma de recebimento, opções e preços. Ele volta ao abrir o mesmo endereço no mesmo navegador e perfil, enquanto os dados do site forem mantidos. Os preços por unidade são opcionais e entram no cardápio, no resumo e no pedido do WhatsApp.

[Requisitos do produto](PRD.md) · [Guia de manutenção](AGENTS.md) · [Roadmap](.planning/ROADMAP.md)
