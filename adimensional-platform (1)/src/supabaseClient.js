import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.error(
    'Faltan las variables VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. ' +
    'Crea un archivo .env basado en .env.example (o configúralas en Netlify → Site settings → Environment variables).'
  );
}

export const supabase = createClient(url, anonKey);

// Nombres de los buckets de Storage (deben existir y ser públicos en tu proyecto)
export const BUCKETS = {
  artistPhotos: 'artist-photos',
  releaseCovers: 'release-covers',
  discoGallery: 'disco-gallery',
  radioshowImages: 'radioshow-images',
  eventImages: 'event-images',
  merchImages: 'merch-images',
  donationAssets: 'donation-assets',
};

// Sube un archivo a un bucket y devuelve la URL pública
export async function uploadImage(bucket, file) {
  if (!file) return null;
  const ext = file.name.split('.').pop();
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: false });
  if (error) throw error;
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}
