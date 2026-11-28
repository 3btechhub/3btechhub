create or replace function public.get_skeleton_templates()
returns table(route text,template jsonb,refreshed_at timestamptz)
language sql stable security invoker set search_path=''
as $$ select cache.route,cache.template,cache.refreshed_at from private.skeleton_template_cache cache order by cache.route $$;
grant usage on schema private to anon, authenticated;
grant select on private.skeleton_template_cache to anon, authenticated;
revoke all on function public.get_skeleton_templates() from public;
grant execute on function public.get_skeleton_templates() to anon, authenticated;