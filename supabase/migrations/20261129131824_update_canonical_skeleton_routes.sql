delete from private.skeleton_template_cache where route in ('/dashboard/content/service','/dashboard/content/product');
insert into private.skeleton_template_cache(route,template,refreshed_at) values
('/dashboard/content/what-we-do','{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}'::jsonb,now()),
('/dashboard/content/related-products','{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}'::jsonb,now()),
('/dashboard/content/our-services','{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}'::jsonb,now()),
('/dashboard/content/our-products','{"layout":"editor-list","blocks":[{"type":"heading"},{"type":"field"},{"type":"field"},{"type":"field"},{"type":"visibility"},{"type":"action"},{"type":"list"}]}'::jsonb,now())
on conflict(route) do update set template=excluded.template,refreshed_at=excluded.refreshed_at;