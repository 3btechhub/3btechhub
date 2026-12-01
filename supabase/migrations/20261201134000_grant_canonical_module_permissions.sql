insert into public.role_permissions(role_id,permission_id)
select r.id,p.id from public.roles r cross join public.permissions p
where r.name='Admin' and p.name in ('content.icon','content.photo','content.video','content.gallery','content.contact','content.product_category')
on conflict(role_id,permission_id) do nothing;