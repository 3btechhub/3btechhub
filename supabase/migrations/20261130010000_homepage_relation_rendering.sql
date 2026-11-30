-- Render visible category relationships on the public homepage.
-- Only the explicitly hidden Repair > Related Products display setting is enabled;
-- all other existing display preferences are preserved.

update public.relation_display_configs
set is_visible = true
where source_type = 'what_we_do'
  and source_id = (select id from public.what_we_do where slug = 'repair' limit 1)
  and target_type = 'related_products'
  and is_visible = false;

create or replace function public.get_visible_home_relations(p_region_slug text default 'global')
returns table (
  category_id uuid,
  target_type text,
  target_id uuid,
  display_order integer
)
language sql
stable
security definer
set search_path to ''
as $function$
  select
    case when r.source_type = 'what_we_do' then r.source_id else r.target_id end as category_id,
    case when r.source_type = 'what_we_do' then r.target_type else r.source_type end as target_type,
    case when r.source_type = 'what_we_do' then r.target_id else r.source_id end as target_id,
    c.display_order
  from public.relations r
  join public.relation_display_configs c
    on c.source_type = 'what_we_do'
   and c.source_id = case when r.source_type = 'what_we_do' then r.source_id else r.target_id end
   and c.target_type = case when r.source_type = 'what_we_do' then r.target_type else r.source_type end
   and c.is_visible = true
  where (r.source_type = 'what_we_do' or r.target_type = 'what_we_do')
    and private.can_view_public_content(
      'what_we_do',
      case when r.source_type = 'what_we_do' then r.source_id else r.target_id end,
      p_region_slug
    )
    and private.get_visible_content_record(
      case when r.source_type = 'what_we_do' then r.target_type else r.source_type end,
      case when r.source_type = 'what_we_do' then r.target_id else r.source_id end,
      p_region_slug
    ) is not null
  order by category_id, c.display_order, target_type, target_id;
$function$;

revoke all on function public.get_visible_home_relations(text) from public;
grant execute on function public.get_visible_home_relations(text) to anon, authenticated;
