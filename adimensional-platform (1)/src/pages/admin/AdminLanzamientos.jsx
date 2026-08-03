import { useState } from 'react';
import { useCrud } from '../../hooks/useCrud';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import ImageUploader from '../../components/ui/ImageUploader';
import TracklistEditor from '../../components/ui/TracklistEditor';

const RELEASE_TYPES = ['LP', 'EP', 'Album', 'Single', 'Edit', 'Compilation', 'Release'];
const DEFAULTS = {
  title: '', artist_id: null, catalog_number: '', release_date: '', release_type: 'Release',
  genres: [], description: '', credits: '', label: 'Adimensional', cover_url: '',
  streaming_links: { spotify: '', soundcloud: '', youtube: '', bandcamp: '' },
  is_published: true, sort_order: 0,
};

export default function AdminLanzamientos() {
  const { rows, loading, create, update, remove, duplicate, togglePublish } = useCrud('releases', { select: '*, artists(stage_name)' });
  const { rows: artists } = useCrud('artists', { select: 'id, stage_name', orderBy: 'stage_name' });
  const [editing, setEditing] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [saving, setSaving] = useState(false);

  async function loadTracks(releaseId) {
    if (!releaseId) { setTracks([]); return; }
    const { data } = await import('../../supabaseClient').then(m => m.supabase
      .from('tracks').select('*').eq('release_id', releaseId).order('track_number'));
    setTracks(data || []);
  }

  function openNew() { setEditing({ ...DEFAULTS }); setTracks([]); }
  async function openEdit(row) { setEditing({ ...row }); await loadTracks(row.id); }
  function close() { setEditing(null); setTracks([]); }

  async function save() {
    setSaving(true);
    try {
      const { id, artists: _a, ...values } = editing;
      const { supabase } = await import('../../supabaseClient');
      let releaseId = id;
      if (id) await update(id, values);
      else {
        const created = await create(values);
        releaseId = created.id;
      }
      // Reemplaza el tracklist completo (simple y confiable para listas cortas)
      await supabase.from('tracks').delete().eq('release_id', releaseId);
      if (tracks.length) {
        await supabase.from('tracks').insert(tracks.map((t, i) => ({ ...t, release_id: releaseId, track_number: i + 1 })));
      }
      close();
    } catch (err) {
      alert('Error al guardar: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.6rem' }}>
        <h2 className="distort" style={{ fontSize: '2rem' }}>Lanzamientos</h2>
        <button className="btn btn-solid" onClick={openNew}>+ Nuevo lanzamiento</button>
      </div>

      {loading ? <p style={{ color: 'var(--mut)' }}>Cargando…</p> : (
        <DataTable
          rows={rows}
          columns={[
            { key: 'title', label: 'Título' },
            { key: 'artist', label: 'Artista', render: (r) => r.artists?.stage_name || '—' },
            { key: 'catalog_number', label: 'Catálogo' },
            { key: 'release_type', label: 'Tipo' },
            { key: 'release_date', label: 'Fecha' },
          ]}
          onEdit={openEdit}
          onDuplicate={duplicate}
          onTogglePublish={(row) => togglePublish(row.id, row.is_published)}
          onDelete={(row) => remove(row.id)}
        />
      )}

      {editing && (
        <Modal title={editing.id ? 'Editar lanzamiento' : 'Nuevo lanzamiento'} onClose={close} wide>
          <ImageUploader bucket="release-covers" label="Portada" value={editing.cover_url} onChange={(url) => setEditing({ ...editing, cover_url: url })} />
          <div className="field">
            <label>Nombre del lanzamiento *</label>
            <input className="input" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
          </div>
          <div className="field-row">
            <div className="field">
              <label>Artista</label>
              <select className="select" value={editing.artist_id || ''} onChange={(e) => setEditing({ ...editing, artist_id: e.target.value || null })}>
                <option value="">— Sin asignar —</option>
                {artists.map((a) => <option key={a.id} value={a.id}>{a.stage_name}</option>)}
              </select>
            </div>
            <div className="field">
              <label>N° de catálogo (ej: ADM001)</label>
              <input className="input" value={editing.catalog_number || ''} onChange={(e) => setEditing({ ...editing, catalog_number: e.target.value })} />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label>Fecha de lanzamiento</label>
              <input className="input" type="date" value={editing.release_date || ''} onChange={(e) => setEditing({ ...editing, release_date: e.target.value })} />
            </div>
            <div className="field">
              <label>Tipo</label>
              <select className="select" value={editing.release_type} onChange={(e) => setEditing({ ...editing, release_type: e.target.value })}>
                {RELEASE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="field">
            <label>Géneros (separados por coma)</label>
            <input className="input" value={(editing.genres || []).join(', ')} onChange={(e) => setEditing({ ...editing, genres: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />
          </div>
          <div className="field">
            <label>Descripción</label>
            <textarea className="textarea" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          </div>
          <div className="field">
            <label>Créditos</label>
            <textarea className="textarea" value={editing.credits || ''} onChange={(e) => setEditing({ ...editing, credits: e.target.value })} />
          </div>
          <div className="field">
            <label>Sello</label>
            <input className="input" value={editing.label || 'Adimensional'} onChange={(e) => setEditing({ ...editing, label: e.target.value })} />
          </div>
          <div className="field">
            <label>Links de streaming</label>
            <div className="field-row">
              <input className="input" placeholder="Spotify" value={editing.streaming_links?.spotify || ''}
                onChange={(e) => setEditing({ ...editing, streaming_links: { ...editing.streaming_links, spotify: e.target.value } })} />
              <input className="input" placeholder="SoundCloud" value={editing.streaming_links?.soundcloud || ''}
                onChange={(e) => setEditing({ ...editing, streaming_links: { ...editing.streaming_links, soundcloud: e.target.value } })} />
            </div>
            <div className="field-row" style={{ marginTop: '0.5rem' }}>
              <input className="input" placeholder="YouTube" value={editing.streaming_links?.youtube || ''}
                onChange={(e) => setEditing({ ...editing, streaming_links: { ...editing.streaming_links, youtube: e.target.value } })} />
              <input className="input" placeholder="Bandcamp" value={editing.streaming_links?.bandcamp || ''}
                onChange={(e) => setEditing({ ...editing, streaming_links: { ...editing.streaming_links, bandcamp: e.target.value } })} />
            </div>
          </div>

          <TracklistEditor tracks={tracks} onChange={setTracks} />

          <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
            <button className="btn btn-solid" disabled={saving} onClick={save}>{saving ? 'Guardando…' : 'Guardar'}</button>
            <button className="btn" onClick={close}>Cancelar</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
