create or replace view public."What We Do" with (security_invoker=true) as
 select id,name,slug,description,created_at,updated_at,icon_media_id
 from public.what_we_do
 where name in ('Buy','Sell','Repair','Install','Maintenance','Home Delivery')
 with local check option;