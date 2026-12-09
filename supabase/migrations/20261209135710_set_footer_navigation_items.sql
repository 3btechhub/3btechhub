update public.site_settings
set setting_value = 'home,account,navigation', updated_at = now()
where setting_key = 'navigation';
