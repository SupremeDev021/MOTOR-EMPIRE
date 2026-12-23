begin;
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
commit;
