insert into public.permissions(name,action)
select p.name,a.action
from (values('content.icon'),('content.photo'),('content.video'),('content.gallery')) p(name)
cross join (values('View'),('Create'),('Update'),('Delete')) a(action)
on conflict do nothing;