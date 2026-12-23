# Prontidão — 0.7

O adaptador de progresso autenticado foi implementado e testado localmente. A homologação Supabase hospedada também foi aprovada. O deployment Vercel está READY em https://motor-empire-sigma.vercel.app. A operação ainda tem as pendências abaixo, sem cobrança ativa. Pagamentos estão desativados.

| Item | Estado e critério restante |
| --- | --- |
| Conta e progresso | API verifica Auth no servidor, snapshot por usuário, CAS/replay/ledger e troca de conta implementados. Auth, duas contas/dispositivos, CAS/replay, ledger e RLS aprovados no Supabase real. |
| Sala compartilhada | Commit PostgreSQL conjunto com carteiras e liquidação única; testes PGlite. Caução/devolução aprovadas via API no Supabase real; disputa/liquidação completa entre servidores ainda não teve ensaio de carga. |
| Banco remoto | Instalação aplicada pelo proprietário. RPC e testes hospedados aprovados; contas temporárias removidas. O HEAD204 inicial era insuficiente e foi substituído por consultas reais. |
| Vercel/domínio | Adaptador evita SQLite em disco e exige login. Deployment produzido e NEXT_PUBLIC_SITE_URL configurado antes do build. Health e ciclo financeiro públicos aprovados. Redirects Auth aprovados após salvamento pelo proprietário; entrega SMTP a caixa real ainda não foi ensaiada. Detalhes em docs/VERCEL_DEPLOYMENT.md. |
| Tarefas offline | Rota protegida de cron e worker contínuo implementados. Agendador Supabase → Vercel aplicado pelo proprietário e aprovado: diagnóstico terminou em 67s na0.7.0 e58s na0.7.1, sem navegador, request do jogador ou tick manual. |
| Backup/recuperação | Falta política de backup, retenção e restauração ensaiada em projeto separado. |
| Abuso/monitoramento | Rate limit compartilhado por conta implementado. Falta gateway/IP, alertas e carga esperada. |
| Fotos corretas | 0/100 fotos revisadas no manifesto. Rede liberada; obtenção/licença/arte/revisão ainda pendentes. |
| Jurídico/suporte | Definir responsável, contato, retenção/LGPD e revisar documentos para publicação. |
| Pagamentos | Fase posterior, sem cobrança. Não impede validação gratuita controlada. |
| Novos mercados | Imóveis, barcos, empresas e holding planejados; não anunciá-los como operações disponíveis. |

Guia operacional: docs/ACCOUNT_DEPLOYMENT.md. Preflight somente leitura: `npm run audit:launch -- --network`; código2 significa pendências, não autorização para instalar/publicar/cobrar. GET /api/health não cria sessão nem retorna dados privados. No modo autenticado, verifica o RPC do Supabase; um HTTP200 ainda não comprova o ciclo comercial inteiro.
