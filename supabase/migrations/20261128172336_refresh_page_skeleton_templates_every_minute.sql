create table if not exists private.skeleton_template_cache (
  route text primary key,
  template jsonb not null,
  refreshed_at timestamptz not null default now()
);

create or replace function private.refresh_skeleton_templates()
returns integer language plpgsql security definer set search_path = ''
as $$
declare v_count integer := 0; v_item jsonb;
v_templates jsonb := '[
{"route":"/home/overview","template":{"layout":"stack","blocks":[{"type":"hero"},{"type":"card"},{"type":"card"},{"type":"card"}]}},
{"route":"/home/list","template":{"layout":"stack","blocks":[{"type":"heading"},{"type":"list-row"},{"type":"list-row"},{"type":"list-row"},{"type":"list-row"}]}},
{"route":"/home/detail","template":{"layout":"stack","blocks":[{"type":"heading"},{"type":"paragraph"},{"type":"paragraph"},{"type":"action"}]}},
{"route":"/account/login","template":{"layout":"form","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"action"}]}},
{"route":"/account/profile","template":{"layout":"form","blocks":[{"type":"heading"},{"type":"avatar"},{"type":"field"},{"type":"field"},{"type":"action"}]}},
{"route":"/dashboard/general/overview","template":{"layout":"grid","blocks":[{"type":"heading"},{"type":"nav"},{"type":"metric"},{"type":"metric"},{"type":"metric"}]}},
{"route":"/dashboard/general/customization","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"action"},{"type":"list"}]}},
{"route":"/dashboard/general/preference","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"action"},{"type":"list"}]}},
{"route":"/dashboard/general/settings","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"action"},{"type":"list"}]}},
{"route":"/dashboard/general/audits","template":{"layout":"list","blocks":[{"type":"heading"},{"type":"filter"},{"type":"list-row"},{"type":"list-row"},{"type":"list-row"}]}},
{"route":"/dashboard/content/relation","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"selector"},{"type":"selector"},{"type":"selector"},{"type":"action"},{"type":"list"}]}},
{"route":"/dashboard/content/service","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}},
{"route":"/dashboard/content/product","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}},
{"route":"/dashboard/content/workshop","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}},
{"route":"/dashboard/content/technician","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}},
{"route":"/dashboard/content/contact","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"selector"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}},
{"route":"/dashboard/content/media","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"selector"},{"type":"upload"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}},
{"route":"/dashboard/administration/user","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"selector"},{"type":"action"},{"type":"list"}]}},
{"route":"/dashboard/administration/role","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"permissions"},{"type":"action"},{"type":"list"}]}},
{"route":"/dashboard/administration/permission","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"selector"},{"type":"action"},{"type":"list"}]}}
]'::jsonb;
begin
 for v_item in select value from jsonb_array_elements(v_templates) loop
  insert into private.skeleton_template_cache(route,template,refreshed_at)
  values(v_item->>'route',v_item->'template',now())
  on conflict(route) do update set template=excluded.template,refreshed_at=excluded.refreshed_at;
  v_count:=v_count+1;
 end loop;
 return v_count;
end $$;

create or replace function public.get_skeleton_templates()
returns table(route text,template jsonb,refreshed_at timestamptz)
language sql stable security definer set search_path=''
as $$ select cache.route,cache.template,cache.refreshed_at from private.skeleton_template_cache cache order by cache.route $$;
revoke all on function public.get_skeleton_templates() from public;
grant execute on function public.get_skeleton_templates() to anon,authenticated;
select private.refresh_skeleton_templates();
do $$ begin
 perform cron.unschedule(jobid) from cron.job where jobname='refresh-page-skeleton-templates-every-minute';
exception when undefined_table then null; end $$;
select cron.schedule('refresh-page-skeleton-templates-every-minute','* * * * *',$$select private.refresh_skeleton_templates();$$);
