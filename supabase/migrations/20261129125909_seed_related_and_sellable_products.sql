insert into public.related_products(id,name,slug,description,icon_media_id,created_at,updated_at)
select id,name,slug,description,icon_media_id,created_at,updated_at from public.products
where lower(name) in ('phone','television','satellite dish') on conflict(id) do nothing;
insert into public.our_products(id,name,slug,description,icon_media_id,created_at,updated_at)
select id,name,slug,description,icon_media_id,created_at,updated_at from public.products
where lower(name) not in ('phone','television','satellite dish') on conflict(id) do nothing;