do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'modules_slug_format_check' and conrelid = 'public.modules'::regclass) then
    alter table public.modules add constraint modules_slug_format_check
      check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'content_slug_format_check' and conrelid = 'public.content'::regclass) then
    alter table public.content add constraint content_slug_format_check
      check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
  end if;
end $$;