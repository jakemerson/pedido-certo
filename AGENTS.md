# Pedido Certo

Leia o [PRD](PRD.md) e o [guia do desafio](../AGENTS.md) antes de alterar o projeto.

- Use React, TypeScript estrito, Vite, Tailwind e Lucide. Preserve `base: './'` para hospedagem em subdiretório.
- Mantenha a versão gratuita estática. Salve apenas o rascunho do profissional no navegador. O link carrega o cardápio e o WhatsApp do estabelecimento. Os dados do cliente entram apenas na mensagem que ele escolhe enviar.
- Valide links recebidos antes de renderizar. Preserve a leitura da versão 1 caso o formato evolua.
- Preserve a navegação entre início e editor, o foco visível e os temas claro e escuro.
- Use TDD para codificação do cardápio e montagem do pedido. Rode `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` e `npm run test:e2e`.
- Registre progresso e pendências em [.planning](.planning/ROADMAP.md).
