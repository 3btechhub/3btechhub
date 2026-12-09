alter table public.relations
  alter column from_content_id drop not null;

alter table public.relations
  add column from_module_id uuid references public.modules(id);

alter table public.relations
  add constraint relations_exactly_one_source_check
  check (num_nonnulls(from_module_id, from_content_id) = 1);

create index relations_from_module_id_idx
  on public.relations(from_module_id);

drop policy if exists relations_public_read on public.relations;
create policy relations_public_read
on public.relations
for select
to anon
using (
  exists (
    select 1 from public.content target
    where target.id = relations.to_content_id
      and target.visibility = 'public'
  )
  and (
    (
      relations.from_content_id is not null
      and exists (
        select 1 from public.content source
        where source.id = relations.from_content_id
          and source.visibility = 'public'
      )
    )
    or
    (
      relations.from_module_id is not null
      and exists (
        select 1 from public.modules source
        where source.id = relations.from_module_id
          and source.visibility = 'public'
      )
    )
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
    select 1 from public.content target
    where target.id = relations.to_content_id
      and (
        (
          target.visibility = 'public'
          and (
            (
              relations.from_content_id is not null
              and exists (
                select 1 from public.content source
                where source.id = relations.from_content_id
                  and source.visibility = 'public'
              )
            )
            or
            (
              relations.from_module_id is not null
              and exists (
                select 1 from public.modules source
                where source.id = relations.from_module_id
                  and source.visibility = 'public'
              )
            )
          )
        )
        or target.created_by = (select auth.uid())
        or (
          relations.from_content_id is not null
          and exists (
            select 1 from public.content source
            where source.id = relations.from_content_id
              and source.created_by = (select auth.uid())
          )
        )
        or (
          relations.from_module_id is not null
          and exists (
            select 1 from public.modules source
            where source.id = relations.from_module_id
              and source.created_by = (select auth.uid())
          )
        )
      )
  )
);
