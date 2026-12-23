# Contas e publicação

A economia da conta é um snapshot privado no PostgreSQL (v2_private_state). Todos os módulos do motor, incluindo carreira, vida, veículos, empréstimos, oficina e reservas, fazem parte do mesmo progresso. Cada commit compara a revisão anterior e conserva saldo com lançamentos; a identidade vem de auth.getUser no servidor. Não é aceita por parâmetro do jogador. O navegador recebe somente a projeção pública, sem pisos de negociação, defeitos desconhecidos ou riscos privados.

Wallets/ledger, empresa, XP e capacidade são atualizados na mesma transação. As outras tabelas normalizadas da fundação V2 não são uma segunda fonte de estado. Não criar scripts que alterem essas tabelas ou as carteiras em paralelo ao snapshot. A antiga RPC de compra direta do navegador é revogada pela migration004 para impedir divergência.

## Banco

- Projeto vazio: executar `supabase/install-account-runtime.sql` no SQL Editor. Reúne migrations001–004 e seed em uma transação; recusa instalação sobre uma base já existente e não contém DROP/reset.
- Projeto que já tem migrations001–003: aplicar somente `supabase/migrations/202612210004_account_runtime.sql`.
- Contas Auth anteriores à instalação podem concluir cadastro em /conta. Aceite de termos, usuário válido e empresa são necessários. O capital inicial só é concedido se o perfil ainda não existe. Uma carteira legada com operações, sem snapshot, é bloqueada para migração assistida; nunca é zerada nem recebe nova verba.
- Partidas locais e cenários permanecem separados. Não há importação de dinheiro/ativos de cenários para contas.
- Confirmar instalação pelo RPC account_health_v2 usando a chave de servidor. Um HEAD204 de tabela não comprova existência; verificar consulta REST real e o RPC.

## Vercel

1. Importar este repositório, branch main, Next.js, Node24, build `npm run build`, instalação `npm ci`.
2. Definir ANTES do build: NEXT_PUBLIC_SITE_URL=https://nome-real.vercel.app (ou seu domínio), NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY (aceita publishable key). NEXT_PUBLIC_SITE_URL deve corresponder à origem usada pelo jogador.
3. Servidor exclusivamente: SUPABASE_SECRET_KEY (sb_secret_...) ou SUPABASE_SERVICE_ROLE_KEY legado. Nunca prefixar essas chaves com NEXT_PUBLIC_. Configurar MOTOR_REQUIRE_AUTH=1, MOTOR_DEMO_SCENARIOS=0, CRON_SECRET aleatório para o agendador. Não criar SQLite/volume na Vercel: o modo Vercel exige conta e usa somente PostgreSQL; a ponte do motor de leilões é em memória.
4. No Supabase Authentication → URL Configuration: Site URL igual à origem canônica; permitir `https://nome-real.vercel.app/conta` para confirmação e recuperação. Adicionar o domínio próprio explicitamente quando for usá-lo. Não liberar todos os domínios por wildcard.
5. Habilitar confirmação de e-mail, configurar SMTP e limites adequados. Testar registro, confirmação, recuperação de senha e saída com e-mails controlados pelo operador. Não ativar pagamentos nesta etapa.
6. Fazer novo deployment após alterar variáveis públicas. Validar /api/health (storage=supabase), /conta e /jogar no domínio efetivo. A preview Cloud é temporária; não é a URL Vercel publicada.

## Tarefas offline

A API processa pendências ao carregar/agir e usa as mesmas regras do worker. Em Node contínuo, MOTOR_ACCOUNT_WORKER=1 ativa o processamento sequencial a cada segundo. Em serverless, timers não são um agendador: configurar cron externo confiável para GET/POST `/api/internal/tick` ao menos a cada minuto, com header `Authorization: Bearer <CRON_SECRET>`. Proteger a credencial no agendador. A rota retorna401 sem segredo válido,503 se houver falha e preserva tarefas para retry. Não colocar a chave Supabase no agendador.

É possível usar Supabase Cron/pg_net ou Vercel Cron com frequência permitida pelo plano contratado. Confirmar custo/limites na conta do provedor; este projeto não habilita plano pago automaticamente nem inclui cron por minuto que pressuponha contratação. Cron por minuto pode atrasar conclusão offline em até o intervalo; a sala aberta faz atualização frequente via requests dos membros. Monitorar status/latência e verificar execução com o navegador fechado.

Workers usam leases de30s, revisão e operações idempotentes; falha de uma conta não apaga tarefas. A sala compartilha uma transação PostgreSQL entre todos os envolvidos, com wallets bloqueadas em ordem e CAS do leilão. Caucões, reservas e entrega do lote não são confirmadas separadamente. A lista de membros usa presença recente, não simula pessoas conectadas.

## Operação e validação final

Executar typecheck, lint, Vitest, build e Playwright. Homologação hospedada precisa verificar duas contas, novo dispositivo, revisão concorrente, replay, compra/diagnóstico/venda, crédito e liquidação do leilão. Testes PGlite não substituem essas verificações no projeto remoto.

Antes de abrir ao público: definir domínio, configurar agendador e alertas, limite de abuso por IP no gateway, revisar termos/privacidade/contato do responsável e ensaiar backup/restauração do PostgreSQL em projeto separado. Verificar os recursos de backup/PITR do plano Supabase; download do snapshot pelo jogador não é backup de operação. Catálogo fotográfico e futuras expansões têm pendências próprias; não anunciá-las como concluídas. Cobranças dependem de integração e homologação posterior.

## Evidência de homologação remota

Instalação aplicada e teste hospedado de contas aprovado. Runtime HTTP/Chromium também aprovado, incluindo oficina sem navegador aberto, banco, compra/venda e caução/devolução. Repetir somente em homologação controlada: `NODE_USE_ENV_PROXY=1 MOTOR_HOSTED_HTTP_TEST=1 node scripts/validate-account-runtime.mjs`. O script inicia sua própria3001 e utiliza contas temporárias marcadas, com journal/limpeza. A porta deve estar livre. Não usar esse resultado como prova de agendador Vercel ou de SMTP. Node da implantação fixado em24.x, a versão testada.

## Publicação atual

https://motor-empire-sigma.vercel.app está publicado na Vercel com PostgreSQL, login obrigatório e Node24.x. GET de health e ciclo financeiro pela API pública foram aprovados. Estado e configurações finais em docs/VERCEL_DEPLOYMENT.md; não confundir o tick manual testado com um agendador já ativo.

## Configurações confirmadas após publicação

O proprietário aplicou Vault/pg_cron/pg_net e o teste sem navegador/request/tick manual concluiu diagnóstico em67s. Não é mais somente um tick manual. Site URL e redirect /conta também foram corrigidos/salvos e aprovados por geração de links e confirmação Auth pelo SDK. A entrega SMTP a uma caixa real continua exigindo ensaio próprio. Cadastro0.7.1 normaliza apenas a entrada de novos identificadores e mostra os erros por campo; não modificar UUIDs nem nomes de usuário já armazenados ao atualizar.
