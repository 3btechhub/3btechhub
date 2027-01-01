-- Seed the Region records currently defined in the Notion Region database.
insert into public.region (name, description)
values ('Global', ''), ('Bangladesh', ''), ('Saudi Arabia', '')
on conflict (name) do update set description = excluded.description;
