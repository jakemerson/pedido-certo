# Plano de implementação do MVP

O [PRD](../../../PRD.md) define o fluxo e os limites. O app usa três rotas por fragmento e dois módulos de lógica pura, com a compressão executada via API do navegador.

- [x] Escrever testes para normalização do WhatsApp, cardápio compactado, integridade, tamanho do link e mensagem com retirada ou entrega.
- [x] Implementar `src/menu.ts` e `src/order.ts` até o teste unitário passar.
- [x] Criar apresentação, editor com rascunho e tela independente de pedido. Usar fundo azul-acinzentado suave, tipografia Manrope, uma cor de ação verde e um comprovante como prévia.
- [x] Testar em Chromium móvel o link gerado em outro contexto, a mensagem com destinatário correto e a troca entre retirada e entrega.
- [x] Rodar lint, tipagem, testes e build. Registrar o resultado.
