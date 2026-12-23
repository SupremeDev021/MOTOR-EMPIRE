-- MOTOR EMPIRE: instalação inicial; interrompe se já existir a base.
-- Uma transação. Não apaga dados.
begin;
do $$ begin if to_regclass('public.profiles') is not null then raise exception 'Base existente: aplicar somente migrations pendentes, sem reinstalar'; end if; end $$;

-- 202612210001_foundation.sql
-- Persistent economy foundation. Demo sessions do not use these tables.

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 username text not null unique check(username ~ '^[a-z0-9_]{3,24}$'),
 company_name text not null check(length(company_name) between 2 and 60),
 city text not null default 'Curitiba', avatar text not null default 'ME',
 accepted_terms_at timestamptz not null default now(), created_at timestamptz not null default now()
);
create table public.wallets (player_id uuid primary key references public.profiles(id), balance bigint not null default 3000000 check(balance>=0));
create table public.player_progress (player_id uuid primary key references public.profiles(id), xp bigint not null default 0 check(xp>=0));
create table public.garages (player_id uuid primary key references public.profiles(id), capacity integer not null default 2 check(capacity between 2 and 100));
create table public.wallet_ledger (id bigint generated always as identity primary key, player_id uuid not null references public.profiles(id), amount bigint not null, balance_after bigint not null check(balance_after>=0), reason text not null, operation_key uuid not null, created_at timestamptz not null default now(), unique(player_id,operation_key));
create index ledger_player_date on public.wallet_ledger(player_id,created_at desc);
create table public.vehicle_models(id text primary key, brand text not null, name text not null, category text not null, reference_cents bigint not null check(reference_cents>0), attributes jsonb not null default '{}');
create table public.vehicles(id uuid primary key default gen_random_uuid(), model_id text not null references public.vehicle_models(id), owner_id uuid references public.profiles(id), status text not null default 'market' check(status in('market','garage','listed','repair','auction','sold')), acquisition_cents bigint not null default 0 check(acquisition_cents>=0), expense_cents bigint not null default 0 check(expense_cents>=0), attributes jsonb not null default '{}');
create index vehicles_owner_status on public.vehicles(owner_id,status);
create table public.vehicle_history(id bigint generated always as identity primary key, vehicle_id uuid not null references public.vehicles(id), event text not null, actor_id uuid references public.profiles(id), created_at timestamptz not null default now());
create index history_vehicle_date on public.vehicle_history(vehicle_id,created_at);
create table public.marketplace_listings(id uuid primary key default gen_random_uuid(), vehicle_id uuid not null references public.vehicles(id), seller_id uuid references public.profiles(id), price_cents bigint not null check(price_cents>0), status text not null default 'active' check(status in('active','sold','cancelled')), created_at timestamptz not null default now());
create unique index single_active_listing on public.marketplace_listings(vehicle_id) where status='active';
create index listings_market_page on public.marketplace_listings(status,created_at desc,id);
create table public.marketplace_favorites(player_id uuid not null references public.profiles(id), listing_id uuid not null references public.marketplace_listings(id), primary key(player_id,listing_id));
create table public.admin_roles(player_id uuid primary key references public.profiles(id), role text not null check(role='admin'));
create table public.audit_logs(id bigint generated always as identity primary key, actor_id uuid references public.profiles(id), action text not null, payload jsonb not null, created_at timestamptz not null default now());
create table public.game_settings(key text primary key, value jsonb not null);
insert into public.game_settings values ('economy','{"startingCash":3000000,"transferFee":25000}');
create table public.vip_plans(id text primary key, price_cents integer not null check(price_cents>=0), benefits jsonb not null default '[]');
insert into public.vip_plans values ('free',0,'[]'),('silver',1490,'["cosmetic_silver"]'),('gold',2990,'["cosmetic_silver","cosmetic_gold"]'),('black',4990,'["cosmetic_silver","cosmetic_gold","cosmetic_black"]');
create table public.subscriptions(id uuid primary key default gen_random_uuid(), player_id uuid not null references public.profiles(id), provider_id text unique not null, plan_id text not null references public.vip_plans(id), status text not null check(status in('active','expired','cancelled','refunded')), expires_at timestamptz not null);
create table public.payment_events(provider_event_id text primary key, received_at timestamptz not null default now(), processed_at timestamptz, event_type text not null);

create function public.on_player_created() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if coalesce(new.raw_user_meta_data->>'accepted_terms','false') <> 'true' then raise exception 'Terms acceptance required'; end if;
 insert into public.profiles(id,username,company_name,city) values(new.id,lower(new.raw_user_meta_data->>'username'),new.raw_user_meta_data->>'company_name',coalesce(new.raw_user_meta_data->>'city','Curitiba'));
 insert into public.wallets(player_id) values(new.id);
 insert into public.garages(player_id) values(new.id);
 insert into public.player_progress(player_id) values(new.id);
 insert into public.wallet_ledger(player_id,amount,balance_after,reason,operation_key) values(new.id,3000000,3000000,'initial_grant',new.id);
 return new;
end $$;
create trigger create_player after insert on auth.users for each row execute function public.on_player_created();

-- Intentionally NPC-only until P2P settlement and integration tests are delivered.
create function public.purchase_npc_listing(listing uuid, request_key uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare player uuid:=auth.uid(); item public.marketplace_listings%rowtype; car public.vehicles%rowtype; available bigint; capacity integer; used integer; total bigint;
begin
 if player is null or request_key is null then raise exception 'Authentication and request key required'; end if;
 select balance into available from public.wallets where player_id=player for update;
 if not found then raise exception 'Wallet missing'; end if;
 if exists(select 1 from public.wallet_ledger where player_id=player and operation_key=request_key) then raise exception 'Operation already processed'; end if;
 select * into item from public.marketplace_listings where id=listing for update;
 if not found or item.status<>'active' or item.seller_id is not null then raise exception 'NPC listing unavailable'; end if;
 select * into car from public.vehicles where id=item.vehicle_id for update;
 if car.owner_id is not null or car.status<>'market' then raise exception 'Vehicle unavailable'; end if;
 select g.capacity into capacity from public.garages g where player_id=player for update;
 select count(*) into used from public.vehicles where owner_id=player and status<>'sold';
 if capacity is null or used>=capacity then raise exception 'Garage full'; end if;
 total:=item.price_cents+25000;
 if available<total then raise exception 'Insufficient balance'; end if;
 update public.wallets set balance=balance-total where player_id=player;
 update public.vehicles set owner_id=player,status='garage',acquisition_cents=item.price_cents,expense_cents=25000 where id=item.vehicle_id;
 update public.marketplace_listings set status='sold' where id=listing;
 insert into public.wallet_ledger(player_id,amount,balance_after,reason,operation_key) values(player,-total,available-total,'npc_purchase',request_key);
 insert into public.vehicle_history(vehicle_id,event,actor_id) values(item.vehicle_id,'npc_purchase',player);
 update public.player_progress set xp=xp+20 where player_id=player;
 return item.vehicle_id;
end $$;

alter table public.profiles enable row level security;
create policy own_profile on public.profiles for select to authenticated using(id=auth.uid());
alter table public.wallets enable row level security;
create policy own_wallet on public.wallets for select to authenticated using(player_id=auth.uid());
alter table public.player_progress enable row level security;
create policy own_progress on public.player_progress for select to authenticated using(player_id=auth.uid());
alter table public.garages enable row level security;
create policy own_garage on public.garages for select to authenticated using(player_id=auth.uid());
alter table public.wallet_ledger enable row level security;
create policy own_ledger on public.wallet_ledger for select to authenticated using(player_id=auth.uid());
alter table public.vehicle_models enable row level security;
create policy catalog_read on public.vehicle_models for select using(true);
alter table public.vehicles enable row level security;
create policy vehicle_read on public.vehicles for select to authenticated using(owner_id=auth.uid() or (owner_id is null and status='market'));
alter table public.vehicle_history enable row level security;
create policy own_vehicle_history on public.vehicle_history for select to authenticated using(exists(select 1 from public.vehicles v where v.id=vehicle_id and v.owner_id=auth.uid()));
alter table public.marketplace_listings enable row level security;
create policy market_read on public.marketplace_listings for select to authenticated using(status='active' or seller_id=auth.uid());
alter table public.marketplace_favorites enable row level security;
create policy own_favorites on public.marketplace_favorites for all to authenticated using(player_id=auth.uid()) with check(player_id=auth.uid());
alter table public.admin_roles enable row level security;
create policy own_role on public.admin_roles for select to authenticated using(player_id=auth.uid());
alter table public.audit_logs enable row level security;
alter table public.game_settings enable row level security;
alter table public.vip_plans enable row level security;
create policy plans_read on public.vip_plans for select using(true);
alter table public.subscriptions enable row level security;
create policy own_subscription on public.subscriptions for select to authenticated using(player_id=auth.uid());
alter table public.payment_events enable row level security;
revoke all on all tables in schema public from anon,authenticated;
grant select on public.profiles,public.wallets,public.wallet_ledger,public.player_progress,public.garages,public.vehicle_models,public.vehicles,public.vehicle_history,public.marketplace_listings,public.admin_roles,public.subscriptions,public.vip_plans to authenticated;
grant select on public.vehicle_models,public.vip_plans to anon;
grant select,insert,delete on public.marketplace_favorites to authenticated;
revoke all on function public.on_player_created() from public;
revoke all on function public.purchase_npc_listing(uuid,uuid) from public;
grant execute on function public.purchase_npc_listing(uuid,uuid) to authenticated;


-- 202612210002_admin.sql

create function public.admin_summary() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.admin_roles where player_id=auth.uid() and role='admin') then raise exception 'Administrator required'; end if;
 return jsonb_build_object('players',(select count(*) from public.profiles),'circulation',(select coalesce(sum(balance),0) from public.wallets),'settings',(select value from public.game_settings where key='economy'));
end $$;
create function public.admin_set_economy(new_settings jsonb) returns void language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.admin_roles where player_id=auth.uid() and role='admin') then raise exception 'Administrator required'; end if;
 if jsonb_typeof(new_settings->'startingCash') is distinct from 'number' or jsonb_typeof(new_settings->'transferFee') is distinct from 'number' or (new_settings->>'startingCash')::bigint not between 0 and 100000000 or (new_settings->>'transferFee')::bigint not between 0 and 1000000 or (new_settings->>'startingCash')::numeric%1<>0 or (new_settings->>'transferFee')::numeric%1<>0 or not new_settings ?& array['startingCash','transferFee'] then raise exception 'Invalid economy settings'; end if;
 insert into public.audit_logs(actor_id,action,payload) values(auth.uid(),'economy.settings',new_settings);
 update public.game_settings set value=new_settings where key='economy';
end $$;
revoke all on function public.admin_summary() from public;
revoke all on function public.admin_set_economy(jsonb) from public;
grant execute on function public.admin_summary(),public.admin_set_economy(jsonb) to authenticated;
-- Apply admin-reviewed settings to future persistent grants and NPC purchases.
create or replace function public.on_player_created() returns trigger language plpgsql security definer set search_path='' as $$
declare initial bigint;
begin
 if coalesce(new.raw_user_meta_data->>'accepted_terms','false') <> 'true' then raise exception 'Terms acceptance required'; end if;
 select (value->>'startingCash')::bigint into strict initial from public.game_settings where key='economy';
 insert into public.profiles(id,username,company_name,city) values(new.id,lower(new.raw_user_meta_data->>'username'),new.raw_user_meta_data->>'company_name',coalesce(new.raw_user_meta_data->>'city','Curitiba'));
 insert into public.wallets(player_id,balance) values(new.id,initial);
 insert into public.garages(player_id) values(new.id);
 insert into public.player_progress(player_id) values(new.id);
 insert into public.wallet_ledger(player_id,amount,balance_after,reason,operation_key) values(new.id,initial,initial,'initial_grant',new.id);
 return new;
end $$;


-- 202612210003_gameplay_v2.sql

-- Hosted V2 persistence foundation. Cloud demo uses its own isolated SQLite store.
create table public.economy_config_versions(id bigint generated always as identity primary key,version integer not null unique,config jsonb not null check(jsonb_typeof(config)='object'),active boolean not null default false,created_by uuid references public.profiles(id),created_at timestamptz not null default now());
create unique index one_active_economy_version on public.economy_config_versions(active) where active;
insert into public.economy_config_versions(version,config,active) values(2,'{"dayMs":600000,"offlineDayCap":7,"interestBps":250,"originationBps":100,"lateFeeBps":200,"auctionDeposit":100000,"marketMs":60000}',true);
create table public.company_settings(player_id uuid primary key references public.profiles(id),name text not null check(length(name) between 2 and 40),city text not null,specialty text not null,premise text not null,settings jsonb not null default '{}');
create table public.npc_employees(id uuid primary key default gen_random_uuid(),player_id uuid not null references public.profiles(id),role text not null,salary_cents bigint not null check(salary_cents>=0),level integer not null default 1 check(level>0),hired_at timestamptz not null default now(),dismissed_at timestamptz);
create table public.bank_loans(id uuid primary key default gen_random_uuid(),player_id uuid not null references public.profiles(id),principal_cents bigint not null check(principal_cents>0),rate_bps integer not null check(rate_bps between 0 and 10000),terms jsonb not null,config_version bigint not null references public.economy_config_versions(id),status text not null check(status in('active','paid','defaulted')),accepted_at timestamptz not null,created_at timestamptz not null default now());
create index loans_by_player_status on public.bank_loans(player_id,status);
create table public.bank_installments(id uuid primary key default gen_random_uuid(),loan_id uuid not null references public.bank_loans(id),number integer not null check(number>0),principal_cents bigint not null check(principal_cents>=0),interest_cents bigint not null check(interest_cents>=0),penalty_cents bigint not null default 0 check(penalty_cents>=0),economic_due bigint not null,real_due timestamptz not null,paid_at timestamptz,unique(loan_id,number));
create index installments_due on public.bank_installments(real_due) where paid_at is null;
create table public.auction_houses(id text primary key,name text not null,rules jsonb not null);
insert into public.auction_houses values('vertice','Casa Vértice','{"commissionPercent":5,"depositCents":100000,"antiSnipeSeconds":10,"extensionSeconds":15}');
create table public.auction_events(id uuid primary key default gen_random_uuid(),house_id text not null references public.auction_houses(id),mode text not null check(mode in('npc','online','mixed')),starts_at timestamptz not null,ends_at timestamptz not null,status text not null check(status in('waiting','live','settled','cancelled')),rules jsonb not null,config_version bigint not null references public.economy_config_versions(id),check(ends_at>starts_at));
create index auction_events_active on public.auction_events(status,ends_at);
create table public.auction_lots(id uuid primary key default gen_random_uuid(),event_id uuid not null references public.auction_events(id),vehicle_id uuid not null references public.vehicles(id),starting_cents bigint not null check(starting_cents>0),current_cents bigint not null check(current_cents>0),increment_cents bigint not null check(increment_cents>0),winner_id uuid references public.profiles(id),settled_at timestamptz);
create unique index vehicle_one_open_auction on public.auction_lots(vehicle_id) where settled_at is null;
create table public.auction_room_members(event_id uuid not null references public.auction_events(id),player_id uuid not null references public.profiles(id),public_alias text not null check(length(public_alias)<=60),accepted_at timestamptz not null,last_seen_at timestamptz not null default now(),primary key(event_id,player_id));
create table public.auction_bids(id bigint generated always as identity primary key,lot_id uuid not null references public.auction_lots(id),player_id uuid references public.profiles(id),npc_alias text,amount_cents bigint not null check(amount_cents>0),request_key uuid not null unique,created_at timestamptz not null default now(),check(num_nonnulls(player_id,npc_alias)=1));
create index bids_by_lot on public.auction_bids(lot_id,created_at desc);
create table public.auction_reservations(id uuid primary key default gen_random_uuid(),player_id uuid not null references public.profiles(id),lot_id uuid not null references public.auction_lots(id),deposit_cents bigint not null check(deposit_cents>=0),bid_cents bigint not null check(bid_cents>=0),released_at timestamptz,unique(player_id,lot_id));
create table public.asset_liens(id uuid primary key default gen_random_uuid(),vehicle_id uuid not null references public.vehicles(id),player_id uuid not null references public.profiles(id),loan_id uuid references public.bank_loans(id),event_id uuid references public.auction_events(id),released_at timestamptz,created_at timestamptz not null default now(),check(num_nonnulls(loan_id,event_id)=1));
create unique index vehicle_one_active_lien on public.asset_liens(vehicle_id) where released_at is null;
create table public.vehicle_components(vehicle_id uuid not null references public.vehicles(id),component_key text not null,state jsonb not null,generated_at timestamptz not null default now(),primary key(vehicle_id,component_key));
create table public.component_discoveries(player_id uuid not null references public.profiles(id),vehicle_id uuid not null,component_key text not null,report jsonb not null,diagnosed_at timestamptz not null default now(),primary key(player_id,vehicle_id,component_key),foreign key(vehicle_id,component_key) references public.vehicle_components(vehicle_id,component_key));
create table public.workshop_jobs(id uuid primary key default gen_random_uuid(),player_id uuid not null references public.profiles(id),vehicle_id uuid not null references public.vehicles(id),kind text not null check(kind in('diagnosis','repair')),scope jsonb not null,cost_cents bigint not null check(cost_cents>=0),ends_at timestamptz not null,completed_at timestamptz,request_key uuid not null unique);
create index workshop_due on public.workshop_jobs(ends_at) where completed_at is null;
create table public.business_bills(id uuid primary key default gen_random_uuid(),player_id uuid not null references public.profiles(id),economic_day bigint not null,amount_cents bigint not null check(amount_cents>=0),description text not null,real_due timestamptz not null,paid_at timestamptz,unique(player_id,economic_day));
create table public.scheduled_jobs(id uuid primary key default gen_random_uuid(),kind text not null,due_at timestamptz not null,payload jsonb not null,status text not null default 'pending' check(status in('pending','running','done','failed')),attempts integer not null default 0 check(attempts>=0),locked_until timestamptz,completed_at timestamptz,idempotency_key text not null unique);
create index scheduled_jobs_due on public.scheduled_jobs(status,due_at);
create table public.v2_private_state(player_id uuid primary key references public.profiles(id),revision bigint not null default 0 check(revision>=0),state jsonb not null,updated_at timestamptz not null default now());
create table public.v2_operations(player_id uuid not null references public.profiles(id),request_key uuid not null,revision bigint not null,created_at timestamptz not null default now(),primary key(player_id,request_key));
-- Raw component state, snapshots, reservations and job queue never have browser write access.
do $$ declare t text;begin foreach t in array array['economy_config_versions','company_settings','npc_employees','bank_loans','bank_installments','auction_houses','auction_events','auction_lots','auction_room_members','auction_bids','auction_reservations','asset_liens','vehicle_components','component_discoveries','workshop_jobs','business_bills','scheduled_jobs','v2_private_state','v2_operations'] loop execute format('alter table public.%I enable row level security',t);execute format('revoke all on public.%I from anon,authenticated',t);end loop;end $$;
create policy own_company_v2 on public.company_settings for select to authenticated using(player_id=auth.uid());
create policy own_employees_v2 on public.npc_employees for select to authenticated using(player_id=auth.uid());
create policy own_loans_v2 on public.bank_loans for select to authenticated using(player_id=auth.uid());
create policy own_installments_v2 on public.bank_installments for select to authenticated using(exists(select 1 from public.bank_loans l where l.id=loan_id and l.player_id=auth.uid()));
create policy own_members_v2 on public.auction_room_members for select to authenticated using(player_id=auth.uid());
create policy own_reservations_v2 on public.auction_reservations for select to authenticated using(player_id=auth.uid());
create policy own_liens_v2 on public.asset_liens for select to authenticated using(player_id=auth.uid());
create policy own_discoveries_v2 on public.component_discoveries for select to authenticated using(player_id=auth.uid());
create policy own_workshop_v2 on public.workshop_jobs for select to authenticated using(player_id=auth.uid());
create policy own_bills_v2 on public.business_bills for select to authenticated using(player_id=auth.uid());
create policy public_houses_v2 on public.auction_houses for select using(true);
create policy public_events_v2 on public.auction_events for select using(true);
create policy public_lots_v2 on public.auction_lots for select using(true);
grant select on public.company_settings,public.npc_employees,public.bank_loans,public.bank_installments,public.auction_room_members,public.auction_reservations,public.asset_liens,public.component_discoveries,public.workshop_jobs,public.business_bills,public.auction_houses,public.auction_events,public.auction_lots to authenticated;
grant select on public.auction_houses to anon;
-- Service-only compare-and-set transaction for a future authenticated server adapter.
create function public.commit_v2_state(player uuid,expected_revision bigint,request_key uuid,new_state jsonb,entries jsonb) returns bigint language plpgsql security definer set search_path='' as $$
declare old_revision bigint; old_cash bigint; new_cash bigint; delta bigint:=0; event jsonb; running bigint; event_key uuid; result bigint;
begin
 if player is null or request_key is null or jsonb_typeof(new_state->'cash') is distinct from 'number' or jsonb_typeof(entries) is distinct from 'array' or jsonb_array_length(entries)>100 then raise exception 'Invalid state mutation'; end if;
 if (new_state->>'cash')::numeric%1<>0 then raise exception 'Cash must use integer cents'; end if;
 new_cash:=(new_state->>'cash')::bigint;if new_cash<0 then raise exception 'Negative balance'; end if;
 select balance into old_cash from public.wallets where player_id=player for update;if not found then raise exception 'Wallet missing';end if;
 select revision into result from public.v2_operations where player_id=player and v2_operations.request_key=commit_v2_state.request_key;if found then return result;end if;
 select revision into old_revision from public.v2_private_state where player_id=player for update;
 if not found then if expected_revision<>0 then raise exception 'Revision mismatch';end if;old_revision:=0;end if;
 if old_revision<>expected_revision then raise exception 'Revision mismatch';end if;
 foreach event in array array(select value from jsonb_array_elements(entries)) loop
  if jsonb_typeof(event->'amount') is distinct from 'number' or (event->>'amount')::numeric%1<>0 or coalesce(length(event->>'description'),0) not between 1 and 180 then raise exception 'Invalid ledger entry';end if;
  delta:=delta+(event->>'amount')::bigint;
 end loop;
 if old_cash+delta<>new_cash then raise exception 'Ledger does not conserve cash';end if;
 running:=old_cash;
 foreach event in array array(select value from jsonb_array_elements(entries)) loop
  running:=running+(event->>'amount')::bigint;if running<0 then raise exception 'Intermediate negative balance';end if;
  event_key:=gen_random_uuid();insert into public.wallet_ledger(player_id,amount,balance_after,reason,operation_key) values(player,(event->>'amount')::bigint,running,event->>'description',event_key);
 end loop;
 update public.wallets set balance=new_cash where player_id=player;
 result:=old_revision+1;
 insert into public.v2_private_state(player_id,revision,state) values(player,result,jsonb_set(new_state,'{revision}',to_jsonb(result))) on conflict(player_id) do update set revision=excluded.revision,state=excluded.state,updated_at=now();
 insert into public.v2_operations(player_id,request_key,revision) values(player,request_key,result);
 return result;
end $$;
revoke all on function public.commit_v2_state(uuid,bigint,uuid,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.commit_v2_state(uuid,bigint,uuid,jsonb,jsonb) to service_role;


-- 202612210004_account_runtime.sql

-- Private account runtime. All mutations are performed by the verified server.
create table if not exists public.v2_runtime (
 player_id uuid primary key references public.profiles(id),
 next_due timestamptz not null default now(), lease_until timestamptz,
 last_seen_at timestamptz not null default now(), window_started timestamptz not null default now(), request_count integer not null default 0
);
create index if not exists account_due on public.v2_runtime(next_due,lease_until);
alter table public.v2_runtime enable row level security;
revoke all on public.v2_runtime from public,anon,authenticated;
create table if not exists public.v2_shared_room(id text primary key check(id='main'),revision bigint not null,state jsonb not null);
alter table public.v2_shared_room enable row level security;
revoke all on public.v2_shared_room from public,anon,authenticated;
-- The old client-side financial RPC cannot bypass the new snapshot authority.
revoke execute on function public.purchase_npc_listing(uuid,uuid) from public,anon,authenticated;

create or replace function public.account_health_v2() returns jsonb language sql security definer set search_path='' as $$
 select jsonb_build_object('protocol',1,'ready',true);
$$;
-- Existing Auth accounts registered before the game schema can initialize once.
create or replace function public.ensure_account_profile_v2(player uuid) returns void language plpgsql security definer set search_path='' as $$
declare metadata jsonb; nickname text; company text;
begin
 select raw_user_meta_data into metadata from auth.users where id=player for update;
 if not found then raise exception 'Profile missing';end if;
 if exists(select 1 from public.profiles where id=player) then return;end if;
 nickname:=lower(metadata->>'username');company:=metadata->>'company_name';
 if coalesce(metadata->>'accepted_terms','false')<>'true' or nickname is null or nickname!~'^[a-z0-9_]{3,24}$' or company is null or length(company) not between 2 and 60 then raise exception 'Profile missing';end if;
 if exists(select 1 from public.profiles where username=nickname) then raise exception 'Profile missing';end if;
 insert into public.profiles(id,username,company_name,city) values(player,nickname,company,coalesce(metadata->>'city','Curitiba'));
 insert into public.wallets(player_id) values(player);
 insert into public.garages(player_id) values(player);
 insert into public.player_progress(player_id) values(player);
 insert into public.wallet_ledger(player_id,amount,balance_after,reason,operation_key) values(player,3000000,3000000,'initial_grant',player);
end $$;
create or replace function public.consume_account_request_v2(player uuid) returns void language plpgsql security definer set search_path='' as $$
declare n integer;
begin
 perform public.ensure_account_profile_v2(player);
 insert into public.v2_runtime(player_id) values(player) on conflict do nothing;
 update public.v2_runtime set request_count=case when window_started<now()-interval '1 minute' then 1 else request_count+1 end,
 window_started=case when window_started<now()-interval '1 minute' then now() else window_started end,last_seen_at=now()
 where player_id=player returning request_count into n;
 if n>180 then raise exception 'Account rate limit' using errcode='P0429';end if;
end $$;
create or replace function public.commit_account_v2(player uuid,expected_revision bigint,request_key uuid,new_state jsonb,entries jsonb,due_at timestamptz) returns jsonb language plpgsql security definer set search_path='' as $$
declare done bigint; current_cash bigint; name text;
begin
 select balance into current_cash from public.wallets where player_id=player for update;
 if not found then raise exception 'Profile missing';end if;
 select revision into done from public.v2_operations where player_id=player and v2_operations.request_key=commit_account_v2.request_key;
 if found then return jsonb_build_object('revision',done,'replay',true);end if;
 if jsonb_typeof(new_state->'simulation') is distinct from 'object' or jsonb_typeof(new_state->'cars') is distinct from 'array' or new_state->>'demoTools' is distinct from 'false' or new_state->>'scenarioTools' is distinct from 'false' or coalesce(new_state#>>'{simulation,scenarioName}','')<>'' then raise exception 'Invalid account state';end if;
 if not exists(select 1 from public.v2_private_state where player_id=player) then
  if current_cash<>3000000 or (new_state->>'cash')::bigint<>3000000 or jsonb_array_length(entries)<>0 or exists(select 1 from public.vehicles where owner_id=player) or exists(select 1 from public.wallet_ledger where player_id=player and reason<>'initial_grant') then raise exception 'Legacy account requires migration';end if;
 end if;
 done:=public.commit_v2_state(player,expected_revision,request_key,new_state,entries);
 name:=new_state#>>'{simulation,company,name}';
 if length(name) not between 2 and 40 then raise exception 'Invalid company name';end if;
 update public.profiles set company_name=name where id=player;
 update public.player_progress set xp=(new_state->>'xp')::bigint where player_id=player;
 update public.garages set capacity=(new_state->>'capacity')::integer where player_id=player;
 insert into public.v2_runtime(player_id,next_due) values(player,due_at) on conflict(player_id) do update set next_due=excluded.next_due,lease_until=null;
 return jsonb_build_object('revision',done,'replay',false);
end $$;
create or replace function public.claim_due_accounts_v2(batch_size integer default 50) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 with due as (select r.player_id from public.v2_runtime r where r.next_due<=now() and (r.lease_until is null or r.lease_until<now()) order by r.next_due limit least(greatest(batch_size,1),100) for update skip locked),
 claimed as(update public.v2_runtime r set lease_until=now()+interval '30 seconds' from due where r.player_id=due.player_id returning r.player_id)
 select coalesce(jsonb_agg(jsonb_build_object('player_id',s.player_id,'revision',s.revision,'state',s.state)),'[]'::jsonb) into result from claimed c join public.v2_private_state s on s.player_id=c.player_id;
 return result;
end $$;
create or replace function public.load_account_room_v2() returns jsonb language sql security definer set search_path='' as $$
 select jsonb_build_object('revision',r.revision,'state',r.state) from public.v2_shared_room r where id='main';
$$;
create or replace function public.commit_account_room_v2(expected_revision bigint,new_room jsonb,changes jsonb) returns bigint language plpgsql security definer set search_path='' as $$
declare current_revision bigint; change jsonb; owner uuid; next_revision bigint; applied jsonb;
begin
 if jsonb_typeof(changes) is distinct from 'array' or jsonb_array_length(changes)>100 or (select count(distinct value->>'player') from jsonb_array_elements(changes))<>jsonb_array_length(changes) then raise exception 'Invalid room mutation';end if;
 perform pg_advisory_xact_lock(724021);
 select revision into current_revision from public.v2_shared_room where id='main' for update;
 current_revision:=coalesce(current_revision,0);
 if current_revision<>expected_revision then raise exception 'Revision mismatch';end if;
 -- Lock wallets in the same order for every multi-player transaction.
 for owner in select (value->>'player')::uuid from jsonb_array_elements(changes) order by (value->>'player')::uuid loop
  perform 1 from public.wallets where player_id=owner for update;
 end loop;
 for change in select value from jsonb_array_elements(changes) loop
  applied:=public.commit_account_v2((change->>'player')::uuid,(change->>'expected_revision')::bigint,(change->>'request_key')::uuid,change->'state',change->'entries',(change->>'due_at')::timestamptz);
  if (applied->>'replay')::boolean then raise exception 'Revision mismatch';end if;
 end loop;
 next_revision:=current_revision+1;
 insert into public.v2_shared_room(id,revision,state) values('main',next_revision,new_room) on conflict(id) do update set revision=excluded.revision,state=excluded.state;
 return next_revision;
end $$;
-- The runtime tables can only be read by the service adapter; no snapshots in the browser.
grant select on public.v2_private_state,public.v2_operations,public.profiles,public.wallets to service_role;
do $$ declare f record;begin
 for f in select p.oid::regprocedure signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname in('ensure_account_profile_v2','account_health_v2','consume_account_request_v2','commit_account_v2','claim_due_accounts_v2','load_account_room_v2','commit_account_room_v2') loop
 execute format('revoke all on function %s from public,anon,authenticated',f.signature);
 execute format('grant execute on function %s to service_role',f.signature);
 end loop;
end $$;


-- Real model names. Prices and gameplay attributes are simulated, not FIPE.
-- Existing hosted catalogs require an explicit reviewed migration; no silent overwrite.
insert into public.vehicle_models(id,brand,name,category,reference_cents,attributes) values
('m0','Fiat','Uno','Popular',1800000,'{"yearFrom":1990,"yearTo":2013,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m1','Fiat','Palio','Hatchback',2400000,'{"yearFrom":1996,"yearTo":2017,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m2','Fiat','Siena','Sedã',2800000,'{"yearFrom":1997,"yearTo":2016,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m3','Fiat','Argo','Hatchback',6000000,'{"yearFrom":2017,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m4','Fiat','Strada','Picape',6500000,'{"yearFrom":1998,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m5','Fiat','Ducato','Utilitário',12000000,'{"yearFrom":1998,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m6','Fiat','Pulse','SUV',10000000,'{"yearFrom":2021,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m7','Fiat','Cronos','Sedã',7500000,'{"yearFrom":2018,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m8','Fiat','147','Clássico',2500000,'{"yearFrom":1976,"yearTo":1986,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m9','Fiat','Fastback','SUV',13000000,'{"yearFrom":2022,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m10','Chevrolet','Celta','Popular',2010000,'{"yearFrom":2000,"yearTo":2015,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m11','Chevrolet','Corsa','Hatchback',2600000,'{"yearFrom":1994,"yearTo":2012,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m12','Chevrolet','Prisma','Sedã',4500000,'{"yearFrom":2006,"yearTo":2019,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m13','Chevrolet','Onix','Hatchback',6000000,'{"yearFrom":2012,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m14','Chevrolet','S10','Picape',14000000,'{"yearFrom":1995,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m15','Chevrolet','Montana','Picape',9000000,'{"yearFrom":2003,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m16','Chevrolet','Tracker','SUV',11000000,'{"yearFrom":2013,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m17','Chevrolet','Cruze','Sedã',10000000,'{"yearFrom":2011,"yearTo":2023,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m18','Chevrolet','Opala','Clássico',6500000,'{"yearFrom":1968,"yearTo":1992,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m19','Chevrolet','Camaro','Esportivo',35000000,'{"yearFrom":2010,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m20','Volkswagen','Gol','Popular',2200000,'{"yearFrom":1980,"yearTo":2022,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m21','Volkswagen','Fox','Hatchback',3500000,'{"yearFrom":2003,"yearTo":2021,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m22','Volkswagen','Voyage','Sedã',4500000,'{"yearFrom":2008,"yearTo":2023,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m23','Volkswagen','Polo','Hatchback',6500000,'{"yearFrom":2017,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m24','Volkswagen','Amarok','Picape',16000000,'{"yearFrom":2010,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m25','Volkswagen','Kombi','Utilitário',5500000,'{"yearFrom":1976,"yearTo":2013,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m26','Volkswagen','T-Cross','SUV',11000000,'{"yearFrom":2019,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m27','Volkswagen','Jetta','Sedã',12000000,'{"yearFrom":2011,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m28','Volkswagen','Fusca','Clássico',3000000,'{"yearFrom":1959,"yearTo":1996,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m29','Volkswagen','Golf GTI','Esportivo',18000000,'{"yearFrom":2014,"yearTo":2019,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m30','Ford','Ka','Popular',2300000,'{"yearFrom":1997,"yearTo":2021,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m31','Ford','Fiesta','Hatchback',3500000,'{"yearFrom":1996,"yearTo":2019,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m32','Ford','Focus Sedan','Sedã',6000000,'{"yearFrom":2000,"yearTo":2019,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m33','Ford','Focus','Hatchback',5500000,'{"yearFrom":2000,"yearTo":2019,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m34','Ford','Ranger','Picape',15000000,'{"yearFrom":1997,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m35','Ford','Transit','Utilitário',18000000,'{"yearFrom":2008,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m36','Ford','EcoSport','SUV',6500000,'{"yearFrom":2003,"yearTo":2021,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m37','Ford','Fusion','Sedã',9500000,'{"yearFrom":2006,"yearTo":2019,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m38','Ford','Maverick','Clássico',11000000,'{"yearFrom":1973,"yearTo":1979,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m39','Ford','Mustang','Esportivo',40000000,'{"yearFrom":2015,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m40','Renault','Clio','Popular',2100000,'{"yearFrom":1999,"yearTo":2016,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m41','Renault','Sandero','Hatchback',3800000,'{"yearFrom":2008,"yearTo":2022,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m42','Renault','Logan','Sedã',4000000,'{"yearFrom":2007,"yearTo":2022,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m43','Renault','Kwid','Popular',4500000,'{"yearFrom":2017,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m44','Renault','Oroch','Picape',8500000,'{"yearFrom":2015,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m45','Renault','Master','Utilitário',16000000,'{"yearFrom":2002,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m46','Renault','Duster','SUV',8500000,'{"yearFrom":2011,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m47','Renault','Fluence','Sedã',5500000,'{"yearFrom":2011,"yearTo":2018,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m48','Renault','Captur','SUV',9000000,'{"yearFrom":2017,"yearTo":2023,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m49','Renault','Mégane','Hatchback',4500000,'{"yearFrom":2006,"yearTo":2013,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m50','Toyota','Etios','Popular',4000000,'{"yearFrom":2013,"yearTo":2021,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m51','Toyota','Yaris','Hatchback',7500000,'{"yearFrom":2018,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m52','Toyota','Corolla','Sedã',11000000,'{"yearFrom":2003,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m53','Toyota','Corolla Cross','SUV',16000000,'{"yearFrom":2021,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m54','Toyota','Hilux','Picape',19000000,'{"yearFrom":2005,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m55','Toyota','Bandeirante','Utilitário',10000000,'{"yearFrom":1980,"yearTo":2001,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m56','Toyota','RAV4','SUV',19000000,'{"yearFrom":2013,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m57','Toyota','Camry','Luxo',18000000,'{"yearFrom":2007,"yearTo":2022,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m58','Toyota','Land Cruiser','SUV',35000000,'{"yearFrom":1998,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m59','Toyota','Supra','Esportivo',65000000,'{"yearFrom":2019,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m60','Honda','Fit','Hatchback',4200000,'{"yearFrom":2003,"yearTo":2021,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m61','Honda','City','Sedã',8000000,'{"yearFrom":2009,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m62','Honda','Civic','Sedã',11000000,'{"yearFrom":2001,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m63','Honda','HR-V','SUV',12000000,'{"yearFrom":2015,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m64','Honda','WR-V','SUV',8500000,'{"yearFrom":2017,"yearTo":2021,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m65','Honda','CR-V','SUV',18000000,'{"yearFrom":2007,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m66','Honda','Accord','Luxo',18000000,'{"yearFrom":2008,"yearTo":2022,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m67','Honda','Civic Type R','Esportivo',40000000,'{"yearFrom":2017,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m68','Honda','Prelude','Clássico',13000000,'{"yearFrom":1992,"yearTo":2001,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m69','Honda','NSX','Superesportivo',90000000,'{"yearFrom":1990,"yearTo":2005,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m70','Hyundai','HB20','Popular',4500000,'{"yearFrom":2012,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m71','Hyundai','HB20S','Sedã',6500000,'{"yearFrom":2013,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m72','Hyundai','i30','Hatchback',6000000,'{"yearFrom":2009,"yearTo":2016,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m73','Hyundai','Creta','SUV',11000000,'{"yearFrom":2017,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m74','Hyundai','Tucson','SUV',6500000,'{"yearFrom":2005,"yearTo":2018,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m75','Hyundai','HR','Utilitário',10000000,'{"yearFrom":2005,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m76','Hyundai','Santa Fe','SUV',14000000,'{"yearFrom":2007,"yearTo":2023,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m77','Hyundai','Azera','Luxo',9000000,'{"yearFrom":2008,"yearTo":2017,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m78','Hyundai','Elantra','Sedã',8500000,'{"yearFrom":2011,"yearTo":2018,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m79','Hyundai','Veloster','Esportivo',9500000,'{"yearFrom":2011,"yearTo":2013,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m80','Nissan','March','Popular',3500000,'{"yearFrom":2011,"yearTo":2020,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m81','Nissan','Versa','Sedã',6500000,'{"yearFrom":2011,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m82','Nissan','Sentra','Sedã',9500000,'{"yearFrom":2007,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m83','Nissan','Kicks','SUV',10000000,'{"yearFrom":2016,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m84','Nissan','Frontier','Picape',16000000,'{"yearFrom":2008,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m85','Nissan','Livina','Utilitário',4000000,'{"yearFrom":2009,"yearTo":2014,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m86','Nissan','X-Trail','SUV',14000000,'{"yearFrom":2008,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m87','Nissan','Altima','Sedã',8500000,'{"yearFrom":2013,"yearTo":2016,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m88','Nissan','350Z','Esportivo',19000000,'{"yearFrom":2003,"yearTo":2009,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m89','Nissan','GT-R','Superesportivo',90000000,'{"yearFrom":2009,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m90','Peugeot','206','Popular',2000000,'{"yearFrom":2001,"yearTo":2010,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m91','Peugeot','207','Hatchback',2800000,'{"yearFrom":2008,"yearTo":2014,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m92','Peugeot','208','Hatchback',6500000,'{"yearFrom":2013,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m93','Peugeot','2008','SUV',8500000,'{"yearFrom":2015,"yearTo":2024,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m94','Peugeot','3008','SUV',15000000,'{"yearFrom":2011,"yearTo":2024,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m95','Peugeot','Partner','Utilitário',7000000,'{"yearFrom":2000,"yearTo":2024,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m96','Peugeot','Hoggar','Picape',3500000,'{"yearFrom":2010,"yearTo":2014,"simulated":true,"image":"/cars/0.svg"}'::jsonb),
('m97','Peugeot','408','Sedã',6500000,'{"yearFrom":2011,"yearTo":2019,"simulated":true,"image":"/cars/1.svg"}'::jsonb),
('m98','Peugeot','508','Luxo',9000000,'{"yearFrom":2012,"yearTo":2015,"simulated":true,"image":"/cars/2.svg"}'::jsonb),
('m99','Peugeot','RCZ','Esportivo',18000000,'{"yearFrom":2011,"yearTo":2015,"simulated":true,"image":"/cars/0.svg"}'::jsonb)
on conflict(id) do nothing;

commit;
