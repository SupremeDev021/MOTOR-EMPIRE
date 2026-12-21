begin;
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
commit;
