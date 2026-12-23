# Publicação e ambiente

O procedimento atual está em [Contas e publicação](docs/ACCOUNT_DEPLOYMENT.md), incluindo instalação inicial, migrations, variáveis, Vercel, redirects de Auth, cron, backup e validação. Vercel exige conta; não usa SQLite em disco para progresso. Node24+ é obrigatório. Importar main pela conta autorizada do proprietário; a publicação atual está em https://motor-empire-sigma.vercel.app. Evidência, identificador e pendências em docs/VERCEL_DEPLOYMENT.md.

## Cloud para validação pessoal

Checkout /workspace/MOTOR-EMPIRE. Com build pronto: `NODE_USE_ENV_PROXY=1 npm run start -- --port 3000`, bind0.0.0.0 pelo script existente. O portal HTTP3000 precisa estar configurado e o serviço respondendo; obter URL real no status do ambiente. A preview é pessoal e temporária, não é publicação para jogadores externos. Sem /run/codex/preview.py, pode precisar de início manual após suspensão.

Preservar .data e MOTOR_DB_PATH das partidas locais; não apagar para testar. E2E usa3001 e arquivo separado. MOTOR_DEMO_SCENARIOS somente em homologação local isolada. Nunca promover esse capital para a economia autenticada. MOTOR_REQUIRE_AUTH=1 elimina a opção local; é automático com VERCEL=1. MOTOR_ACCOUNT_WORKER=1 apenas para host Node contínuo, com credenciais aplicadas e schema instalado.

Rede Cloud: domínio do projeto Supabase e Commons estão permitidos no ambiente atual. Usar o cliente real com o proxy do ambiente, sem contorná-lo. Chave de servidor somente em variável não pública; variáveis NEXT_PUBLIC precisam existir antes do build. Não imprimir valores em logs/relatórios. Confirmação operacional da instalação é uma consulta real/RPC; HEAD204 não comprova tabela existente.
