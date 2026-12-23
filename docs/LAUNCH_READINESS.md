# Prontidão — 0.7

O adaptador de progresso autenticado foi implementado e testado localmente. A publicação pública continua condicionada à homologação hospedada e à operação do ambiente final. Pagamentos estão desativados.

| Item | Estado e critério restante |
| --- | --- |
| Conta e progresso | API verifica Auth no servidor, snapshot por usuário, CAS/replay/ledger e troca de conta implementados. Confirmar instalação e duas contas/dispositivos no Supabase real. |
| Sala compartilhada | Commit PostgreSQL conjunto com carteiras e liquidação única; testes PGlite. Homologar concorrência no host real. |
| Banco remoto | Projeto consultado não tinha profiles; instalação inicial transacional preparada. HEAD204 anterior foi insuficiente. Verificar account_health_v2 e teste hospedado após aplicação pelo proprietário. |
| Vercel/domínio | Adaptador evita SQLite em disco e exige login. Falta criar deployment autorizado, definir NEXT_PUBLIC_SITE_URL e redirects do Supabase antes do build. |
| Tarefas offline | Rota protegida de cron e worker contínuo implementados. Falta configurar agendador real e verificar execução sem navegador. |
| Backup/recuperação | Falta política de backup, retenção e restauração ensaiada em projeto separado. |
| Abuso/monitoramento | Rate limit compartilhado por conta implementado. Falta gateway/IP, alertas e carga esperada. |
| Fotos corretas | 0/100 fotos revisadas no manifesto. Rede liberada; obtenção/licença/arte/revisão ainda pendentes. |
| Jurídico/suporte | Definir responsável, contato, retenção/LGPD e revisar documentos para publicação. |
| Pagamentos | Fase posterior, sem cobrança. Não impede validação gratuita controlada. |
| Novos mercados | Imóveis, barcos, empresas e holding planejados; não anunciá-los como operações disponíveis. |

Guia operacional: docs/ACCOUNT_DEPLOYMENT.md. Preflight somente leitura: `npm run audit:launch -- --network`; código2 significa pendências, não autorização para instalar/publicar/cobrar. GET /api/health não cria sessão nem retorna dados privados. No modo autenticado, verifica o RPC do Supabase; um HTTP200 ainda não comprova o ciclo comercial inteiro.
