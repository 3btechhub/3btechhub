CREATE OR REPLACE FUNCTION private.refresh_skeleton_templates()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_count integer := 0;
  v_item jsonb;
  v_templates jsonb := '[
    {"route":"/home/overview","template":{"layout":"stack","blocks":[{"type":"hero"},{"type":"card"},{"type":"card"},{"type":"card"}]}},
    {"route":"/home/list","template":{"layout":"stack","blocks":[{"type":"heading"},{"type":"list-row"},{"type":"list-row"},{"type":"list-row"},{"type":"list-row"}]}},
    {"route":"/home/detail","template":{"layout":"stack","blocks":[{"type":"heading"},{"type":"paragraph"},{"type":"paragraph"},{"type":"action"}]}},
    {"route":"/account/login","template":{"layout":"form","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"action"}]}},
    {"route":"/account/profile","template":{"layout":"form","blocks":[{"type":"heading"},{"type":"avatar"},{"type":"field"},{"type":"field"},{"type":"action"}]}},
    {"route":"/dashboard/general/overview","template":{"layout":"grid","blocks":[{"type":"heading"},{"type":"nav"},{"type":"metric"},{"type":"metric"},{"type":"metric"}]}},
    {"route":"/dashboard/general/customization","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"action"},{"type":"list"}]}},
    {"route":"/dashboard/general/preference","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"action"},{"type":"list"}]}},
    {"route":"/dashboard/general/settings","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"action"},{"type":"list"}]}},
    {"route":"/dashboard/general/audits","template":{"layout":"list","blocks":[{"type":"heading"},{"type":"filter"},{"type":"list-row"},{"type":"list-row"},{"type":"list-row"}]}},
    {"route":"/dashboard/content/relation","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"selector"},{"type":"selector"},{"type":"selector"},{"type":"action"},{"type":"list"}]}},
    {"route":"/dashboard/content/what-we-do","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}},
    {"route":"/dashboard/content/related-products","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}},
    {"route":"/dashboard/content/our-services","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}},
    {"route":"/dashboard/content/our-products","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}},
    {"route":"/dashboard/content/workshop","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}},
    {"route":"/dashboard/content/technician","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}},
    {"route":"/dashboard/content/contact","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"selector"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}},
    {"route":"/dashboard/content/media","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"selector"},{"type":"upload"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}},
    {"route":"/dashboard/administration/user","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"selector"},{"type":"action"},{"type":"list"}]}},
    {"route":"/dashboard/administration/role","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"permissions"},{"type":"action"},{"type":"list"}]}},
    {"route":"/dashboard/administration/permission","template":{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"selector"},{"type":"action"},{"type":"list"}]}}
  ]'::jsonb;
begin
  for v_item in select value from jsonb_array_elements(v_templates)
  loop
    insert into private.skeleton_template_cache(route, template, refreshed_at)
    values (v_item->>'route', v_item->'template', now())
    on conflict (route) do update
      set template = excluded.template, refreshed_at = excluded.refreshed_at;
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$function$
;
delete from private.skeleton_template_cache where route in ('/dashboard/content/service','/dashboard/content/product');
select private.refresh_skeleton_templates();