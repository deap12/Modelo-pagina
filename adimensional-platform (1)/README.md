# Adimensional — Plataforma completa (sitio público + panel de administración)

Un solo proyecto React: el sitio público (`/`, `/discos`, `/artistas`, etc.) y el panel
privado (`/admin`) comparten la misma base de datos Supabase. Todo lo que se crea en el
panel aparece automáticamente en el sitio público — no hay contenido escrito a mano en el código.

## 1. Configurar Supabase (una sola vez)

1. Entra a tu proyecto en supabase.com/dashboard.
2. **SQL Editor** → pega el contenido de `supabase/schema.sql` → **Run**.
3. **Storage** → crea estos 7 buckets, marcando **Public bucket**:
   `artist-photos`, `release-covers`, `disco-gallery`, `radioshow-images`,
   `event-images`, `merch-images`, `donation-assets`.
4. **Authentication → Users → Add user** → crea tu usuario (email + contraseña).
5. Copia el UUID de ese usuario.
6. **SQL Editor** → ejecuta (con tu UUID real):
   ```sql
   insert into admins (id, full_name) values ('TU-UUID-AQUI', 'Tu Nombre');
   ```

## 2. Configurar este proyecto

1. Copia `.env.example` como `.env`.
2. En Supabase → **Project Settings → API**, copia:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public key** → `VITE_SUPABASE_ANON_KEY`
   - (Nunca la "service_role key" — esa es secreta.)

## 3. Probar en tu computador

```bash
npm install
npm run dev
```

- Sitio público: `http://localhost:5173/`
- Panel admin: `http://localhost:5173/admin/login`

## 4. Publicar en Netlify

**Desde un repositorio Git (recomendado):**
1. Sube esta carpeta a un repositorio (GitHub/GitLab).
2. Netlify → **Add new site → Import an existing project** → conecta el repo.
3. Build command: `npm run build` — Publish directory: `dist` (ya configurado en `netlify.toml`).
4. **Site settings → Environment variables** → agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
5. Deploy.

**Manual:** `npm install && npm run build`, luego arrastra la carpeta `dist/` a app.netlify.com/drop.

## Estructura

```
src/
  components/
    public/     → Nav, Footer, PlayerBar, CartDrawer, AmoebaBackground, PublicLayout
    admin/      → AdminLayout (sidebar del panel)
    ui/         → Modal, DataTable, CrudForm, ImageUploader, GalleryUploader, TracklistEditor
  contexts/     → AuthContext, CartContext, PlayerContext (reproductor persistente entre páginas)
  hooks/        → useCrud (motor CRUD reutilizable contra Supabase)
  config/       → entities.js (define columnas/campos de Artistas, Radioshows, Eventos, Merch)
  pages/
    public/     → Home, RadioShows, Artistas, ArtistDetail, Lanzamientos, Discos, DiscoDetail, Eventos, Merchandising, Donaciones
    admin/      → Login, Dashboard, AdminDiscos, AdminLanzamientos, AdminGeneric, AdminDonaciones, AdminConfiguracion
```

Los módulos **Artistas, Radioshows, Eventos y Merchandising** del panel usan un mismo motor genérico
(`AdminGeneric` + `entities.js`) — agregar un campo nuevo a cualquiera de ellos es editar un array en
`config/entities.js`, no escribir una pantalla nueva.

**Discos** y **Lanzamientos** tienen pantallas propias porque manejan relaciones (un lanzamiento
tiene muchos discos/formatos físicos) y tracklist ilimitado.

## Seguridad

- Solo se usa la **anon key** (segura de exponer). La protección real la hace Supabase vía
  Row Level Security: solo los usuarios en la tabla `admins` pueden escribir datos.
- Agregar nuevos administradores se hace desde el dashboard de Supabase, no desde la app —
  por diseño, para no manejar una clave privada en el navegador.
