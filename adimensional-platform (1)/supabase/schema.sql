-- ============================================================================
-- ADIMENSIONAL — ESQUEMA DE BASE DE DATOS PARA SUPABASE
-- ============================================================================
-- CÓMO USAR ESTE ARCHIVO:
-- 1. Entra a tu proyecto en https://supabase.com/dashboard
-- 2. Ve a "SQL Editor" (menú lateral)
-- 3. Pega TODO este archivo y presiona "Run"
-- 4. Ve a "Authentication" → crea tu primer usuario admin (ver instrucciones al final)
-- ============================================================================

-- Extensión para generar IDs únicos
create extension if not exists "uuid-ossp";

-- ============================================================================
-- TABLA: admins
-- Vincula un usuario de Supabase Auth con permisos de administrador.
-- ============================================================================
create table admins (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz default now()
);

-- ============================================================================
-- TABLA: artists (Artistas)
-- ============================================================================
create table artists (
  id uuid primary key default uuid_generate_v4(),
  stage_name text not null,
  real_name text,
  bio text,
  photo_url text,
  instagram text,
  soundcloud text,
  bandcamp text,
  spotify text,
  youtube text,
  website text,
  is_published boolean default true,
  sort_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================================
-- TABLA: releases (Lanzamientos — catálogo oficial del sello)
-- ============================================================================
create type release_type as enum ('LP','EP','Album','Single','Edit','Compilation','Release');

create table releases (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  artist_id uuid references artists(id) on delete set null,
  catalog_number text,           -- ej: ADM001
  release_date date,
  release_type release_type not null default 'Release',
  genres text[] default '{}',
  description text,
  credits text,
  label text default 'Adimensional',
  cover_url text,
  streaming_links jsonb default '{}',   -- { spotify: "", soundcloud: "", youtube: "", bandcamp: "" }
  is_published boolean default true,
  sort_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================================
-- TABLA: discos (Tienda física — SKUs de un lanzamiento: vinilo, CD, cassette)
-- ============================================================================
create type disco_format as enum ('Vinilo','CD','Cassette');
create type disco_status as enum ('Disponible','Agotado','Próximamente');

create table discos (
  id uuid primary key default uuid_generate_v4(),
  release_id uuid references releases(id) on delete cascade,
  format disco_format not null,
  internal_code text,
  price numeric(10,2),
  stock int default 0,
  status disco_status not null default 'Próximamente',
  -- galería específica del disco físico
  back_cover_url text,
  vinyl_photo_url text,
  side_a_url text,
  side_b_url text,
  booklet_url text,
  gallery_urls text[] default '{}',     -- imágenes promocionales adicionales
  is_published boolean default true,
  sort_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- El estado se ajusta automáticamente según el stock
create or replace function sync_disco_status() returns trigger as $$
begin
  if new.stock <= 0 then
    new.status := 'Agotado';
  elsif new.status = 'Agotado' and new.stock > 0 then
    new.status := 'Disponible';
  end if;
  return new;
end;
$$ language plpgsql;

create trigger trg_sync_disco_status
before insert or update of stock on discos
for each row execute function sync_disco_status();

-- ============================================================================
-- TABLA: tracks (Tracklist de cada lanzamiento)
-- ============================================================================
create table tracks (
  id uuid primary key default uuid_generate_v4(),
  release_id uuid references releases(id) on delete cascade,
  track_number int not null,
  name text not null,
  duration text,              -- formato "mm:ss"
  authors text,
  remix text,
  featuring text,
  youtube_url text,
  soundcloud_url text,
  sort_order int default 0
);

-- ============================================================================
-- TABLA: radioshows
-- ============================================================================
create table radioshows (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  artist_id uuid references artists(id) on delete set null,
  image_url text,
  show_date date,
  description text,
  duration text,
  soundcloud_url text,
  youtube_url text,
  tags text[] default '{}',
  is_published boolean default true,
  sort_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================================
-- TABLA: events (Eventos)
-- ============================================================================
create type event_status as enum ('Próximamente','Finalizado');

create table events (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  image_url text,
  event_date date,
  venue text,
  city text,
  description text,
  lineup_artist_ids uuid[] default '{}',
  ticket_tiers jsonb default '[]',   -- [{ name: "Preventa", price: 10000 }, ...]
  map_url text,
  status event_status not null default 'Próximamente',
  is_published boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================================
-- TABLA: merch_products (Merchandising)
-- ============================================================================
create table merch_products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  images text[] default '{}',
  price numeric(10,2),
  stock int default 0,
  description text,
  category text,
  sizes text[] default '{}',
  colors text[] default '{}',
  is_available boolean default true,
  is_published boolean default true,
  sort_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================================
-- TABLA: donation_settings (Configuración de donaciones — fila única)
-- ============================================================================
create table donation_settings (
  id int primary key default 1,
  headline text default 'Apoya a Adimensional',
  body_text text,
  paypal_url text,
  flow_url text,
  mercadopago_url text,
  crypto_address text,
  qr_image_url text,
  buttons jsonb default '[]',   -- [{ label: "PayPal", url: "..." }]
  constraint single_row check (id = 1)
);
insert into donation_settings (id) values (1);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Público: solo lectura de contenido publicado.
-- Admin (usuario autenticado presente en tabla admins): control total.
-- ============================================================================
alter table artists enable row level security;
alter table releases enable row level security;
alter table discos enable row level security;
alter table tracks enable row level security;
alter table radioshows enable row level security;
alter table events enable row level security;
alter table merch_products enable row level security;
alter table donation_settings enable row level security;
alter table admins enable row level security;

-- Función auxiliar: ¿el usuario autenticado es admin?
create or replace function is_admin() returns boolean as $$
  select exists (select 1 from admins where id = auth.uid());
$$ language sql stable;

-- Lectura pública de contenido publicado
create policy "public read published artists" on artists for select using (is_published = true or is_admin());
create policy "public read published releases" on releases for select using (is_published = true or is_admin());
create policy "public read published discos" on discos for select using (is_published = true or is_admin());
create policy "public read tracks" on tracks for select using (true);
create policy "public read published radioshows" on radioshows for select using (is_published = true or is_admin());
create policy "public read published events" on events for select using (is_published = true or is_admin());
create policy "public read published merch" on merch_products for select using (is_published = true or is_admin());
create policy "public read donation settings" on donation_settings for select using (true);

-- Escritura solo para admins
create policy "admin write artists" on artists for all using (is_admin()) with check (is_admin());
create policy "admin write releases" on releases for all using (is_admin()) with check (is_admin());
create policy "admin write discos" on discos for all using (is_admin()) with check (is_admin());
create policy "admin write tracks" on tracks for all using (is_admin()) with check (is_admin());
create policy "admin write radioshows" on radioshows for all using (is_admin()) with check (is_admin());
create policy "admin write events" on events for all using (is_admin()) with check (is_admin());
create policy "admin write merch" on merch_products for all using (is_admin()) with check (is_admin());
create policy "admin write donation settings" on donation_settings for all using (is_admin()) with check (is_admin());
create policy "admin read admins" on admins for select using (is_admin());

-- ============================================================================
-- STORAGE (imágenes)
-- Crea estos buckets desde el dashboard: Storage → New bucket → marcar "Public"
--   - artist-photos
--   - release-covers
--   - disco-gallery
--   - radioshow-images
--   - event-images
--   - merch-images
--   - donation-assets
-- ============================================================================

-- ============================================================================
-- CÓMO CREAR TU PRIMER USUARIO ADMINISTRADOR:
-- 1. Dashboard de Supabase → Authentication → Users → "Add user" (o Invite)
-- 2. Crea el usuario con tu email y una contraseña.
-- 3. Copia el UUID que se generó para ese usuario.
-- 4. Vuelve al SQL Editor y ejecuta (reemplazando el UUID y tu nombre):
--
--    insert into admins (id, full_name) values ('PEGA-AQUI-EL-UUID', 'Tu Nombre');
--
-- Con eso, ese usuario ya puede iniciar sesión en /admin con control total.
-- ============================================================================
