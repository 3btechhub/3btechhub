update public.what_we_do set description=case slug
 when 'buy' then 'Electronics and devices available to buy.'
 when 'sell' then 'Electronics and devices available for sale.'
 when 'repair' then 'Repair and maintenance for supported electronics.'
 when 'install' then 'Setup and installation for supported electronic equipment.'
 else description end
where slug in ('buy','sell','repair','install') and nullif(trim(description),'') is null;

update public.our_services set description=case slug
 when 'television-repair' then 'Repair and maintenance for televisions and related components.'
 when 'phone-repair' then 'Repair and maintenance for phones and related components.'
 when 'satellite-dish-repair' then 'Repair and maintenance for satellite dish and receiver equipment.'
 when 'satellite-dish-installation' then 'Setup and installation of satellite dish equipment.'
 else description end
where slug in ('television-repair','phone-repair','satellite-dish-repair','satellite-dish-installation') and nullif(trim(description),'') is null;