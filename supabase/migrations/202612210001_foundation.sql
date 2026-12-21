-- Persistent economy foundation. Demo sessions do not use these tables.
begin;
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
commit;
