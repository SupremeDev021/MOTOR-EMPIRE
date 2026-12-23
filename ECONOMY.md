# Economia V2

Valores em centavos inteiros. `src/game/config.ts` contém regras preservadas de progressão/taxas; `src/game/v2/rules.ts` concentra expansão. Valores são fictícios, sem conversão/saldo real.

Capital inicial R$ 30.000; transferência R$ 250; anúncio R$ 50; venda 3%; leilão 5% + transporte R$ 450 + documentação R$ 200. Caução R$ 1.000 é reserva, abatida do compromisso ou devolvida; não é comissão. Lance automático reserva todo o teto com custos. Ganho de leilão vira ativo com aquisição+despesas, não faturamento.

Marketplace gera condições e defeitos uma vez; preço é referência ajustada por condição, danos, urgência e variação controlada. Piso privado não aparece na API. NPC compra anúncios por relógio e novas ofertas entram a cada minuto; refresh não sorteia novamente. Uma venda depende da procura, localização, marketing e orçamento. Contrapropostas não multiplicam preços. Nem compra nem reparo garantem lucro.

Proposta de compra: 70% do pedido até min(pedido, saldo−transferência). Faixa válida pode ser recusada pelo piso NPC. Venda: oferta atual até pedido, respeitando orçamento. BRL com duas casas e parser direto em centavos.

ME Bank: score 0–1000, limite por ativos/faturamento/dívidas/atrasos, até dois contratos ativos. Capital de giro 3,5%/dia econômico, garantido 2%; tarifa inicial 1% retida, sem devolução. Prazos 3/6/12 dias, juros fixos no contrato. Quitação remove juros futuros; amortização recalcula juros futuros do saldo. Multa única 2% do principal de parcela atrasada. Renegociação uma vez com 2% sobre saldo. Garantia de até 60% da avaliação bloqueia anúncio, venda e outro penhor. Após quatro dias de inadimplência, retomada virtual abate dívida e devolve eventual excedente. Crédito não é receita.

Diagnóstico R$ 100 por grupo ou R$ 500 completo, prazo 5s. Reparo por componente/custo real do orçamento, prazo base 8s. Quatro qualidades alteram preço/condição/garantia/risco; reincidência usa parâmetro predefinido na geração, nunca sorteio arbitrário pós-compra. Origem e desvalorização de sinistro permanecem.

Dia econômico: 10 minutos reais. Despesa por imóvel+estoque+salários+marketing gera conta, sem débito automático. Proteção de ausência limita sete dias econômicos no total até a próxima atividade, inclusive quando worker fica ativo. Calendário econômico pausa após teto; leilões/serviços continuam pelo relógio real. Contas existentes e contratos não são apagados ao voltar.

Resultado realizado = margem efetiva das vendas/destinações − despesas operacionais pagas − juros/tarifas/multas pagos. Aquisição, transferência, diagnóstico do próprio ativo, reparo e anúncio integram custo; receita de venda é separada do lucro. Patrimônio líquido estimado = caixa+reservas+referência do estoque−dívidas/contas. Referência é estimativa, não valor garantido nem FIPE oficial. Imóveis entram como desembolso na demo; não há depreciação/avaliação patrimonial imobiliária completa.

Recuperação paga R$ 350 por serviço NPC, uma vez por dia apenas com caixa <R$ 1.000; não perdoa dívidas. Missões únicas não podem ser repetidas. Cenários injetam capital identificado somente em homologação. Ver resultados e limitações do simulador em `docs/BALANCING_V2.md`.

Estética 0.3: lavagem R$80/30s, polimento R$600/75s até pintura 85%, higienização R$630/75s até interior 90%. Contratação apenas em carro próprio disponível, nunca durante outro serviço; custo capitalizado no veículo. Serviços sem melhoria são recusados, componentes permanecem intactos, sem aumento automático do valor de referência nem garantia de retorno. Leitura/arquivo/silêncio de mensagens não movem caixa.

Carreira 0.4: presença concede 10 XP e um crédito cosmético por dia UTC. Marcos e objetivos concedem apenas XP/créditos, sem saldo, juros, desconto ou prioridade de lance. Meta semanal de R$5.000 usa margem de vendas realizadas (inclui perdas), não faturamento nem lucro líquido. Diagnóstico conta ao concluir e conversa só na primeira abertura daquele contato. Recompensas concluídas são preservadas para resgate único. Ativos não automotivos não geram receita nesta versão.

## Vida e documentação — 0.5

Resultado líquido inclui `life.netResult` além do lucro de veículos menos despesas/juros. Esse acumulador descreve linhas de ledger já efetivadas no mesmo caixa; não creditá-lo novamente. Acontecimento nasce após primeira aquisição, no máximo um por dia econômico, com resultado fixado e alternativa sem desembolso. Custos/risco e influência de reputação/estresse estão em docs/LIFE_SIMULATION.md.

Débitos documentais nascem junto ao anúncio e reduzem a Tabela ME; quitá-los restaura a parcela documental da avaliação, mas custa caixa e entra nas despesas do ativo. Consulta anterior à compra é despesa operacional; após aquisição é custo do ativo. Não limpar passivos por lavagem, reparo, anúncio, penhor ou compra. Garantias contratuais do banco/leilão exigem seus próprios procedimentos. Passivos não são adicionados retroativamente a saves legados.
