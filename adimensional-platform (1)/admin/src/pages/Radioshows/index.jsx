import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import CrudPage from '../../components/CrudPage';

export default function Radioshows() {
  const [artists, setArtists] = useState(null);

  useEffect(() => {
    supabase.from('artists').select('id, stage_name').order('stage_name').then(({ data }) => setArtists(data || []));
  }, []);

  if (artists === null) return <div className="spinner">Cargando...</div>;

  const artistMap = Object.fromEntries(artists.map((a) => [a.id, a.stage_name]));
  const artistOptions = artists.map((a) => ({ value: a.id, label: a.stage_name }));

  const config = {
    table: 'radioshows',
    titleSingular: 'Radio Show',
    titlePlural: 'Radioshows',
    orderBy: { column: 'show_date', ascending: false },
    searchKeys: ['title'],
    columns: [
      { key: 'image_url', label: '', type: 'image' },
      { key: 'title', label: 'Título' },
      { key: 'artist_id', label: 'Artista', render: (row) => artistMap[row.artist_id] || '—' },
      { key: 'show_date', label: 'Fecha' },
      { key: 'is_published', label: 'Estado', type: 'status' },
    ],
    fields: [
      { name: 'image_url', label: 'Imagen', type: 'image', bucket: 'radioshow-images' },
      { name: 'title', label: 'Título', type: 'text', required: true },
      { name: 'artist_id', label: 'Artista', type: 'select', options: artistOptions },
      { name: 'show_date', label: 'Fecha', type: 'date' },
      { name: 'duration', label: 'Duración (ej: 58:12)', type: 'text' },
      { name: 'description', label: 'Descripción', type: 'textarea' },
      { name: 'soundcloud_url', label: 'Link de SoundCloud', type: 'text' },
      { name: 'youtube_url', label: 'Link de YouTube', type: 'text' },
      { name: 'tags', label: 'Tags', type: 'tags' },
      { name: 'is_published', label: 'Publicado', type: 'boolean', default: true },
    ],
  };

  return <CrudPage config={config} />;
}
