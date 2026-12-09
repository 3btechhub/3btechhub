drop policy if exists relations_public_read on public.relations;
create policy relations_public_read
on public.relations
for select
to anon
using (
  exists (
    select 1 from public.content a
    where a.id = relations.from_content_id
      and a.visibility = 'public'
  )
  and exists (
    select 1 from public.content b
    where b.id = relations.to_content_id
      and b.visibility = 'public'
  )
);

drop policy if exists relations_authenticated_read on public.relations;
create policy relations_authenticated_read
on public.relations
for select
to authenticated
using (
  private.has_permission('relation.manage')
  or exists (
    select 1
    from public.content a
    join public.content b on b.id = relations.to_content_id
    where a.id = relations.from_content_id
      and (
        (a.visibility = 'public' and b.visibility = 'public')
        or a.created_by = (select auth.uid())
        or b.created_by = (select auth.uid())
      )
  )
);

drop index if exists public.relations_from_module_id_idx;
alter table public.relations
  drop constraint if exists relations_exactly_one_source_check;
alter table public.relations
  drop column if exists from_module_id;
alter table public.relations
  alter column from_content_id set not null;
