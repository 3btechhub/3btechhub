alter table public."Relation"
  drop constraint if exists relation_source_module_allowed,
  drop constraint if exists relation_target_module_allowed;

alter table public."Relation"
  add constraint relation_source_module_allowed check (
    source_module in ('Audit','Region','Language','Theme','Setting','Relation','Service Category','Product Category','Product','Workshop','Technician','Gallery','Photo','Video','Icon','User','Role','Permission')
  ),
  add constraint relation_target_module_allowed check (
    target_module in ('Audit','Region','Language','Theme','Setting','Relation','Service Category','Product Category','Product','Workshop','Technician','Gallery','Photo','Video','Icon','User','Role','Permission')
  );

drop policy if exists relation_public_read on public."Relation";
create policy relation_public_read
on public."Relation"
for select
to anon, authenticated
using (
  private.current_user_is_admin_or_owner()
  or (
    source_module in ('Service Category','Product Category','Product','Workshop','Technician','Gallery')
    and target_module in ('Service Category','Product Category','Product','Workshop','Technician','Gallery')
  )
);
