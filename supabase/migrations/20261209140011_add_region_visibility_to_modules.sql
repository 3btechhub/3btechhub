alter table public.modules
  add column if not exists region_code text not null default 'GLOBAL';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'modules_region_code_fkey'
      and conrelid = 'public.modules'::regclass
  ) then
    alter table public.modules
      add constraint modules_region_code_fkey
      foreign key (region_code) references public.regions(code);
  end if;
end
$$;
