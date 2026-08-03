# Adimensional — Panel de administración

## 1. Configurar Supabase (una sola vez)

1. Entra a tu proyecto en supabase.com/dashboard.
2. Ve a **SQL Editor** → pega el contenido de `supabase/schema.sql` (está en la carpeta hermana de este proyecto) → **Run**.
3. Ve a **Storage** → crea estos 7 buckets, marcando **Public bucket** en cada uno:
   - `artist-photos`
   - `release-covers`
   - `disco-gallery`
   - `radioshow-images`
   - `event-images`
   - `merch-images`
   - `donation-assets`
4. Ve a **Authentication → Users → Add user** → crea tu usuario (email + contraseña).
5. Copia el UUID de ese usuario (aparece en la lista de usuarios).
6. Vuelve al **SQL Editor** y ejecuta (con tu UUID real):
   ```sql
   insert into admins (id, full_name) values ('TU-UUID-AQUI', 'Tu Nombre');
   ```

## 2. Configurar este proyecto

1. Copia `.env.example` como `.env`.
2. Ve a **Project Settings → API** en Supabase y copia:
   - **Project URL** → pégalo en `VITE_SUPABASE_URL`
   - **anon public key** → pégalo en `VITE_SUPABASE_ANON_KEY`
   - (Nunca copies la "service_role key" aquí — esa es secreta.)

## 3. Probar en tu computador (opcional pero recomendado)

```bash
npm install
npm run dev
```

Abre `http://localhost:5173/admin/login` e inicia sesión con el usuario que creaste.

## 4. Publicar en Netlify

**Opción A — desde un repositorio Git (recomendado):**
1. Sube esta carpeta a un repositorio (GitHub/GitLab).
2. En Netlify: **Add new site → Import an existing project** → conecta el repo.
3. Build command: `npm run build` — Publish directory: `dist` (ya viene configurado en `netlify.toml`).
4. En **Site settings → Environment variables**, agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con los mismos valores de tu `.env`.
5. Deploy.

**Opción B — subida manual:**
1. `npm install && npm run build` (esto genera la carpeta `dist/`).
2. Arrastra la carpeta `dist` a Netlify Drop (app.netlify.com/drop).
   - Nota: con esta opción tendrías que reconstruir y volver a subir cada vez que cambies el código.

## 5. Acceder al panel

Una vez publicado: `https://tu-sitio.netlify.app/admin/login`

## Notas de seguridad

- La app solo usa la **anon key** (pública, segura de exponer). Toda la protección real la hace Supabase mediante Row Level Security: solo los usuarios listados en la tabla `admins` pueden crear/editar/borrar contenido.
- Agregar nuevos administradores se hace desde el dashboard de Supabase (no desde esta app), por diseño — evita tener que manejar una clave privada en el navegador.
