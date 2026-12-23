# Balanceamento V2 — simulações reproduzíveis

Rodada local da 0.2.0: `npm test -- --disableConsoleIntercept`. Implementação em `tests/balance.test.ts`. Dez sementes por perfil (seed × 997), dez dias simulados, estado isolado por execução, sem tocar carteira da demo. Conservador/popular selecionam por preço relativo à referência pública; agressivo compra sem essa seleção, endividado não paga parcelas. Premium e leiloeiro recebem capital explícito de cenário. Leiloeiro acrescenta vistoria/caução/teto à estratégia de compra; não representa um especialista otimizado nem mede o ciclo completo de recuperação em leilões.

| Perfil      | Vendas | Com ganho / com perda | Menor resultado líquido | Maior resultado líquido |
| ----------- | -----: | --------------------: | ----------------------: | ----------------------: |
| Conservador |     60 |                60 / 0 |             R$ 1.689,23 |            R$ 29.828,40 |
| Agressivo   |     78 |               28 / 50 |           −R$ 15.352,40 |            −R$ 6.704,19 |
| Endividado  |     91 |               29 / 62 |           −R$ 20.904,75 |            −R$ 4.604,19 |
| Leiloeiro   |    100 |               33 / 67 |           −R$ 26.582,50 |            −R$ 4.804,19 |
| Popular     |     51 |                51 / 0 |             R$ 1.689,23 |            R$ 19.345,39 |
| Premium     |    100 |               58 / 42 |           −R$ 46.738,94 |            R$ 35.626,24 |

Vendas são somadas nas dez execuções; intervalo é o resultado realizado por execução, descontadas despesas e tarifas pagas. Não representa patrimônio final nem dívidas ainda não pagas; o teste confere separadamente saldo/ledger e obrigação do empréstimo. Simulação pura não emite heartbeat do usuário, portanto aplica o mesmo teto de sete dias de custos da ausência; não é projeção de dez dias de atividade contínua. Leilões precisam de relógio em passos curtos para estudo longitudinal completo; os testes específicos verificam lance, prorrogação, reserva e liquidação.

Resultados mostram que filtrar oportunidades pode crescer legitimamente nesta amostra, enquanto comprar indiscriminadamente pode perder capital. Os sessenta negócios conservadores lucrativos são consequência da seleção nesta amostra, não garantia de venda ou identificação automática de melhor oportunidade no produto.

Cada passo exige saldo inteiro não negativo e soma do ledger igual ao caixa. Vinte ciclos imediatos de empréstimo de R$ 1.000 com quitação reduzem o caixa em R$ 200 por tarifas, sem dívida residual. Originação custa 1%, evitando ciclos gratuitos de score; a fórmula de score ainda precisa de acompanhamento para abuso financiado por riqueza inicial. Recompensas e apoio diário são limitados.

Limites: não prova inexistência de exploits, inflação global estável, distribuição justa de riqueza ou ausência de comportamento coordenado/multi-contas. Não simula fornecedores, inadimplência agregada, choques econômicos, pós-venda ou economia compartilhada. Antes de produção, aumentar horizonte/sementes, medir giro/retorno por capital/risco e operar telemetria com contas autenticadas, preservando dados pessoais.

## Rodada 0.5 — consulta e regularização

Mesmas dez sementes/dez dias/seis perfis, agora com consulta paga e quitação das obrigações documentais antes de anunciar. Seleção exige caixa para preço, transferência, anúncio, consulta e débitos. O script usa as regras reais, sem liberar a revenda por fixture. Registros com problemas nascem na geração; a regularização restaura o valor documental, mantendo custos no ativo.

| Perfil      | Vendas | Com ganho / com perda | Menor resultado líquido | Maior resultado líquido |
| ----------- | -----: | --------------------: | ----------------------: | ----------------------: |
| Conservador |     58 |                58 / 0 |             R$ 1.609,23 |            R$ 22.572,75 |
| Agressivo   |     76 |               28 / 48 |           −R$ 14.083,68 |              −R$ 489,83 |
| Endividado  |     90 |               29 / 61 |           −R$ 19.401,34 |             R$ 1.610,17 |
| Leiloeiro   |    100 |               33 / 67 |           −R$ 27.082,19 |             R$ 1.410,17 |
| Popular     |     50 |                50 / 0 |             R$ 1.609,23 |            R$ 17.021,66 |
| Premium     |    100 |               62 / 38 |           −R$ 24.229,46 |            R$ 53.816,61 |

Sete testes passaram, com saldo/ledger conservados. Resultados de 0.2 acima são históricos. Os perfis não escolhem acontecimentos de vida: a avaliação aleatória de decisões está nos testes dedicados, não nesta tabela. Não mede inflação multiplayer, progressão de imóveis/barcos/empresas ou equilíbrio de longo prazo.
