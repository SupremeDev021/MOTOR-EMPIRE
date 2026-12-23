# Ambientes e publicação

## Ambiente Cloud atual

Checkout em `/workspace/MOTOR-EMPIRE`. Node 24, `npm ci`, `npm run build`, `npm run start -- --port 3000`. As dependências ficam no snapshot, mas processos precisam ser reiniciados. Não usar localhost como produção nem compartilhar uma URL de loopback como preview.

O portal HTTP 3000 já foi habilitado nesta instância. Para outras instâncias, o operador pode adicionar **Edit Environment → HTTP Previews → 3000 → Apply to this chat**. Reconsultar o status, verificar o serviço e usar somente a URL retornada pela plataforma. Nenhum endereço público foi inventado.

## Vercel de homologação

1. Importar `SupremeDev021/MOTOR-EMPIRE` pelo GitHub na conta Vercel autorizada. Framework Next.js, diretório raiz do repositório, Node 24, instalação `npm ci`, build `npm run build`.
2. Configurar branch de produção `main`; usar PRs/branches para deployments Preview. O GitHub Actions valida build e testes, mas não publica nem manipula credenciais.
3. Definir `NEXT_PUBLIC_SITE_URL` como a origem HTTPS real do ambiente. Usar `.env.example` como catálogo, sem copiar segredos para o Git.
4. O protótipo demo pode ser homologado sem Supabase. **SQLite local em serverless não garante continuidade entre requisições/instâncias e o timer não é scheduler hospedado**. A V2 atual requer Node contínuo com volume persistente; para Vercel, concluir adaptador PostgreSQL e worker/cron antes de habilitar jogo público.
5. Verificar `/`, `/jogar`, compra/venda, leilões, mobile e `/api/game` pelo domínio efetivo. Só então registrar uma URL como publicada.

## Supabase de homologação

Criar projeto dedicado; executar migrations em ordem e seed no SQL Editor ou Supabase CLI autenticada. Definir URL e chave pública em `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`, refazer build por serem variáveis públicas. Habilitar confirmação de e-mail, configurar Site URL e redirect permitido `/conta`, política de senha e limites de e-mail. Google OAuth é uma integração futura.

Testar contas distintas, confirmação, recuperação, UUIDs/papéis e RPCs com RLS. Atribuir admin inicial apenas pelo canal SQL privilegiado conforme DATABASE.md. Os formulários de conta/admin existem, mas não foram validados com projeto hospedado nesta sessão. A compra/venda da demo permanece independente mesmo após configurar as variáveis.

## Produção

Manter projetos Supabase separados para homologação e produção; não promover dados demo. Antes de produção comercial: ciclo persistente completo, leilões/locks, rate limit compartilhado, backup/restauração, monitoramento, políticas jurídicas e pagamentos testados. Pagamentos reais não estão autorizados por este protótipo.

Não houve acesso operacional a Vercel ou Stripe; a conexão ao Supabase hospedado foi tentada e bloqueada com 403 pelo proxy Cloud; nenhum deploy, migration remota ou cobrança foi realizado.

Origem atrás do proxy: configure `CODEX_PREVIEW_HOST` com o hostname exato retornado pelo portal (sem esquema/caminho). A API aceita essa origem HTTPS e NEXT_PUBLIC_SITE_URL, além da origem direta do servidor. Não use wildcard nem desative a verificação CSRF. Reinicie o processo após alterar variáveis de origem.

## Operação V2 no Cloud

Node 24+; preservar .data/ no volume e definir MOTOR_DB_PATH quando necessário. MOTOR_DEMO_SCENARIOS=1 habilita cenários de homologação, nunca usar na economia autenticada. Worker inicia no startup via instrumentation e roda enquanto Node estiver ativo. Reinício com mesmo banco recupera tarefas; suspensão da máquina interrompe o processamento até retorno. Sem /run/codex/preview.py, reiniciar manualmente após wake conforme instrução salva.

E2E usa porta 3001/banco separado. Para backup experimental, parar o servidor e copiar banco e arquivos WAL/SHM juntos; validar restauração antes de considerar durável. Nenhuma política automática de backup foi implantada. Não publicar SQLite local como multiplayer distribuído.

Domínio do Supabase e Commons estão salvos no rascunho Cloud; salvar o rascunho não aplica as regras ao ambiente atual. Revisar/salvar e aplicar em Edit Environment; publicar configuração para reutilização futura. Credenciais públicas presentes não autorizam migrations privilegiadas.

## Pré-publicação 0.6

Relatório operacional em docs/LAUNCH_READINESS.md; executar `npm run audit:launch -- --network` antes de escolher a implantação final. Código2 é bloqueio esperado no estado atual, não uma falha de build. `GET /api/health` verifica acesso local ao banco sem criar sessão ou retornar dados privados; pode ser usado na supervisão do serviço. Não comprova autenticação ou recuperação de conta.

A prévia atual está na3000 com cenários desativados e build de produção. Sem launcher disponível em /run/codex/preview.py, pode precisar de início manual após suspensão. Isso não substitui hospedagem permanente. Variáveis NEXT_PUBLIC devem ser configuradas antes do build; não basta mudá-las no processo depois que o bundle foi gerado. Nenhum pagamento ou deploy público foi habilitado nesta etapa.
