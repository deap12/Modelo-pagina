import CrudPage from '../../components/CrudPage';

const config = {
  table: 'artists',
  titleSingular: 'Artista',
  titlePlural: 'Artistas',
  orderBy: { column: 'sort_order', ascending: true },
  searchKeys: ['stage_name', 'real_name'],
  columns: [
    { key: 'photo_url', label: '', type: 'image' },
    { key: 'stage_name', label: 'Nombre artístico' },
    { key: 'instagram', label: 'Instagram' },
    { key: 'is_published', label: 'Estado', type: 'status' },
  ],
  fields: [
    { name: 'photo_url', label: 'Fotografía', type: 'image', bucket: 'artist-photos' },
    { name: 'stage_name', label: 'Nombre artístico', type: 'text', required: true },
    { name: 'real_name', label: 'Nombre real', type: 'text' },
    { name: 'bio', label: 'Biografía', type: 'textarea' },
    { name: 'instagram', label: 'Instagram (usuario, sin @)', type: 'text' },
    { name: 'soundcloud', label: 'SoundCloud (URL)', type: 'text' },
    { name: 'bandcamp', label: 'Bandcamp (URL)', type: 'text' },
    { name: 'spotify', label: 'Spotify (URL)', type: 'text' },
    { name: 'youtube', label: 'YouTube (URL)', type: 'text' },
    { name: 'website', label: 'Sitio web', type: 'text' },
    { name: 'is_published', label: 'Publicado en el sitio', type: 'boolean', default: true },
  ],
};

export default function Artistas() {
  return <CrudPage config={config} />;
}
