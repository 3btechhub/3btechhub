-- Mirror the 16 additional table records in the Notion Supabase > Table database.
-- Existing public.service, public.role and public.region tables and their data are preserved.
-- Field names follow the Notion Fields records; Checklist fields are stored as text arrays.
-- No junction tables are introduced.

create table if not exists public.brand (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand_logo_url text,
  brand_title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.color (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  hex_code text,
  color_mode text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.file (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  file_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.footer (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  content text,
  "order" text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  "order" text,
  image_url text,
  video_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.header (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  content text,
  "order" text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.icon (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  icon_url text,
  code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.image (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  image_url text,
  alt_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.language (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  code text,
  locale text,
  direction text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.navigation (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  link text,
  section text,
  "order" text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notification (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  message text,
  status text,
  region text[] not null default '{}'::text[],
  role text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  slug text,
  region text[] not null default '{}'::text[],
  role text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.technician (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  skill text,
  email text,
  phone text,
  region text[] not null default '{}'::text[],
  role text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.theme (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  color_mode text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.video (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  video_url text,
  thumbnail_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workshop (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  location text,
  map text,
  region text[] not null default '{}'::text[],
  role text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Keep the new tables protected until their View Access Role / Data Flow rules
-- are explicitly defined in Notion. RLS enabled with no policies is default-deny.
alter table public.brand enable row level security;
alter table public.color enable row level security;
alter table public.file enable row level security;
alter table public.footer enable row level security;
alter table public.gallery enable row level security;
alter table public.header enable row level security;
alter table public.icon enable row level security;
alter table public.image enable row level security;
alter table public.language enable row level security;
alter table public.navigation enable row level security;
alter table public.notification enable row level security;
alter table public.product enable row level security;
alter table public.technician enable row level security;
alter table public.theme enable row level security;
alter table public.video enable row level security;
alter table public.workshop enable row level security;
