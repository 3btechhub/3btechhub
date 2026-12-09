create or replace function private.protect_permanent_region_language()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_table_name='Region' then
    if old.slug='global' then
      if tg_op='DELETE' then
        raise exception 'The permanent Global Region cannot be deleted.';
      end if;
      if new.slug is distinct from old.slug or new.name is distinct from old.name then
        raise exception 'The permanent Global Region identity cannot be changed.';
      end if;
    end if;
  elsif tg_table_name='Language' then
    if old.code='en' or lower(old.name)='english' then
      if tg_op='DELETE' then
        raise exception 'The permanent English Language cannot be deleted.';
      end if;
      if new.code is distinct from old.code or new.name is distinct from old.name then
        raise exception 'The permanent English Language identity cannot be changed.';
      end if;
    end if;
  end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;
