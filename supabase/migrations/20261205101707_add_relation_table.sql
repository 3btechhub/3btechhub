create table if not exists public."Relation" (
  id uuid primary key default gen_random_uuid(),
  source_module text not null,
  source_id uuid not null,
  target_module text not null,
  target_id uuid not null,
  relation_type text not null default 'related',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint relation_distinct_records check (
    source_module <> target_module or source_id <> target_id
  ),
  constraint relation_source_module_allowed check (
    source_module in ('Service Category','Product Category','Product','Workshop','Technician','Gallery')
  ),
  constraint relation_target_module_allowed check (
    target_module in ('Service Category','Product Category','Product','Workshop','Technician','Gallery')
  ),
  constraint relation_unique_pair unique (source_module, source_id, target_module, target_id, relation_type)
);

create index if not exists relation_source_idx
  on public."Relation" (source_module, source_id);
create index if not exists relation_target_idx
  on public."Relation" (target_module, target_id);

drop trigger if exists relation_touch_updated_at on public."Relation";
create trigger relation_touch_updated_at
before update on public."Relation"
for each row execute function private.touch_updated_at();

alter table public."Relation" enable row level security;

grant select on public."Relation" to anon, authenticated;
grant insert, update, delete on public."Relation" to authenticated;

drop policy if exists relation_public_read on public."Relation";
create policy relation_public_read
on public."Relation"
for select
to anon, authenticated
using (true);

drop policy if exists relation_admin_manage on public."Relation";
create policy relation_admin_manage
on public."Relation"
for all
to authenticated
using (private.current_user_is_admin_or_owner())
with check (private.current_user_is_admin_or_owner());
