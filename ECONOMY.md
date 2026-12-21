# Economia

Valores demo em `RULES`, centavos inteiros. Capital inicial 3.000.000; transferência 25.000; revisão 120.000; anúncio 5.000; venda 3% arredondado para cima; leilão 5% com incremento 10.000; expansão 500.000; missão única 50.000. Nenhum dinheiro real é usado.

Lucro realizado = valor da proposta aceita − taxa de venda − aquisição − transferência − revisões − publicações. Retirar e refazer um anúncio cobra uma nova publicação. Patrimônio = saldo livre + referência dos veículos possuídos + reservas de leilão. Valor de estoque é estimativa, não preço garantido de venda.

A revisão melhora condição em até 20 pontos e referência em 8%; pode gerar prejuízo após custo. O preço mínimo NPC é fixado na criação; negociar repetidamente não aplica descontos compostos. O comprador NPC melhora a proposta até 99% da referência, limitada ao pedido do jogador. Recompensas só são resgatadas uma vez na partida.

Entradas: capital demo, vendas NPC, missões. Retiradas: compra NPC, taxas, reparos e expansão. Reserva de leilão não destrói dinheiro: ao ser superado, devolve integralmente; ao vencer, vira custo do ativo. O extrato registra os movimentos.

Tabela ME atual é referência fictícia por modelo/condição, sem integração de terceiros. Oferta, demanda dinâmica, inflação global, eventos e controle de wash trading ainda não foram implementados. Não apresentar esta economia local como balanceamento comercial aprovado.

Propostas: a faixa de envio na compra é de 70% do preço pedido até o menor valor entre o pedido e o saldo disponível após a transferência. Essa faixa não revela nem substitui o piso de aceite do NPC: uma proposta válida pode ser recusada. Na venda, a contraproposta vai da oferta atual do NPC até o preço do anúncio; o orçamento NPC continua limitando o valor aceito. Percentual mínimo centralizado em RULES.minimumOfferPercent, com validação na interface e no servidor. Todos os valores aparecem em BRL com duas casas decimais, sem converter a moeda virtual em dinheiro real.
