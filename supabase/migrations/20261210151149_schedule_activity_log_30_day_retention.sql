do $$
declare existing_job bigint;
begin
  for existing_job in select jobid from cron.job where jobname='cleanup-activity-logs' loop
    perform cron.unschedule(existing_job);
  end loop;
  perform cron.schedule('cleanup-activity-logs','0 3 * * *',$job$delete from public.activity where created_at < now() - interval '30 days';$job$);
end $$;