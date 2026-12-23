# Publicação Vercel — 23/12/2026

Site: https://motor-empire-sigma.vercel.app

- Projeto motor-empire, equipe SUPREME (supreme-80ca), plano Hobby existente; nenhum upgrade ou pagamento ativado.
- Deployment dpl_6NKAZyaGGGhNo7rYcnus9nNvRP9V, target production, estado READY, versão 0.7.1, origem do código cb85857.
- Node24.x e Next.js; build realizado pela Vercel. Progresso exclusivamente Supabase, login obrigatório, cenários desativados. Não depende do processo/SQLite da preview Cloud.
- Variáveis públicas de site/projeto/chave pública configuradas antes do build. SUPABASE_SECRET_KEY e CRON_SECRET configurados como sensíveis, exclusivos do servidor. VERCEL_TOKEN não foi incluído no aplicativo.
-155 arquivos de código (aprox.1,33MB) conferidos antes do upload, sem .data, .env, node_modules ou segredos. Treze scripts públicos de /, /conta e /jogar verificados depois do deploy: nenhuma chave privada encontrada.

## Validação na publicação real

GET /, /conta e /jogar responderam200. /api/health respondeu ok, version 0.7.1, storage=supabase, database=reachable. /api/game sem sessão e /api/internal/tick sem segredo responderam401.

HTTPS público com contas temporárias: identidade em duas sessões/dispositivos, isolamento entre contas, configuração de loja, empréstimo/quitação, compra, diagnóstico concluído pelo tick autenticado da Vercel, anúncio/venda, caução/devolução da sala e conservação de saldo/ledger aprovados. Contas temporárias removidas com marcador conferido; journal vazio. Nenhum e-mail foi enviado. A página inicial também foi observada no Chromium compartilhado.

A automação headless do navegador encontrou incompatibilidade com a CA do proxy Cloud; não foi desabilitada verificação TLS. A verificação autenticada pública usou HTTPS validado pelo cliente Node e SDK oficial. A interface desktop/mobile autenticada já havia sido aprovada contra o mesmo Supabase no servidor de homologação, conforme docs/SUPABASE_VALIDATION.md.

## Operação atual

1. Authentication → URL Configuration: Site URL=https://motor-empire-sigma.vercel.app; Redirect URLs=https://motor-empire-sigma.vercel.app/conta. Configuração salva pelo proprietário e aprovada por geração de links de cadastro/recuperação. Criação, confirmação pelo SDK e login foram verificados em conta própria, sem envio de e-mail. Entrega SMTP a caixa real permanece fora do ensaio.
2. Agendador externo aplicado pelo proprietário (Vault/pg_cron/pg_net → Vercel). Diagnóstico na publicação 0.7.1 concluiu em 58s sem navegador, request do jogador ou tick manual; antes, teste na0.7.0 concluiu em 67s. Endpoint protegido e segredo exclusivo do agendador preservados; template sem segredo em supabase/runtime-cron.template.sql.
3. GitHub: a API da Vercel informou que falta Login Connection com a conta GitHub para vincular SupremeDev021/MOTOR-EMPIRE. Esta publicação foi feita pelo CLI a partir do checkout validado. Pushes posteriores não são automaticamente publicados até conectar o repositório no painel da Vercel.
4. Backups/restauração, alertas, SMTP, gateway/IP e carga pública seguem a revisão operacional em docs/LAUNCH_READINESS.md. Pagamentos e futuros mercados permanecem fases separadas.

Para atualizar este deployment sem Git conectado: usar o projeto existente, preservar variáveis de produção e publicar o código validado com a CLI autenticada. Não criar um projeto novo nem alterar o domínio canônico a cada versão. /api/health permite verificar a versão e o acesso ao armazenamento depois da atualização.

## Correção do cadastro 0.7.1

Nome de usuário com maiúsculas, espaços ou acentos é ajustado antes do envio ao Auth. Dados inválidos mostram mensagem e foco no campo correto; etapa de confirmação explícita evita parecer que o formulário voltou ao início. FAQ, termos e privacidade descrevem o progresso no Supabase, separado da sessão/preferências locais. Empresas Unicode são inicializadas sem cortar caracteres. Não houve alteração de UUIDs, reset ou promoção de capital de cenários.

151 testes Vitest e 52 verificações distintas de navegador (42 gameplay+10 conta) aprovados. Tipos/lint/build aprovados. No deployment real, Auth gerou links corretos, conta confirmada entrou e recebeu exatamente um capital inicial, sem cookie de partida. Nome de empresa com 40 caracteres Unicode preservado no snapshot. Todas as contas temporárias foram removidas com marcador conferido.
