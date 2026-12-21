# Roadmap V2

O briefing completo está em `docs/GAMEPLAY_V2_BRIEF.md`. Entregas não são consideradas concluídas apenas por possuírem tabelas ou telas.

| Fase                           | Estado                                              | Próximos critérios                                                        |
| ------------------------------ | --------------------------------------------------- | ------------------------------------------------------------------------- |
| 1 — Mercado e segurança        | Núcleo demo operacional                             | P2P, consignação, alertas, eventos e economia compartilhada               |
| 2 — ME Bank                    | Crédito/contratos/dívidas operacionais na demo      | Produtos adicionais, seguros, integração PostgreSQL                       |
| 3 — Leilões                    | NPC e sala local com sessões reais operacionais     | Realtime distribuído, modalidades/lotes, cron hospedado e prazos de pátio |
| 4 — Oficina e histórico        | Diagnóstico/reparos/danos operacionais              | Fornecedores, fila/oficina própria, equipamentos e laudos com precisão    |
| 5 — Loja e funcionários        | Configurações, imóveis e quatro cargos operacionais | Filiais, fachada, comissões, delegação e produtividade avançada           |
| 6 — Integração e balanceamento | Carteira única e simulador de seis perfis           | Admin econômico completo, telemetria longitudinal e pós-venda             |
| 7 — Homologação/publicação     | Preview Cloud e testes locais                       | Supabase hospedado, contas reais, restauração, carga e publicação externa |

Bloqueio independente: aplicar acesso ao Supabase/Commons salvo no rascunho Cloud. Após isso, homologar SQL/Auth antes de conectar dinheiro de contas reais. Nunca promover capital de cenários demo.

Monetização permanece em preparação: pagamentos e webhooks somente em testes após integração própria. Benefícios cosméticos; sem dinheiro negociável, aprovação de crédito ou prioridade de lance vendidos.
