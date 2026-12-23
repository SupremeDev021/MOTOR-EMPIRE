# Publicação Vercel — 23/12/2026

Site: https://motor-empire-sigma.vercel.app

- Projeto motor-empire, equipe SUPREME (supreme-80ca), plano Hobby existente; nenhum upgrade ou pagamento ativado.
- Deployment dpl_6ooNrQjyDd847SeMaTKJtFoVyBrr, target production, estado READY, origem do código99aa834.
- Node24.x e Next.js; build realizado pela Vercel. Progresso exclusivamente Supabase, login obrigatório, cenários desativados. Não depende do processo/SQLite da preview Cloud.
- Variáveis públicas de site/projeto/chave pública configuradas antes do build. SUPABASE_SECRET_KEY e CRON_SECRET configurados como sensíveis, exclusivos do servidor. VERCEL_TOKEN não foi incluído no aplicativo.
-155 arquivos de código (aprox.1,33MB) conferidos antes do upload, sem .data, .env, node_modules ou segredos. Treze scripts públicos de /, /conta e /jogar verificados depois do deploy: nenhuma chave privada encontrada.

## Validação na publicação real

GET /, /conta e /jogar responderam200. /api/health respondeu ok, version0.7.0, storage=supabase, database=reachable. /api/game sem sessão e /api/internal/tick sem segredo responderam401.

HTTPS público com contas temporárias: identidade em duas sessões/dispositivos, isolamento entre contas, configuração de loja, empréstimo/quitação, compra, diagnóstico concluído pelo tick autenticado da Vercel, anúncio/venda, caução/devolução da sala e conservação de saldo/ledger aprovados. Contas temporárias removidas com marcador conferido; journal vazio. Nenhum e-mail foi enviado. A página inicial também foi observada no Chromium compartilhado.

A automação headless do navegador encontrou incompatibilidade com a CA do proxy Cloud; não foi desabilitada verificação TLS. A verificação autenticada pública usou HTTPS validado pelo cliente Node e SDK oficial. A interface desktop/mobile autenticada já havia sido aprovada contra o mesmo Supabase no servidor de homologação, conforme docs/SUPABASE_VALIDATION.md.

## Configurações operacionais pendentes

1. Authentication → URL Configuration no Supabase: Site URL=https://motor-empire-sigma.vercel.app; Redirect URLs incluir https://motor-empire-sigma.vercel.app/conta. Na rodada de teste, o link administrativo de recuperação ainda não aceitou esse redirect; o proprietário recebeu as instruções. Confirmação de e-mail permanece habilitada. Entrega SMTP/recuperação por e-mail precisa ser verificada com endereço controlado pelo operador.
2. Agendador: endpoint autenticado foi testado manualmente. O plano Hobby não foi tratado como cron por minuto. Arquivo privado preenchido .data/deployment/enable-supabase-cron.sql foi preparado para o SQL Editor (Vault + pg_cron + pg_net). Template sem segredo em supabase/runtime-cron.template.sql. Só considerar automático após execução e teste com navegador fechado, sem chamar o tick manualmente.
3. GitHub: a API da Vercel informou que falta Login Connection com a conta GitHub para vincular SupremeDev021/MOTOR-EMPIRE. Esta publicação foi feita pelo CLI a partir do checkout validado. Pushes posteriores não são automaticamente publicados até conectar o repositório no painel da Vercel.
4. Backups/restauração, alertas, SMTP, gateway/IP e carga pública seguem a revisão operacional em docs/LAUNCH_READINESS.md. Pagamentos e futuros mercados permanecem fases separadas.

Para atualizar este deployment sem Git conectado: usar o projeto existente, preservar variáveis de produção e publicar o código validado com a CLI autenticada. Não criar um projeto novo nem alterar o domínio canônico a cada versão. /api/health permite verificar a versão e o acesso ao armazenamento depois da atualização.
