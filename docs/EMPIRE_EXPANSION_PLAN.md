# Motor Empire — do revendedor à holding

Direção aprovada pelo pedido do proprietário: combinar as referências visuais e de gameplay de Stradale e RepasseBR, mantendo jogo próprio e ampliando, em fases, leilões de imóveis, embarcações e empresas. Este documento especifica trabalho futuro e critérios de conclusão; não anuncia funcionalidades indisponíveis como prontas.

## O que sustenta a progressão

O ciclo curto é pesquisar, conversar, inspecionar, negociar e concluir um negócio com custos e riscos conhecidos ou investigáveis. O ciclo intermediário é especializar a empresa, treinar equipe, aumentar capacidade e atender contratos mais exigentes. O ciclo longo é construir coleção, reputação e uma carteira diversificada de ativos e operações.

Uma pessoa deve conseguir crescer por estratégia, recuperar-se de decisões ruins e estabelecer seu próximo objetivo. Tempo de uso isolado não garante crescimento. Não há reset forçado do patrimônio por uma temporada nem compra real que perdoe dívidas ou garanta arrematação.

### Operacional na 0.4

- Nove capítulos de carreira ligados a compras, diagnósticos, vendas, reparos, leilões, imóvel empresarial e diversidade de modelos.
- Presença uma vez por dia real UTC, sequência de até sete dias e contador de visitas. +10 XP e um crédito de estilo; a presença não condiciona a manutenção de conquistas. Despesas e dívidas continuam seguindo as regras financeiras existentes.
- Três objetivos diários: dois contatos distintos, diagnóstico concluído e venda. Três semanais: cinco vendas, três reparos e R$5.000 de margem realizada. A margem inclui perdas e não equivale a faturamento ou lucro líquido empresarial.
- Recompensas concluídas ficam guardadas para resgate único, mesmo após a virada do período. XP e créditos cosméticos não aumentam o caixa nem o limite bancário.
- Quatro emblemas para adquirir/equipar com créditos de estilo. Sem conversão para dinheiro, itens vendáveis ou vantagem de leilão.
- Álbum dos 100 modelos: descoberta após aquisição real; vender ou destinar o carro não apaga o registro.
- Próximo capítulo visível na home; mensagens incluem prêmios pendentes.
- Sessão demo com validade deslizante de 30 dias de inatividade, mesmo arquivo/cookie; worker não prolonga sessão. Não equivale a conta autenticada durável ou backup.

## Fases e critérios de entrega

| Fase                    | Experiência proposta                                                                                        | Dependências e conclusão verificável                                                                                                                                                                                         |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fundação contínua       | Economia autenticada, fotos licenciadas, concorrência e recuperação                                         | Conectar PostgreSQL/worker hospedado, homologar RLS e duas contas reais, testar restauração, observabilidade, limites e carga. Não importar dinheiro demo                                                                    |
| 1 — Automotivo avançado | Pedidos de clientes por perfil, trocas com avaliação, consignação, P2P, fornecedores, reputação e pós-venda | Contratos versionados, custos completos, propriedade e saldo atômicos, estoque reservado, orçamento NPC finito. Testar troca de dois ativos e troco sem duplicação ou lavagem de vendas                                      |
| 2 — Imóveis             | Casas, apartamentos, terrenos, galpões e leilões imobiliários                                               | Registro de propriedade fictício, análise documental/ocupação, avaliação, reforma por etapa, comissão, tributos, condomínio, prazo de retirada/posse e custos offline limitados. Duas pessoas não podem possuir o mesmo lote |
| 3 — Náutica             | Barcos, lanchas e ativos de marina                                                                          | Casco, motor, elétrica, vistoria náutica, documentação fictícia, armazenamento, seguro, transporte e procura sazonal. Preço de compra não omite custo de marina ou recuperação                                               |
| 4 — Empresas            | Oficinas, revendas e transportadoras adquiríveis                                                            | Avaliação de caixa, estoque, dívidas, equipe, contratos e riscos. Transferência não apaga passivos. Receita deriva de operações simuladas verificáveis, com custos e capacidade, não de rendimento infinito por clique       |
| 5 — Holding             | Filiais, participações, patrimônio consolidado, especializações e legado                                    | Evitar receita e ativo contados em duplicidade. Empresas controladas não geram dinheiro ao vender umas para as outras; garantias cruzadas têm limite e um mesmo ativo não pode ser penhorado duas vezes                      |
| Comunidade/temporadas   | Eventos de domínio, exposições, classificações verificadas e cooperação                                     | Contas autenticadas, antiabuso e telemetria. Exibir participantes reais e NPCs identificados; não inventar pódio. Classificação deve considerar risco/custo e combater vendas circulares                                     |

## Regras por mercado

**Imóveis:** estudar matrícula e ocupação fictícias antes de prestar caução; reservar caixa para compra e obra. Um imóvel pode estar vago, ocupado ou com reforma pendente. Locação exige contrato, manutenção, vacância e eventual inadimplência simulada previsível. Não prometer rentabilidade. Reforma modifica condição, não apaga histórico de sinistro ou pendência de titularidade.

**Embarcações:** custo de marina/transporte pode tornar um arremate barato ruim. Diagnóstico tem escopo de casco, propulsão e segurança. Danos irreparáveis bloqueiam operação e levam a peças/destinação virtual, preservando origem.

**Empresas:** due diligence expõe contratos, estoque, folha e endividamento. Comprador aceita explicitamente quais passivos assume. Fluxo de caixa é resultado das atividades, não uma taxa fixa garantida. Equipe, demanda e capital de giro limitam produção e expansão.

**Holding:** separar caixa livre, reservas e caixa comprometido por unidade. Balanço consolidado elimina operações internas. Garantias e limites consideram exposição total; posição de uma empresa não pode ser usada para esconder insolvência de outra.

## Arquitetura prevista

Tipos iniciais em src/game/career/expansions.ts definem vehicle/property/boat/business; somente veículo permanece ativo. O futuro registro multiativo precisará de dono, aquisição, custo, despesas, condição, gravames e histórico auditável. Carteira, contratos, fila, liquidação e log financeiro devem ser compartilhados; cada domínio fornece avaliação, inspeção, custos recorrentes, critérios de circulação/operação e política de sinistro.

Não basta mudar o nome do carro para casa ou barco. Cada ativo requer tabela, regras, UI, autorização, testes, jobs e parâmetros econômicos próprios. Adaptadores só ficam ativos por feature flag após completar estes critérios. A seção Expansões informa a situação planejada, sem botão financeiro ou renda simulada para categorias fechadas.

## Retenção sem crescimento artificial

- Próximo objetivo claro, sem exigir compras reais para continuar.
- Desafios diários/semanais com atividades úteis; não premiar refresh, abertura repetida de chat ou operação duplicada.
- Conquistas permanentes, recordes pessoais e coleção; não exigir que todo carro continue ocupando vaga.
- Recompensas financeiras futuras devem ter custo/fonte e limite; presença atual gera somente estilo/XP.
- Reputação deve refletir transparência, condição entregue e cumprimento de garantias, com contestação e resolução de reclamações.
- Especializações diferentes podem ser rentáveis ou deficitárias. Simular conservador, agressivo, endividado, recuperador, imobiliário, náutico e gestor empresarial antes de abrir novos mercados.
- Medir retorno líquido por capital, inadimplência, concentração, giro e abandono; priorizar qualidade do jogo, não duração compulsória da sessão.

## Limites atuais

Demo ainda depende do disco e cookie locais; não inclui identidade pública ou proteção completa contra múltiplas contas. Fotos, Supabase hospedado e multiplayer distribuído seguem pendentes. Não há pagamentos ou rendimento imobiliário/náutico/empresarial. A evidência da referência é o vídeo recebido, não acesso ao código, banco ou regras privadas dos concorrentes.
