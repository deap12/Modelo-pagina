import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import CrudTable from '../../components/CrudTable';
import Modal from '../../components/Modal';
import ImageUploader from '../../components/ImageUploader';

const emptyEvent = {
  title: '', image_url: '', event_date: '', venue: '', city: '', description: '',
  lineup_artist_ids: [], ticket_tiers: [], map_url: '', status: 'Próximamente', is_published: true,
};

export default function Eventos() {
  const [rows, setRows] = useState([]);
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  async function load() {
    setLoading(true);
    const [{ data: events }, { data: artistsData }] = await Promise.all([
      supabase.from('events').select('*').order('event_date', { ascending: false }),
      supabase.from('artists').select('id, stage_name').order('stage_name'),
    ]);
    setRows(events || []);
    setArtists(artistsData || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const artistMap = Object.fromEntries(artists.map((a) => [a.id, a.stage_name]));

  async function handleSave(values) {
    const payload = { ...values };
    if (editing.id) {
      await supabase.from('events').update(payload).eq('id', editing.id);
    } else {
      await supabase.from('events').insert([payload]);
    }
    setEditing(null);
    await load();
  }

  async function handleDelete(row) {
    if (!confirm(`¿Eliminar el evento "${row.title}"?`)) return;
    await supabase.from('events').delete().eq('id', row.id);
    await load();
  }

  async function handleTogglePublish(row) {
    await supabase.from('events').update({ is_published: !row.is_published }).eq('id', row.id);
    await load();
  }

  return (
    <div>
      <div className="eyebrow">Panel</div>
      <h1 className="distort" style={{ fontSize: '1.8rem' }}>Eventos</h1>
      <div className="page-toolbar">
        <div />
        <button className="btn btn-lime" onClick={() => setEditing({ ...emptyEvent })}>+ Nuevo Evento</button>
      </div>

      {loading ? (
        <div className="spinner">Cargando...</div>
      ) : (
        <CrudTable
          columns={[
            { key: 'image_url', label: '', type: 'image' },
            { key: 'title', label: 'Nombre' },
            { key: 'event_date', label: 'Fecha' },
            { key: 'venue', label: 'Lugar' },
            { key: 'status', label: 'Estado', render: (row) => <span className="badge badge-mut">{row.status}</span> },
            { key: 'is_published', label: 'Visible', type: 'status' },
          ]}
          rows={rows}
          onEdit={setEditing}
          onTogglePublish={handleTogglePublish}
          onDelete={handleDelete}
        />
      )}

      {editing && (
        <EventForm
          initial={editing}
          artists={artists}
          onCancel={() => setEditing(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

function EventForm({ initial, artists, onCancel, onSave }) {
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);

  function set(name, val) { setValues((v) => ({ ...v, [name]: val })); }

  function toggleArtist(id) {
    const has = values.lineup_artist_ids.includes(id);
    set('lineup_artist_ids', has ? values.lineup_artist_ids.filter((x) => x !== id) : [...values.lineup_artist_ids, id]);
  }

  function addTier() { set('ticket_tiers', [...values.ticket_tiers, { name: '', price: 0 }]); }
  function updateTier(i, key, val) {
    const copy = [...values.ticket_tiers];
    copy[i] = { ...copy[i], [key]: val };
    set('ticket_tiers', copy);
  }
  function removeTier(i) { set('ticket_tiers', values.ticket_tiers.filter((_, idx) => idx !== i)); }

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    await onSave(values);
    setSaving(false);
  }

  return (
    <Modal title={initial.id ? 'Editar Evento' : 'Nuevo Evento'} onClose={onCancel} wide>
      <form onSubmit={submit}>
        <ImageUploader label="Imagen / Flyer" bucket="event-images" value={values.image_url} onChange={(v) => set('image_url', v)} />
        <div className="field"><label>Nombre *</label><input required value={values.title} onChange={(e) => set('title', e.target.value)} /></div>
        <div className="field-row">
          <div className="field"><label>Fecha</label><input type="date" value={values.event_date || ''} onChange={(e) => set('event_date', e.target.value)} /></div>
          <div className="field"><label>Lugar</label><input value={values.venue || ''} onChange={(e) => set('venue', e.target.value)} /></div>
          <div className="field"><label>Ciudad</label><input value={values.city || ''} onChange={(e) => set('city', e.target.value)} /></div>
        </div>
        <div className="field"><label>Descripción</label><textarea value={values.description || ''} onChange={(e) => set('description', e.target.value)} /></div>
        <div className="field"><label>Link de mapa (Google Maps)</label><input value={values.map_url || ''} onChange={(e) => set('map_url', e.target.value)} /></div>

        <div className="field">
          <label>Estado</label>
          <select value={values.status} onChange={(e) => set('status', e.target.value)}>
            <option>Próximamente</option>
            <option>Finalizado</option>
          </select>
        </div>

        <div className="field">
          <label>Lineup</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {artists.map((a) => (
              <label key={a.id} className="checkbox-row" style={{ border: '1px solid var(--line)', borderRadius: 100, padding: '0.3rem 0.7rem' }}>
                <input type="checkbox" checked={values.lineup_artist_ids.includes(a.id)} onChange={() => toggleArtist(a.id)} />
                {a.stage_name}
              </label>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Entradas (nombre y precio)</label>
          {values.ticket_tiers.map((t, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2.2rem', gap: '0.6rem', marginBottom: '0.5rem' }}>
              <input placeholder="Preventa" value={t.name} onChange={(e) => updateTier(i, 'name', e.target.value)} />
              <input type="number" placeholder="Precio" value={t.price} onChange={(e) => updateTier(i, 'price', Number(e.target.value))} />
              <button type="button" className="btn btn-sm btn-danger" onClick={() => removeTier(i)}>✕</button>
            </div>
          ))}
          <button type="button" className="btn btn-sm" onClick={addTier}>+ Agregar nivel de entrada</button>
        </div>

        <div className="checkbox-row" style={{ marginBottom: '1rem' }}>
          <input type="checkbox" id="ev-pub" checked={values.is_published} onChange={(e) => set('is_published', e.target.checked)} />
          <label htmlFor="ev-pub" style={{ marginBottom: 0, textTransform: 'none' }}>Publicado en el sitio</label>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn" onClick={onCancel}>Cancelar</button>
          <button type="submit" className="btn btn-lime" disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</button>
        </div>
      </form>
    </Modal>
  );
}
