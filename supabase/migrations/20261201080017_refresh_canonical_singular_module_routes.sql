create or replace function private.refresh_skeleton_templates()
returns integer language plpgsql security definer set search_path to ''
as $function$
declare
 v_count integer:=0;
 v_route text;
 v_routes text[]:=array[
  '/home/overview','/home/list','/home/detail','/account/login','/account/profile',
  '/dashboard/general/overview','/dashboard/general/audit','/dashboard/general/media',
  '/dashboard/general/icon','/dashboard/general/region','/dashboard/general/language',
  '/dashboard/general/theme','/dashboard/general/setting','/dashboard/content/service',
  '/dashboard/content/product','/dashboard/content/workshop','/dashboard/content/technician',
  '/dashboard/content/gallery','/dashboard/administration/user',
  '/dashboard/administration/role','/dashboard/administration/permission'
 ];
 v_layout text;
 v_template jsonb;
begin
 delete from private.skeleton_template_cache where not (route=any(v_routes));
 foreach v_route in array v_routes loop
  v_layout:=case
   when v_route like '%login' or v_route like '%profile' then 'form'
   when v_route like '%overview' then 'grid'
   when v_route like '%audit' then 'list'
   when v_route like '%dashboard%' then 'editor-list'
   else 'stack' end;
  v_template:=jsonb_build_object('layout',v_layout,'blocks',
   case when v_layout='form' then jsonb_build_array(jsonb_build_object('type','heading'),jsonb_build_object('type','field'),jsonb_build_object('type','action'))
   when v_layout='grid' then jsonb_build_array(jsonb_build_object('type','heading'),jsonb_build_object('type','nav'),jsonb_build_object('type','metric'))
   when v_layout='list' then jsonb_build_array(jsonb_build_object('type','heading'),jsonb_build_object('type','filter'),jsonb_build_object('type','list-row'))
   when v_layout='editor-list' then jsonb_build_array(jsonb_build_object('type','heading'),jsonb_build_object('type','field'),jsonb_build_object('type','visibility'),jsonb_build_object('type','action'),jsonb_build_object('type','list'))
   else jsonb_build_array(jsonb_build_object('type','hero'),jsonb_build_object('type','section'),jsonb_build_object('type','section')) end);
  insert into private.skeleton_template_cache(route,template,refreshed_at)
  values(v_route,v_template,now())
  on conflict(route) do update set template=excluded.template,refreshed_at=excluded.refreshed_at;
  v_count:=v_count+1;
 end loop;
 return v_count;
end
$function$;
select private.refresh_skeleton_templates();