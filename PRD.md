# Pedido Certo

## Problema e público

Confeitarias caseiras, marmitarias e outros pequenos negócios perdem tempo pedindo, em várias mensagens, informações que poderiam chegar juntas. O pedido precisa chegar na conversa que o profissional já usa para atender.

## Fluxo principal

1. O profissional informa o nome do negócio, seu WhatsApp com DDD, a categoria, as opções disponíveis e se oferece retirada, entrega ou ambas. Ele pode incluir um preço unitário em reais por opção.
2. O navegador gera um link. O profissional pode testar o cardápio, copiar o link ou abrir o WhatsApp para compartilhar.
3. O cliente abre o link, escolhe itens e quantidades, informa seu nome, a data desejada e a forma de recebimento. Na entrega, informa o endereço. As observações são opcionais.
4. O cliente revisa a seleção e toca em **Abrir pedido no WhatsApp**. A conversa com o profissional abre com a mensagem preenchida. O cliente confirma o envio no WhatsApp. O profissional confirma disponibilidade e valores na conversa.

## Decisões do MVP gratuito

- Hospedagem estática. O cardápio usa JSON compacto comprimido e Base64URL no fragmento do link. O formato inclui uma versão. A aplicação limita o link completo a 1.200 caracteres e orienta como reduzi-lo.
- Um cardápio por link. Até 12 opções com até 42 caracteres cada. Os formatos iniciais são bolos, marmitas, doces e outros produtos. O profissional pode marcar e desmarcar opções para publicar apenas as disponíveis.
- O rascunho do profissional é salvo em `localStorage` e recuperado no mesmo navegador, perfil e endereço do app enquanto os dados do site forem mantidos. Cada link é uma cópia do cardápio gerado, incluindo o WhatsApp comercial. Gere outro link para refletir mudanças.
- Os preços são representados em centavos. O resumo da tela e a mensagem incluem os valores e o total dos itens. Se houver itens com valor a combinar, mostre apenas o subtotal dos itens com preço. A versão 2 do link carrega preços e a aplicação continua abrindo links da versão 1.
- O WhatsApp aceita número brasileiro com DDD, com ou sem o prefixo 55. Dados do pedido ficam na tela até o cliente abrir a conversa.
- Links inválidos recebem uma orientação para pedir um novo link. O aplicativo preserva caminhos relativos para funcionar em subdiretórios.

## Fora do MVP

Contas, banco de dados, pagamento, estoque, frete automático, histórico de pedidos, sincronização, confirmação automática e links permanentes editáveis.

## Critérios de aceite

- Abrir um link gerado em um navegador independente mostra somente as opções marcadas.
- O cliente monta um pedido pelo celular e consegue abrir o WhatsApp com os itens, quantidades, nome, data, forma de recebimento e observações.
- Pedidos de entrega exigem endereço. O endereço deixa de aparecer na mensagem quando o cliente muda para retirada.
- O rascunho sobrevive ao recarregamento. Editar o rascunho deixa claro que o link precisa ser gerado de novo.
- Os preços reaparecem no editor após recarregar. O cliente vê os preços de cada item e o total em reais, ou o subtotal quando houver itens com valor a combinar.
- A aplicação rejeita links inválidos e mantém o fluxo utilizável por teclado, no tema claro e no escuro.

## Evolução paga a validar

Cobrar do profissional por um cardápio administrável online, com link curto permanente e alterações que aparecem sem reenviar o link. Validar a frequência das mudanças no cardápio e a procura por gestão em mais de um aparelho antes de escolher backend, cobrança e preço.
