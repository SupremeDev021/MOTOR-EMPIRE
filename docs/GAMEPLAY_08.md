# Negociação, serviços e decisões — 0.8

## Anúncios e conversas

Publicar cobra a taxa existente e cria uma campanha sem oferta. O primeiro contato chega entre20–65s pelo relógio do servidor; recusar ou expirar a proposta agenda outro contato. Cada contato tem ID, nome, orçamento fixo, validade de3min e conversa própria. Perfis incluem ofertas baixas, intermediárias, boas e tentativas fictícias de Pix agendado, cheque pendente e intermediário. Orçamento/perfil/sorteio/horário de chegada não são enviados ao cliente. Reabrir a conversa não rerrola nada. Nomes representam personagens da simulação; a sala online continua exclusiva de membros presentes.

A conferência gratuita no banco verifica a liquidação do pagamento virtual; não credita saldo. O crédito e a taxa da venda só são efetivados no aceite. Liberar sem checagem exige consentimento explícito; em tentativa de golpe perde-se o ativo e reconhece-se o custo já desembolsado, sem debitar novamente o caixa, sem receita/XP/venda concluída. Contato verificado como pendente não pode receber o veículo. Ações de venda/contraproposta/conferência/recusa validam o contato atual no servidor.

Anúncios anteriores com proposta migram como contatos honestos já verificados, preservando oferta, orçamento, validade e conversa; sem fraude retroativa. Republicar inicia outra campanha. Vendedores podem desconversar, mas seu diálogo nunca altera o cadastro ou cria débitos novos. API esconde documentação/passivos não consultados. Comprar com passivo desconhecido só é permitido pelo aceite explícito `buy-unchecked`; passivo já consultado mantém o consentimento anterior. Compra limpa legada continua compatível.

## Oficina e despachante

Diagnóstico de sistema:1min; completo:2min. Seleção conjunta aceita somente componentes diagnosticados, reparáveis e com melhoria real para a qualidade escolhida. Reparo varia por sistema (suspensão2min, motor3min, câmbio4min, estrutura5min), quantidade e equipe, sempre limitado a1–5min por contrato. Estética:lavagem1min, polimento/interior2min. Prazos anteriores já contratados não são recalculados.

Lígia/ME Despachante está no ME Check, garagem e caixa de mensagens. Consulta e consentimento obrigatórios; cobra débitos +R$180 de serviço uma vez, com orçamento e prazo antes do aceite. Cria protocolo de1–5min. Restrições continuam até concluir. O worker quita somente obrigações contratadas e preserva novos débitos, gravames de empréstimo/penhor, origem e sinistro. Serviço pendente impede anunciar. Nenhuma nova tabela ou migração SQL é necessária; contratos fazem parte do snapshot PostgreSQL canônico.

Todos os vencimentos (oficina, despachante, contatos, trajetória, transporte e leilão) alimentam a mesma seleção de pendências do worker local e hospedado. O cron externo por minuto pode acrescentar até o intervalo de execução ao processamento offline; ao acessar, tarefas vencidas são processadas imediatamente. Prazo não depende de aba aberta.

## Tutorial e trajetória

Contas novas recebem guia inicial de7 passos. Concluir/pular grava a preferência no snapshot, sem novo aporte, prêmio ou reset. Conta antiga não é obrigada a refazer o guia. O capital continuaR$30.000 e todas as despesas saem da mesma carteira.

Após primeira compra, um acontecimento é agendado entre45–150s. O horário é privado e estável. Um evento por dia econômico, sem fila de eventos durante a ausência. Uma decisão pendente abre janela obrigatória sem fechar por Escape/fundo, e o servidor bloqueia outras ações do jogador, inclusive lances na sala. Processamento automático e liquidação de contratos continuam. Sempre há escolha sem desembolso; risco/resultado são fixados na criação e protegidos contra replay. Fechar/reabrir o jogo preserva a decisão.

## Pregões

Novos lotes individuais e salas compartilhadas:20s iniciais, lances finais mantêm até8s, teto total40s, próximo lote após3s. Contratos antigos sem metadados preservam45s/12s/90s. Reserva integral, caução, transporte e commit atômico da sala permanecem.

## Verificação

`tests/gameplay-08.test.ts` cobre atrasos, variedade, sorteio estável, dados privados, golpes/conferência/perda única, IDs antigos, migração de oferta, lotes/prazos antigos, oficina em lote, despachante offline e decisões obrigatórias. Cenários de balanceamento agora avançam o relógio dos contratos e conferem compradores, sem vendas instantâneas.

Playwright usa banco exclusivo `.data/e2e*.sqlite`, loopback3001 e uma fixture de relógio apenas no processo de testes. Ela primeiro verifica os prazos contratados de1–5min e depois vence somente contratos da sessão de teste. Não há endpoint, segredo ou flag de aceleração no produto. Um cenário próprio verifica guia e seleção em lote; outro verifica janela obrigatória por Escape/fundo, decisão e diário. A validação remota deve repetir serviço pelo cron real, sem essa fixture.
