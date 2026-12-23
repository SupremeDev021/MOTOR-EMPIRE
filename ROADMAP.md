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

Interface 0.3 concluída na demo: classificados lista/grade, temas, caixa de mensagens com estado persistido, negociação guiada e serviços estéticos integrados. A sinalização de mercado online continua futura; a sala de leilões permanece o único lote compartilhado entre sessões. Ver docs/INTERFACE_FUSION.md.

## Caminho de expansão do império

0.4 implementa carreira, objetivos pessoais recorrentes, coleção e emblemas. Próximas entregas: fundação autenticada e automotivo avançado (clientes, trocas, consignação e pós-venda); fase 2 imóveis/casas; fase 3 barcos; fase 4 empresas; fase 5 holding. Eventos públicos dependem de contas reais e antiabuso. Critérios de entrega e regras completas em docs/EMPIRE_EXPANSION_PLAN.md. Categorias futuras permanecem fechadas na UI.

## Trajetória interligada

Base 0.5: decisões de vida e negócios, reputação/estresse/diário e relações setoriais integradas à economia automotiva. Próximos módulos devem usar esse mesmo personagem, carteira, score, passivos, histórico e relações: carros → imóveis → barcos → empresas → holding. A implementação de cada mercado segue a homologação de persistência e balanceamento; não há desbloqueio comercial automático nesta versão.

## Atualização 0.7 — progresso por conta

Adaptador PostgreSQL, identidade Auth, CAS/ledger, replay, sala multi-conta e rota de cron foram implementados. Homologação remota e operação ainda pendem da instalação no projeto e configuração do host/agendador. Publicação requer domínio, redirects/SMTP, backups/restauração, monitoramento e dados legais. P2P, pagamentos e novos mercados continuam fases próprias.
