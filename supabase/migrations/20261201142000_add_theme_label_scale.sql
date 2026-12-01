update public."Theme"
set configuration=jsonb_set(jsonb_set(configuration,'{light,typographyScale,label}','"14px"'::jsonb,true),'{dark,typographyScale,label}','"14px"'::jsonb,true),
updated_at=now()
where name in ('Classic','Modern');