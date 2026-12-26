create table if not exists public.translation_usage (
  usage_date date not null default current_date,
  ip_hash text not null,
  characters_used integer not null default 0 check (characters_used >= 0),
  updated_at timestamptz not null default now(),
  primary key (usage_date, ip_hash)
);
alter table public.translation_usage enable row level security;
revoke all on public.translation_usage from anon, authenticated;
grant all on public.translation_usage to service_role;

create or replace function public.consume_translation_quota(p_ip_hash text, p_characters integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare accepted boolean;
begin
  if p_characters < 1 or p_characters > 500 then return false; end if;
  insert into public.translation_usage (usage_date, ip_hash, characters_used)
  values (current_date, p_ip_hash, p_characters)
  on conflict (usage_date, ip_hash)
  do update set characters_used = translation_usage.characters_used + excluded.characters_used,
                updated_at = now()
  where translation_usage.characters_used + excluded.characters_used <= 5000
  returning true into accepted;
  return coalesce(accepted, false);
end;
$$;
revoke all on function public.consume_translation_quota(text, integer) from public, anon, authenticated;
grant execute on function public.consume_translation_quota(text, integer) to service_role;