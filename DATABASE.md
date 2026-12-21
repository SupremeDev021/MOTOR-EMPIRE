# Banco de dados

Migrations versionadas em `supabase/migrations`, em ordem de nome. Seed em `supabase/seed.sql`, repetível com `ON CONFLICT DO NOTHING`. Use apenas projeto de homologação novo para a primeira aplicação.

Base: profiles, wallets, wallet_ledger, player_progress, garages, vehicle_models, vehicles, vehicle_history, marketplace_listings, marketplace_favorites, admin_roles, audit_logs, game_settings, vip_plans, subscriptions e payment_events.

RLS habilitada em todas. Carteiras e extratos só podem ser lidos pelo dono. Clientes não têm UPDATE de saldo, XP, propriedade ou papéis. Catálogo/planos são públicos. Conta nasce por trigger `auth.users`, exige termos e gera o grant no mesmo commit; UUID único impede duplicação. `user_metadata` não concede papel administrativo.

`purchase_npc_listing` exige `auth.uid()` e chave de operação. Bloqueia carteira, anúncio, veículo e garagem; valida anúncio NPC, ausência de proprietário, saldo e vagas; debita preço + R$ 250, transfere veículo, registra ledger/histórico e XP em transação. Repetição é rejeitada sem efeitos adicionais. Não implementa liquidação P2P.

Migrations 001 e 002 foram executadas em PostgreSQL via PGlite com emulação mínima de `auth.users`/`auth.uid`. Isso valida sintaxe, RLS, grants e fluxo SQL em uma conexão; não equivale a homologação de Auth, Realtime ou concorrência em Supabase real.

Administrador inicial: conta confirmada e UUID obtido pelo operador no Supabase; pelo SQL Editor privilegiado, `insert into public.admin_roles(player_id,role) values ('UUID_CONFIRMADO','admin');`. Nunca há senha fixa ou promoção por metadados do navegador. A RPC de configuração registra auditoria e afeta capital de novas contas, não saldos existentes. A taxa da compra RPC permanece constante em R$ 250 nesta versão.

Tabelas de leilão persistente, negociações, reparos, missões recorrentes, reservas distribuídas e pagamentos completos serão adicionadas em novas migrations; não reutilizar a demonstração como banco de produção.
