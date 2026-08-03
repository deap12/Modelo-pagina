import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import CrudTable from '../../components/CrudTable';
import Modal from '../../components/Modal';
import ImageUploader from '../../components/ImageUploader';

const RELEASE_TYPES = ['LP', 'EP', 'Album', 'Single', 'Edit', 'Compilation', 'Release'];
const emptyRelease = {
  title: '', artist_id: '', catalog_number: '', release_date: '', release_type: 'Release',
  genres: [], description: '', credits: '', label: 'Adimensional', cover_url: '',
  streaming_links: { spotify: '', soundcloud: '', youtube: '', bandcamp: '' }, is_published: true,
};

export default function Releases() {
  const [rows, setRows] = useState([]);
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [tracks, setTracks] = useState([]);

  async function load() {
    setLoading(true);
    const [{ data: releases }, { data: artistsData }] = await Promise.all([
      supabase.from('releases').select('*').order('release_date', { ascending: false }),
      supabase.from('artists').select('id, stage_name').order('stage_name'),
    ]);
    setRows(releases || []);
    setArtists(artistsData || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const artistMap = Object.fromEntries(artists.map((a) => [a.id, a.stage_name]));

  async function openEdit(row) {
    setEditing(row);
    const { data } = await supabase.from('tracks').select('*').eq('release_id', row.id).order('track_number');
    setTracks(data && data.length ? data : [{ track_number: 1, name: '', duration: '', authors: '', remix: '', featuring: '', youtube_url: '', soundcloud_url: '' }]);
  }

  function openNew() {
    setEditing({ ...emptyRelease });
    setTracks([{ track_number: 1, name: '', duration: '', authors: '', remix: '', featuring: '', youtube_url: '', soundcloud_url: '' }]);
  }

  async function handleSave(values) {
    let releaseId = editing.id;
    if (releaseId) {
      await supabase.from('releases').update(values).eq('id', releaseId);
    } else {
      const { data, error } = await supabase.from('releases').insert([values]).select().single();
      if (error) throw error;
      releaseId = data.id;
    }
    // Reemplaza el tracklist completo (simple y consistente)
    await supabase.from('tracks').delete().eq('release_id', releaseId);
    const validTracks = tracks.filter((t) => t.name?.trim());
    if (validTracks.length) {
      await supabase.from('tracks').insert(
        validTracks.map((t, i) => ({ ...t, release_id: releaseId, track_number: i + 1 }))
      );
    }
    setEditing(null);
    await load();
  }

  async function handleDelete(row) {
    if (!confirm(`¿Eliminar el lanzamiento "${row.title}"? También se eliminará su tracklist.`)) return;
    await supabase.from('releases').delete().eq('id', row.id);
    await load();
  }

  async function handleTogglePublish(row) {
    await supabase.from('releases').update({ is_published: !row.is_published }).eq('id', row.id);
    await load();
  }

  async function handleDuplicate(row) {
    const copy = { ...row };
    delete copy.id; delete copy.created_at; delete copy.updated_at;
    copy.is_published = false;
    copy.title = copy.title + ' (copia)';
    await supabase.from('releases').insert([copy]);
    await load();
  }

  return (
    <div>
      <div className="eyebrow">Panel</div>
      <h1 className="distort" style={{ fontSize: '1.8rem' }}>Lanzamientos</h1>
      <div className="page-toolbar">
        <div />
        <button className="btn btn-lime" onClick={openNew}>+ Nuevo Lanzamiento</button>
      </div>

      {loading ? (
        <div className="spinner">Cargando...</div>
      ) : (
        <CrudTable
          columns={[
            { key: 'cover_url', label: '', type: 'image' },
            { key: 'title', label: 'Título' },
            { key: 'artist_id', label: 'Artista', render: (row) => artistMap[row.artist_id] || '—' },
            { key: 'catalog_number', label: 'Catálogo' },
            { key: 'release_type', label: 'Tipo' },
            { key: 'is_published', label: 'Estado', type: 'status' },
          ]}
          rows={rows}
          onEdit={openEdit}
          onDuplicate={handleDuplicate}
          onTogglePublish={handleTogglePublish}
          onDelete={handleDelete}
        />
      )}

      {editing && (
        <ReleaseForm
          initial={editing}
          artists={artists}
          tracks={tracks}
          setTracks={setTracks}
          onCancel={() => setEditing(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

function ReleaseForm({ initial, artists, tracks, setTracks, onCancel, onSave }) {
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  function set(name, val) { setValues((v) => ({ ...v, [name]: val })); }
  function setStreaming(key, val) { setValues((v) => ({ ...v, streaming_links: { ...v.streaming_links, [key]: val } })); }

  function addTrack() {
    setTracks([...tracks, { track_number: tracks.length + 1, name: '', duration: '', authors: '', remix: '', featuring: '', youtube_url: '', soundcloud_url: '' }]);
  }
  function updateTrack(i, key, val) {
    const copy = [...tracks];
    copy[i] = { ...copy[i], [key]: val };
    setTracks(copy);
  }
  function removeTrack(i) { setTracks(tracks.filter((_, idx) => idx !== i)); }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSave(values);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={initial.id ? 'Editar Lanzamiento' : 'Nuevo Lanzamiento'} onClose={onCancel} wide>
      <form onSubmit={submit}>
        <ImageUploader label="Portada" bucket="release-covers" value={values.cover_url} onChange={(v) => set('cover_url', v)} />

        <div className="field-row">
          <div className="field"><label>Título *</label><input required value={values.title} onChange={(e) => set('title', e.target.value)} /></div>
          <div className="field">
            <label>Artista</label>
            <select value={values.artist_id || ''} onChange={(e) => set('artist_id', e.target.value)}>
              <option value="">—</option>
              {artists.map((a) => <option key={a.id} value={a.id}>{a.stage_name}</option>)}
            </select>
          </div>
        </div>

        <div className="field-row">
          <div className="field"><label>N° de catálogo (ej: ADM001)</label><input value={values.catalog_number || ''} onChange={(e) => set('catalog_number', e.target.value)} /></div>
          <div className="field"><label>Fecha de lanzamiento</label><input type="date" value={values.release_date || ''} onChange={(e) => set('release_date', e.target.value)} /></div>
          <div className="field">
            <label>Tipo</label>
            <select value={values.release_type} onChange={(e) => set('release_type', e.target.value)}>
              {RELEASE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div className="field"><label>Géneros (separados por coma)</label>
          <input value={(values.genres || []).join(', ')} onChange={(e) => set('genres', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))} />
        </div>
        <div className="field"><label>Descripción</label><textarea value={values.description || ''} onChange={(e) => set('description', e.target.value)} /></div>
        <div className="field"><label>Créditos</label><textarea value={values.credits || ''} onChange={(e) => set('credits', e.target.value)} /></div>
        <div className="field"><label>Sello</label><input value={values.label} onChange={(e) => set('label', e.target.value)} /></div>

        <div className="field">
          <label>Links de streaming</label>
          <div className="field-row">
            <input placeholder="Spotify" value={values.streaming_links.spotify} onChange={(e) => setStreaming('spotify', e.target.value)} />
            <input placeholder="SoundCloud" value={values.streaming_links.soundcloud} onChange={(e) => setStreaming('soundcloud', e.target.value)} />
            <input placeholder="YouTube" value={values.streaming_links.youtube} onChange={(e) => setStreaming('youtube', e.target.value)} />
            <input placeholder="Bandcamp" value={values.streaming_links.bandcamp} onChange={(e) => setStreaming('bandcamp', e.target.value)} />
          </div>
        </div>

        <div className="field">
          <label>Tracklist</label>
          {tracks.map((t, i) => (
            <div key={i} style={{ border: '1px solid var(--line)', borderRadius: 8, padding: '0.7rem', marginBottom: '0.6rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2rem 1fr 5rem 2.2rem', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', fontFamily: "'Space Mono',monospace", fontSize: '0.75rem', color: 'var(--mut)' }}>{i + 1}</div>
                <input placeholder="Nombre del track" value={t.name} onChange={(e) => updateTrack(i, 'name', e.target.value)} />
                <input placeholder="mm:ss" value={t.duration} onChange={(e) => updateTrack(i, 'duration', e.target.value)} />
                <button type="button" className="btn btn-sm btn-danger" onClick={() => removeTrack(i)}>✕</button>
              </div>
              <div className="field-row">
                <input placeholder="Autores" value={t.authors} onChange={(e) => updateTrack(i, 'authors', e.target.value)} />
                <input placeholder="Remix (opcional)" value={t.remix} onChange={(e) => updateTrack(i, 'remix', e.target.value)} />
                <input placeholder="Featuring (opcional)" value={t.featuring} onChange={(e) => updateTrack(i, 'featuring', e.target.value)} />
              </div>
              <div className="field-row" style={{ marginTop: '0.5rem' }}>
                <input placeholder="Link YouTube (opcional)" value={t.youtube_url} onChange={(e) => updateTrack(i, 'youtube_url', e.target.value)} />
                <input placeholder="Link SoundCloud (opcional)" value={t.soundcloud_url} onChange={(e) => updateTrack(i, 'soundcloud_url', e.target.value)} />
              </div>
            </div>
          ))}
          <button type="button" className="btn btn-sm" onClick={addTrack}>+ Agregar pista</button>
        </div>

        <div className="checkbox-row" style={{ margin: '1rem 0' }}>
          <input type="checkbox" id="rel-pub" checked={values.is_published} onChange={(e) => set('is_published', e.target.checked)} />
          <label htmlFor="rel-pub" style={{ marginBottom: 0, textTransform: 'none' }}>Publicado en el sitio</label>
        </div>

        {error && <p className="error-text">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onCancel}>Cancelar</button>
          <button type="submit" className="btn btn-lime" disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
  );
}
