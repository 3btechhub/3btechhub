create policy content_icon_assignments_no_direct_access
on private.content_icon_assignments
for all
to anon,authenticated
using (false)
with check (false);
