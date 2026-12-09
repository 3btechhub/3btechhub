drop policy if exists media_insert on public.media;
create policy media_insert on public.media for insert to authenticated
with check (
  (kind='icon' and private.has_permission('customization.manage'))
  or (kind in ('photo','video') and (private.has_permission('media.upload') or private.has_permission('media.manage')))
);
drop policy if exists media_update on public.media;
create policy media_update on public.media for update to authenticated
using ((kind='icon' and private.has_permission('customization.manage')) or private.has_permission('media.manage') or created_by=(select auth.uid()))
with check ((kind='icon' and private.has_permission('customization.manage')) or private.has_permission('media.manage') or created_by=(select auth.uid()));
drop policy if exists media_delete on public.media;
create policy media_delete on public.media for delete to authenticated
using ((kind='icon' and private.has_permission('customization.manage')) or private.has_permission('media.manage') or created_by=(select auth.uid()));
drop policy if exists settings_insert on public.site_settings;
drop policy if exists settings_update on public.site_settings;
create policy settings_insert on public.site_settings for insert to authenticated
with check (private.has_permission('setting.manage') or (setting_key like 'icon:%' and private.has_permission('customization.manage')));
create policy settings_update on public.site_settings for update to authenticated
using (private.has_permission('setting.manage') or (setting_key like 'icon:%' and private.has_permission('customization.manage')))
with check (private.has_permission('setting.manage') or (setting_key like 'icon:%' and private.has_permission('customization.manage')));
create or replace function private.guard_owner_role_assignment()
returns trigger language plpgsql security definer set search_path=''
as $$
declare role_name text; old_role_name text; account_email text; target_user uuid;
begin
 if tg_op='DELETE' then target_user:=old.user_id;select r.name into role_name from public.roles r where r.id=old.role_id;
 else target_user:=new.user_id;select r.name into role_name from public.roles r where r.id=new.role_id;end if;
 if tg_op='UPDATE' then select r.name into old_role_name from public.roles r where r.id=old.role_id;end if;
 select lower(u.email) into account_email from auth.users u where u.id=target_user;
 if role_name='Owner' and account_email is distinct from '3btechhub@gmail.com' then raise exception 'The permanent Owner role is reserved for the configured owner account.';end if;
 if tg_op='DELETE' and role_name='Owner' and account_email='3btechhub@gmail.com' then raise exception 'The permanent Owner assignment cannot be removed.';end if;
 if tg_op='UPDATE' and old_role_name='Owner' and account_email='3btechhub@gmail.com' and new.role_id<>old.role_id then raise exception 'The permanent Owner assignment cannot be changed.';end if;
 if tg_op='DELETE' then return old;end if;return new;
end;
$$;
