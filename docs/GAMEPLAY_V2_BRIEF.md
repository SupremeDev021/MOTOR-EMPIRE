# MOTOR EMPIRE — EXPANSÃO DO GAMEPLAY E SIMULAÇÃO EMPRESARIAL V2

## OBJETIVO PRINCIPAL

Atue como desenvolvedor Full Stack Sênior, Game Designer, especialista em economia de jogos, arquitetura de software, mercado automotivo e segurança.

Analise o repositório GitHub atual do Motor Empire, leia AGENTS.md, PROJECT_STATUS.md, ROADMAP.md e demais documentos existentes.

Continue o desenvolvimento a partir da implementação atual.

Não reinicie o projeto. Preserve funcionalidades existentes que estejam funcionando.

O objetivo desta atualização é transformar Motor Empire em um simulador automotivo empresarial complexo, estratégico, competitivo e realista.

O jogador deverá enfrentar dificuldades financeiras, concorrência, negociações, despesas operacionais, riscos mecânicos, dívidas e decisões empresariais.

Não quero um jogo no qual seja fácil comprar barato e vender caro continuamente.

O dinheiro precisa ser conquistado através de estratégia e conhecimento.

Todas as funcionalidades devem ser integradas ao banco de dados, às regras do servidor e ao sistema de progressão.

O desenvolvimento deverá ocorrer diretamente no repositório GitHub, utilizando o ambiente em nuvem.

---

## 1. REFORMULAR COMPLETAMENTE O MARKETPLACE

Transforme o marketplace em um mercado dinâmico, competitivo e imprevisível.

Implemente geração procedural de veículos e anúncios.

Cada anúncio deverá possuir preços variáveis baseados em:

- Valor de referência.
- Estado mecânico real.
- Estado físico.
- Quilometragem.
- Histórico.
- Documentação.
- Oferta e demanda.
- Localização.
- Urgência do vendedor.
- Perfil financeiro do vendedor.
- Tempo de anúncio.
- Concorrência.
- Raridade.
- Eventos econômicos.

Utilize aleatoriedade controlada por regras econômicas.

Não gerar preços completamente desconectados da realidade econômica do jogo.

Defina previamente condições reais, defeitos e parâmetros dos veículos no momento de sua geração.

Não modificar defeitos de maneira arbitrária depois da compra.

Crie vendedores NPCs com personalidades, patrimônios, dívidas, urgência e capacidade de negociação.

Inclua vendedores particulares, lojistas, colecionadores, oficinas, financeiras, locadoras, concessionárias e empresas.

Os jogadores deverão pesquisar oportunidades manualmente.

Remova indicadores que revelem automaticamente lucro garantido ou a melhor oportunidade disponível.

A tabela de referência deve ser consultável, mas o valor efetivo de revenda deverá depender das condições e da demanda.

Permitir ofertas, contrapropostas, propostas recusadas, agendamento de vistoria, desistências e negociação simultânea.

NPCs concorrentes deverão comprar veículos anunciados.

Anúncios deverão surgir e desaparecer ao longo do tempo, independentemente da atualização da página.

Não permitir exploração através de refresh para gerar novas oportunidades.

Implemente histórico de anúncios, favoritos, alertas e filtros avançados.

Crie diferentes mercados:

- Venda direta.
- Particular.
- Repasse.
- Consignação.
- Intermediação.
- Frotas.
- Veículos recuperados.
- Importados.
- Colecionáveis.

O jogador deverá conseguir realizar vendas com lucro ou prejuízo.

---

## 2. SISTEMA BANCÁRIO — ME BANK

Substitua ou integre a seção Financeiro a um banco digital virtual chamado ME Bank.

Crie uma experiência semelhante a um aplicativo bancário empresarial.

Implemente:

- Conta corrente.
- Saldo disponível.
- Saldo reservado.
- Extrato.
- Fluxo de caixa.
- Contas a pagar.
- Contas a receber.
- Demonstrativo de resultados.
- Balanço patrimonial.
- Dívidas.
- Parcelamentos.
- Contratos.
- Score de crédito.
- Limites.
- Gerente virtual.
- Simulador financeiro.

Serviços bancários:

- Empréstimo pessoal.
- Crédito empresarial.
- Capital de giro.
- Financiamento veicular.
- Crédito com garantia.
- Limite emergencial.
- Antecipação de recebíveis.
- Renegociação.
- Aplicações virtuais.
- Seguros.

Crie um score de crédito de 0 a 1.000.

Calcule o score utilizando:

- Histórico de pagamentos.
- Dívidas existentes.
- Comprometimento de renda.
- Patrimônio líquido.
- Faturamento.
- Lucratividade.
- Tempo de atividade.
- Garantias.
- Inadimplência.
- Histórico empresarial.

O banco não deverá aprovar automaticamente todas as solicitações.

Implemente análise de crédito, aprovação parcial, recusa e contrapropostas.

Cada contrato deverá possuir:

- Valor principal.
- Taxa de juros.
- Prazo.
- Quantidade de parcelas.
- Valor das parcelas.
- Custo total.
- Datas de vencimento.
- Garantias.
- Multas.
- Juros por atraso.
- Regras de quitação antecipada.

Permita amortizações e antecipação de parcelas.

Implemente reserva de garantias sobre veículos.

Veículos financiados ou vinculados a garantias não poderão ser vendidos livremente sem liquidação ou autorização prevista no contrato.

Implemente consequências progressivas para inadimplência.

Inclua renegociação, cobrança, redução de score e execução de garantias.

Quando houver retomada de veículos pelo banco, permita que sejam disponibilizados em leilões de recuperação financeira.

Implemente recuperação empresarial e falência virtual.

Crie mecanismos de recomeço para jogadores insolventes.

Evite que empréstimos sejam explorados para criar dinheiro infinito, abandonar contas ou transferir recursos fraudulentamente.

Todos os valores devem ser virtuais, sem conversão ou saque em dinheiro real.

---

## 3. GERENTE BANCÁRIO VIRTUAL

Crie personagens bancários NPCs.

O jogador deverá conseguir conversar com seu gerente.

Permitir:

- Solicitar análise de crédito.
- Pedir aumento de limite.
- Solicitar empréstimo.
- Negociar taxas.
- Renegociar dívida.
- Oferecer garantias.
- Solicitar financiamento.
- Consultar motivos de recusa.

Utilize regras financeiras reais do universo do jogo para controlar decisões.

O diálogo poderá ser gerado por um motor de regras inicialmente.

Prepare integração futura com inteligência artificial.

Nenhuma resposta textual de NPC poderá alterar saldo, aprovar crédito ou modificar contrato sem validação do backend.

---

## 4. REFORMULAÇÃO COMPLETA DOS LEILÕES

Transforme os leilões em um dos principais sistemas competitivos do jogo.

Crie casas de leilão virtuais com identidades, reputações, especializações, calendários e taxas próprias.

Tipos de leilões:

- Financeiras.
- Seguradoras.
- Frotas.
- Judiciais virtuais.
- Veículos retomados.
- Pequena monta.
- Média monta.
- Grande monta.
- Colecionáveis.
- Premium.
- Lotes múltiplos.
- Projetos abandonados.
- Leilões de jogadores.

Crie diferentes modalidades:

- Multiplayer com jogadores online.
- Individual contra NPCs.
- Salas mistas com NPCs identificados.
- Leilão programado.
- Leilão instantâneo.
- Leilão com preço de reserva.
- Eventos especiais.

Cada leilão deverá possuir:

- Edital.
- Regulamento.
- Data de abertura.
- Data de encerramento.
- Localização virtual.
- Leiloeiro.
- Participantes.
- Lotes.
- Lance inicial.
- Incremento mínimo.
- Preço de reserva, quando aplicável.
- Taxas.
- Condições de pagamento.
- Regras de retirada.
- Prazo de retirada.

Antes da participação, exigir aceite das regras e verificar capacidade financeira.

Implemente caução, reserva de saldo ou garantias conforme categoria.

Não confundir caução com taxa.

Valores reservados deverão ser liberados quando não houver mais obrigação contratual.

Crie salas de espera e salas ao vivo utilizando atualizações em tempo real.

Exibir:

- Participantes online.
- Histórico de lances.
- Próximos lotes.
- Lance atual.
- Contagem regressiva.
- Identificação de NPCs.
- Notificações de lance superado.
- Status do lote.
- Custos adicionais.
- Regras de pagamento.

Implemente proteção contra lances de último segundo.

Quando houver lance próximo do encerramento, prorrogar o leilão de acordo com regra configurável.

Implemente lance automático com limite financeiro.

Impeça lances inválidos, concorrência inconsistente, saldo insuficiente e manipulação do relógio.

Implemente pagamento atômico, idempotência e transferência segura de propriedade.

O encerramento deverá funcionar mesmo quando todos os participantes estiverem offline.

Utilize processamento agendado confiável e tarefas recuperáveis em caso de falha.

---

## 5. NPCS COMPETITIVOS NOS LEILÕES

Crie NPCs especializados em leilões.

Perfis:

- Revendedor iniciante.
- Comprador experiente.
- Especialista em recuperação.
- Mecânico.
- Colecionador.
- Comprador de peças.
- Grande concessionário.
- Investidor conservador.
- Investidor agressivo.

Cada NPC deverá possuir:

- Orçamento limitado.
- Especialização.
- Margem desejada.
- Capacidade de avaliar riscos.
- Experiência.
- Estratégia de lance.
- Limite máximo.
- Patrimônio.
- Histórico de negócios.

NPCs deverão disputar boas oportunidades e abandonar lances que ultrapassem seus limites.

Não utilizar NPCs para inflar artificialmente lances.

Crie níveis de dificuldade baseados em competência e estratégia, e não em dinheiro infinito.

---

## 6. PÓS-ARREMATAÇÃO

Após vencer um leilão, o jogador deverá receber um contrato de arrematação.

Exibir:

- Valor do lance vencedor.
- Comissão.
- Taxas administrativas.
- Despesas de pátio.
- Transporte.
- Documentação.
- Prazo de pagamento.
- Prazo de retirada.
- Condições conhecidas.
- Restrições.

Implemente contratação de transporte virtual.

Veículos sem condições de rodagem deverão exigir guincho ou transporte adequado.

Caso não sejam retirados no prazo, aplicar taxas configuráveis.

Disponibilize o veículo na garagem ou oficina após conclusão dos procedimentos.

Preserve permanentemente o histórico de origem do veículo.

---

## 7. SISTEMA DE DANOS VEICULARES

Crie um modelo detalhado de condições mecânicas, elétricas, estruturais e estéticas.

Cada veículo individual deverá possuir componentes próprios, com:

- Condição percentual.
- Defeito.
- Gravidade.
- Sintomas.
- Custo estimado.
- Estado de diagnóstico.
- Possibilidade de reparo.
- Necessidade de substituição.
- Impacto na segurança virtual.
- Impacto no valor comercial.

Implemente componentes:

Motor:

- Cabeçote.
- Junta.
- Pistões.
- Bloco.
- Turbina.
- Correias.
- Sistema de lubrificação.
- Sistema de injeção.

Câmbio:

- Embreagem.
- Engrenagens.
- Conversor.
- Mecatrônica.
- Componentes internos.

Suspensão:

- Amortecedores.
- Molas.
- Bandejas.
- Buchas.
- Pivôs.

Outros sistemas:

- Freios.
- Direção.
- Arrefecimento.
- Elétrica.
- Bateria.
- Alternador.
- Sensores.
- Airbags.
- Cintos.
- Pneus.

Danos físicos:

- Capô.
- Para-choques.
- Portas.
- Faróis.
- Lanternas.
- Para-lamas.
- Vidros.
- Teto.
- Porta-malas.
- Interior.
- Longarinas.
- Colunas.
- Assoalho.
- Chassi.

Classifique os danos em leves, moderados, graves e irreparáveis conforme as regras fictícias do jogo.

Inclua classificações de origem inspiradas em pequena, média e grande monta, sem apresentá-las como classificação jurídica oficial.

Veículos com danos irreparáveis ou restrições incompatíveis com circulação deverão ser destinados a peças ou descarte virtual.

Crie restrições específicas para veículos recuperáveis.

---

## 8. OFICINA AVANÇADA

Reformule completamente a interface da oficina.

O jogador deverá visualizar um mapa gráfico do veículo.

Cada região deverá ser selecionável.

Ao selecionar uma peça, exibir condições conhecidas, diagnóstico, defeito, custo, opções de serviço e prazo.

Não revelar automaticamente defeitos ainda não diagnosticados.

Implemente:

- Scanner eletrônico.
- Diagnóstico de motor.
- Diagnóstico de câmbio.
- Diagnóstico elétrico.
- Avaliação de suspensão.
- Inspeção estrutural.
- Teste de rodagem.
- Inspeção de segurança.
- Laudo completo.

Cada inspeção deverá possuir custo, duração, precisão e escopo.

Crie orçamento completo com peças e mão de obra.

Permita selecionar individualmente os reparos.

Disponibilize diferentes qualidades de peças:

- Usadas.
- Recuperadas.
- Paralelas.
- Originais.
- Premium.

Cada peça deverá possuir qualidade, preço, disponibilidade, durabilidade e garantia virtual.

Implemente fornecedores de peças.

Crie variação de preços e estoque de componentes.

Permita contratar oficinas terceirizadas ou utilizar oficina própria.

Oficinas deverão possuir:

- Capacidade.
- Funcionários.
- Especialização.
- Equipamentos.
- Reputação.
- Eficiência.
- Fila de serviços.

Implemente reparos que demandem tempo.

O tempo deverá ser controlado pelo servidor.

Ao concluir o reparo, atualizar a condição dos componentes e o valor estimado do veículo.

Não garantir lucro após reparo.

Implemente reincidência de defeitos conforme qualidade do serviço e das peças.

Não permita anunciar como plenamente recuperado um veículo que ainda possua impedimentos mecânicos, estruturais ou de segurança definidos pelas regras do jogo.

---

## 9. HISTÓRICO VEICULAR E ME CHECK

Crie um sistema de consulta veicular denominado ME Check.

Exibir informações disponíveis conforme tipo de consulta:

- Proprietários anteriores.
- Histórico de compra e venda.
- Histórico de leilão.
- Sinistros.
- Classificação de danos.
- Histórico de reparos.
- Garantias financeiras.
- Quilometragem.
- Documentação.
- Restrições.
- Avaliações.

O histórico deverá ser permanente e auditável.

Reparar um veículo não deverá apagar seu histórico.

Veículos recuperados poderão apresentar desvalorização permanente.

O jogador poderá contratar diferentes níveis de consulta.

Impedir falsificação de histórico através do frontend.

---

## 10. REFORMULAÇÃO DA MINHA LOJA

Transforme a seção Minha Loja em um sistema completo de administração empresarial.

Implemente configuração de:

- Nome.
- Logotipo.
- Identidade visual.
- Fachada.
- Localização.
- Imóvel próprio ou alugado.
- Horários.
- Especialização.
- Capacidade.
- Estoque.
- Atendimento.
- Política de preços.
- Política de descontos.
- Margem desejada.
- Comissão de vendedores.
- Garantias.
- Marketing.
- Segurança.
- Seguros.
- Filiais.

Crie diferentes imóveis comerciais com custos, localização, fluxo de clientes e capacidade.

A localização deverá influenciar demanda, despesas e perfil dos compradores.

Permita evolução física do estabelecimento.

Crie configurações para automatizar determinadas tarefas através de funcionários, respeitando suas habilidades e limites.

---

## 11. GESTÃO DE FUNCIONÁRIOS

Implemente contratação e gerenciamento de funcionários NPCs.

Cargos:

- Vendedor.
- Comprador.
- Gerente comercial.
- Avaliador.
- Mecânico.
- Funileiro.
- Especialista em leilão.
- Financeiro.
- Marketing.
- Despachante.

Cada funcionário deverá possuir:

- Salário.
- Experiência.
- Nível.
- Especialização.
- Produtividade.
- Satisfação.
- Habilidades.
- Carga de trabalho.
- Histórico de desempenho.

Permita contratação, demissão, treinamento, promoção e atribuição de tarefas.

Funcionários deverão gerar despesas recorrentes.

Implemente produtividade compatível com experiência e capacidade.

Funcionários não deverão realizar operações financeiras ilimitadas.

O jogador deverá configurar limites de compras, descontos, negociações e despesas autorizadas.

---

## 12. DASHBOARD EMPRESARIAL

Crie um painel completo com:

- Faturamento.
- Lucro bruto.
- Lucro líquido.
- Margem.
- Despesas fixas.
- Despesas variáveis.
- Capital de giro.
- Capital imobilizado.
- Patrimônio líquido.
- Dívidas.
- Contas a pagar.
- Contas a receber.
- Estoque.
- Giro de estoque.
- Tempo médio de venda.
- Ticket médio.
- Taxa de conversão.
- Clientes atendidos.
- Desempenho dos funcionários.
- Veículos mais lucrativos.
- Veículos parados.
- Histórico de resultados.
- Projeções financeiras identificadas como estimativas.

Inclua demonstrativo de resultados e balanço patrimonial.

Não confundir faturamento com lucro.

Todos os indicadores devem ser calculados utilizando transações efetivamente registradas.

---

## 13. DESPESAS, CAPITAL DE GIRO E DIFICULDADE FINANCEIRA

Implemente despesas operacionais recorrentes:

- Aluguel.
- Financiamentos.
- Salários.
- Comissões.
- Energia.
- Serviços.
- Marketing.
- Transporte.
- Manutenção.
- Seguros.
- Taxas administrativas.
- Documentação.
- Despesas de estoque.

Crie um calendário financeiro virtual.

Exiba vencimentos futuros.

O jogador deverá manter dinheiro suficiente para cumprir obrigações.

Implemente desvalorização de estoque e custos de permanência.

Veículos parados deverão comprometer o capital de giro.

Crie ciclos econômicos que afetem demanda, disponibilidade de crédito, juros e custos de peças.

Utilize parâmetros configuráveis para balanceamento.

Não permita que a economia gere crescimento financeiro ilimitado através de operações repetitivas.

---

## 14. CLIENTES, ATENDIMENTO E PÓS-VENDA

Crie compradores NPCs com necessidades e orçamentos distintos.

Cada cliente deverá possuir preferências por:

- Categoria.
- Preço.
- Ano.
- Quilometragem.
- Condição.
- Localização.
- Garantia.
- Forma de pagamento.

Clientes poderão comparar diferentes lojas e anúncios.

Implemente propostas, visitas, negociações, desistências e compras.

Crie reputação empresarial baseada em:

- Qualidade dos veículos.
- Atendimento.
- Transparência.
- Histórico de vendas.
- Reclamações.
- Cumprimento de garantias.

Implemente reclamações após a venda quando defeitos previamente existentes ou reparos de baixa qualidade gerarem problemas dentro do jogo.

Permitir atendimento, reparo em garantia e resolução de reclamações.

Evite eventos arbitrários impossíveis de prever ou administrar.

---

## 15. NOVOS MÓDULOS INTEGRADOS

Prepare arquitetura para:

- ME Bank.
- ME Check.
- ME Seguros.
- ME Transportes.
- ME Peças.
- ME Despachante.
- ME Contabilidade.
- ME Notícias.
- ME Garantia.
- ME Frotas.

Esses módulos deverão compartilhar informações através de serviços internos consistentes.

Não criar sistemas isolados que dupliquem saldos, veículos ou contratos.

Priorize implementar integralmente os módulos necessários ao ciclo jogável.

Funcionalidades futuras deverão ser controladas por feature flags.

---

## 16. ECONOMIA E PASSAGEM DO TEMPO

Crie um relógio econômico centralizado.

Diferencie tempo real de tempo econômico do jogo.

Defina uma configuração inicial de calendário acelerado, ajustável pelo administrador.

Utilize horários reais do servidor para leilões multiplayer e operações concorrentes.

Utilize regras econômicas configuráveis para despesas, parcelas, reparos e geração de oportunidades.

Apresente claramente os vencimentos reais e virtuais.

Não altere retroativamente contratos existentes quando o administrador modificar parâmetros gerais.

O mundo deverá continuar funcionando quando o jogador estiver offline.

Não aplicar custos offline ilimitados capazes de destruir a empresa por longos períodos de ausência.

Crie regras transparentes de recuperação, tolerância e balanceamento.

---

## 17. SEGURANÇA E CONSISTÊNCIA

Toda a lógica crítica deverá estar no backend.

Implemente:

- Transações atômicas.
- Registro financeiro auditável.
- Idempotência.
- RLS.
- Controle de concorrência.
- Bloqueio de garantias.
- Reserva de saldo.
- Controle de propriedade.
- Validação de contratos.
- Processamento agendado recuperável.
- Proteção contra manipulação de preços.
- Proteção contra duplicação de veículos.
- Proteção contra transferência fraudulenta.
- Proteção contra exploração de empréstimos.
- Proteção contra abuso de múltiplas contas.

Utilize valores monetários em centavos inteiros ou decimais exatos.

Nunca permita que o frontend determine saldo, aprovação de crédito, resultado financeiro, defeitos reais ou propriedade.

---

## 18. PAINEL ADMINISTRATIVO

Expanda o painel administrativo existente.

Permitir configurar:

- Dificuldade financeira.
- Saldo inicial.
- Taxas bancárias.
- Juros.
- Limites de crédito.
- Fórmula de score.
- Regras de inadimplência.
- Garantias.
- Taxas de leilão.
- Cauções.
- Calendário de leilões.
- Comportamento dos NPCs.
- Geração de anúncios.
- Faixas de preços.
- Probabilidade de defeitos.
- Componentes veiculares.
- Custos de reparo.
- Disponibilidade de peças.
- Salários.
- Aluguéis.
- Custos operacionais.
- Eventos econômicos.
- Velocidade do calendário.
- Missões.
- Benefícios VIP.

Implemente controle de versões das configurações econômicas.

Crie ferramentas de análise de inflação, distribuição de patrimônio, inadimplência, lucratividade média e concentração de riqueza.

Toda alteração administrativa deverá possuir auditoria.

---

## 19. SISTEMA VIP E MONETIZAÇÃO

Preserve o sistema de monetização existente.

Prepare benefícios comerciais que não eliminem a dificuldade financeira.

VIPs poderão receber:

- Temas bancários exclusivos.
- Aparências de concessionária.
- Personalização de fachadas.
- Avatares.
- Emblemas.
- Relatórios adicionais.
- Organização avançada.
- Cosméticos.
- Personalização de garagem.
- Identidade visual especial.

Não permitir que pagamentos reais eliminem dívidas virtuais, garantam aprovação bancária, manipulem leilões ou concedam lucro automático.

Não comercializar dinheiro virtual negociável entre jogadores.

Mantenha os pagamentos em ambiente de testes até autorização expressa para ativação comercial.

---

## 20. TESTES E BALANCEAMENTO

Implemente testes automatizados para:

- Compras simultâneas.
- Vendas.
- Negociações.
- Empréstimos.
- Parcelamentos.
- Juros.
- Inadimplência.
- Renegociação.
- Garantias.
- Retomada de veículos.
- Leilões.
- Reserva de saldo.
- Encerramento de leilões.
- Reparos.
- Histórico veicular.
- Despesas empresariais.
- Pagamentos de funcionários.
- Cálculo de lucro.
- Persistência.

Crie simuladores automatizados de jogadores NPCs para testar a economia.

Simule diferentes perfis:

- Jogador conservador.
- Jogador agressivo.
- Jogador endividado.
- Especialista em leilões.
- Revendedor popular.
- Empresário premium.

Avalie se existem formas de gerar dinheiro infinito ou crescimento descontrolado.

Documente resultados de balanceamento.

Crie testes para garantir que seja possível crescer utilizando estratégia legítima.

---

## 21. MODO JOGÁVEL DE HOMOLOGAÇÃO

Disponibilize uma versão jogável contendo, no mínimo:

- Marketplace dinâmico.
- Compra e venda.
- Negociação com NPCs.
- Banco.
- Empréstimos.
- Score.
- Contratos.
- Leilões contra NPCs.
- Estrutura de leilões multiplayer.
- Garagem.
- Diagnóstico mecânico.
- Danos físicos.
- Reparos.
- Histórico veicular.
- Minha Loja.
- Despesas operacionais.
- Painel financeiro.
- Sistema de progressão.
- Painel administrativo.
- Estrutura VIP.

Crie cenários de teste:

1. Jogador iniciante.
2. Revendedor endividado.
3. Lojista estabelecido.
4. Especialista em leilões.
5. Empresário premium.

Esses cenários deverão funcionar exclusivamente em ambiente de demonstração ou homologação.

Não compartilhar saldos de teste com a economia de produção.

---

## 22. EXECUÇÃO E CONTINUIDADE

Inicie analisando o repositório atual.

Identifique funcionalidades existentes que precisam ser corrigidas, integradas ou ampliadas.

Organize as implementações nesta ordem:

FASE 1:
Marketplace dinâmico, regras econômicas e segurança financeira.

FASE 2:
ME Bank, crédito, contratos, score, dívidas e calendário financeiro.

FASE 3:
Reformulação dos leilões e NPCs competitivos.

FASE 4:
Diagnóstico, componentes, danos físicos, oficina e histórico.

FASE 5:
Minha Loja, despesas, funcionários e gestão empresarial.

FASE 6:
Integração dos sistemas, administração, balanceamento e VIP.

FASE 7:
Testes completos e publicação de homologação.

Não entregue apenas telas ou documentação.

Implemente funcionalidades reais.

Execute testes após cada etapa.

Preserve a versão jogável durante todo o desenvolvimento.

Realize commits organizados.

Atualize PROJECT_STATUS.md, ROADMAP.md, CHANGELOG.md e AGENTS.md.

Caso encontre bloqueios externos, documente-os e continue tarefas independentes.

Ao final, disponibilize a URL de homologação se o deploy tiver sido realizado e confirmado.

Informe quais funcionalidades estão efetivamente operacionais e quais ainda dependem de configuração.

Comece agora.
