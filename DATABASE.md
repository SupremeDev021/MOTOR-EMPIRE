# Banco de dados

Migrations versionadas em `supabase/migrations`, em ordem de nome. Seed em `supabase/seed.sql`, repetível com `ON CONFLICT DO NOTHING`. Use apenas projeto de homologação novo para a primeira aplicação.

Base: profiles, wallets, wallet_ledger, player_progress, garages, vehicle_models, vehicles, vehicle_history, marketplace_listings, marketplace_favorites, admin_roles, audit_logs, game_settings, vip_plans, subscriptions e payment_events.

RLS habilitada em todas. Carteiras e extratos só podem ser lidos pelo dono. Clientes não têm UPDATE de saldo, XP, propriedade ou papéis. Catálogo/planos são públicos. Conta nasce por trigger `auth.users`, exige termos e gera o grant no mesmo commit; UUID único impede duplicação. `user_metadata` não concede papel administrativo.

`purchase_npc_listing` exige `auth.uid()` e chave de operação. Bloqueia carteira, anúncio, veículo e garagem; valida anúncio NPC, ausência de proprietário, saldo e vagas; debita preço + R$ 250, transfere veículo, registra ledger/histórico e XP em transação. Repetição é rejeitada sem efeitos adicionais. Não implementa liquidação P2P.

Migrations 001 e 002 foram executadas em PostgreSQL via PGlite com emulação mínima de `auth.users`/`auth.uid`. Isso valida sintaxe, RLS, grants e fluxo SQL em uma conexão; não equivale a homologação de Auth, Realtime ou concorrência em Supabase real.

Administrador inicial: conta confirmada e UUID obtido pelo operador no Supabase; pelo SQL Editor privilegiado, `insert into public.admin_roles(player_id,role) values ('UUID_CONFIRMADO','admin');`. Nunca há senha fixa ou promoção por metadados do navegador. A RPC de configuração registra auditoria e afeta capital de novas contas, não saldos existentes. A taxa da compra RPC permanece constante em R$ 250 nesta versão.

## Expansão V2

Migration 003 adiciona versões econômicas, configurações/funcionários, empréstimos/parcelas, casas/eventos/lotes/lances/reservas, gravames com índice único ativo, componentes privados e descobertas, oficina, contas e tarefas agendadas, snapshots e operações idempotentes. RLS habilitada, sem escrita financeira de navegador. Estado bruto e fila não têm leitura por cliente.

commit_v2_state é exclusivo de service_role e faz compare-and-set de revisão, lock da carteira, conservação de centavos/ledger e replay. Não é endpoint público. Testado como serviço e como usuário negado em PGlite. O adaptador Node autenticado e projeções das tabelas ainda não estão conectados; a migration não substitui implementação. Não foi aplicada no Supabase hospedado.

## Persistência real da demo

SQLite em .data/motor-demo-v2.sqlite guarda snapshots privados em demo_sessions e sala em demo_rooms. WAL, busy_timeout e BEGIN IMMEDIATE serializam transações. Chaves/revisão/expiração salvas junto com estado. next_due indexado permite worker recuperar jobs. Prazo de sessão: 30 dias de inatividade. Testes usam memória ou arquivos temporários próprios. Nunca colocar arquivo em public/ ou versioná-lo.

É persistência funcional para um serviço Node em volume local; não oferece contas autenticadas duráveis, replicação, alta disponibilidade ou prova de restauração. Para migração PostgreSQL, gerar nova economia sem levar capital demo.

## Snapshot 0.5

Game.life, copyVersion e Car.registry são extensões compatíveis do JSON SQLite atual, com inicialização/migração no motor. Mantidos nomes internos de banco/cookie/tabelas para preservar partidas. Placas são únicas entre identidades ativas da partida; mesma identidade de lote/veículo conserva a placa após retirada. Passivos desconhecidos não saem na projeção pública; roll de evento de vida também é privado. As migrations PostgreSQL anteriores não implementam tabelas/adapter destes módulos; incluir no futuro adaptador autenticado e homologar RLS/transações antes de migração comercial.

## Runtime de contas 0.7

Migration004 acrescenta v2_runtime (rate limit/lease/próxima execução), v2_shared_room e RPCs service-only. commit_account_v2 envolve commit_v2_state e projeções de empresa/XP/capacidade; commit_account_room_v2 bloqueia carteiras em ordem e confirma sala/contas juntas. O snapshot é a fonte de todos os módulos do motor; tabelas normalizadas legadas não devem ser alteradas como se fossem uma segunda fonte. A compra RPC antiga do navegador é revogada. Instalação vazia: supabase/install-account-runtime.sql, sem DROP e com recusa explícita sobre base existente. Base001–003: somente004. Não reaplicar a instalação completa para atualizar.
