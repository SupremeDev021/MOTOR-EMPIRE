-- Motor Empire: agendamento exclusivo deste jogo. Não remove outros jobs.
-- O arquivo preenchido contém um segredo do agendador; não compartilhe.
begin;
create extension if not exists pg_cron;
create extension if not exists pg_net;
create extension if not exists supabase_vault;
do $$
declare secret_id uuid; old_job record;
begin
 select id into secret_id from vault.secrets where name='motor_empire_runtime_key' limit 1;
 if secret_id is null then
  perform vault.create_secret('__CRON_SECRET__','motor_empire_runtime_key','Motor Empire: chamada autenticada do runtime Vercel');
 else
  perform vault.update_secret(secret_id,'__CRON_SECRET__','motor_empire_runtime_key','Motor Empire: chamada autenticada do runtime Vercel');
 end if;
 for old_job in select jobid from cron.job where jobname='motor-empire-runtime' loop
  perform cron.unschedule(old_job.jobid);
 end loop;
end $$;
select cron.schedule('motor-empire-runtime','* * * * *',$job$
 select net.http_get(
  url:='__SITE_URL__/api/internal/tick',
  headers:=jsonb_build_object('Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='motor_empire_runtime_key' limit 1)),
  timeout_milliseconds:=55000
 );
$job$);
commit;
