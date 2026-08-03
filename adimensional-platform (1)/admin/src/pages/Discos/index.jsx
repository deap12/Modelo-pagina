import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import CrudTable from '../../components/CrudTable';
import Modal from '../../components/Modal';
import ImageUploader from '../../components/ImageUploader';

const FORMATS = ['Vinilo', 'CD', 'Cassette'];
const STATUSES = ['Disponible', 'Agotado', 'Próximamente'];
const emptyDisco = {
  release_id: '', format: 'Vinilo', internal_code: '', price: 0, stock: 0, status: 'Próximamente',
  back_cover_url: '', vinyl_photo_url: '', side_a_url: '', side_b_url: '', booklet_url: '', gallery_urls: [],
  is_published: true,
};

export default function Discos() {
  const [rows, setRows] = useState([]);
  const [releases, setReleases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  async function load() {
    setLoading(true);
    const [{ data: discos }, { data: releasesData }] = await Promise.all([
      supabase.from('discos').select('*').order('sort_order'),
      supabase.from('releases').select('id, title, cover_url').order('title'),
    ]);
    setRows(discos || []);
    setReleases(releasesData || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const releaseMap = Object.fromEntries(releases.map((r) => [r.id, r]));

  async function handleSave(values) {
    if (editing.id) {
      await supabase.from('discos').update(values).eq('id', editing.id);
    } else {
      await supabase.from('discos').insert([values]);
    }
    setEditing(null);
    await load();
  }

  async function handleDelete(row) {
    if (!confirm('¿Eliminar este disco?')) return;
    await supabase.from('discos').delete().eq('id', row.id);
    await load();
  }

  async function handleTogglePublish(row) {
    await supabase.from('discos').update({ is_published: !row.is_published }).eq('id', row.id);
    await load();
  }

  async function handleDuplicate(row) {
    const copy = { ...row };
    delete copy.id; delete copy.created_at; delete copy.updated_at;
    copy.is_published = false;
    await supabase.from('discos').insert([copy]);
    await load();
  }

  return (
    <div>
      <div className="eyebrow">Panel</div>
      <h1 className="distort" style={{ fontSize: '1.8rem' }}>Discos</h1>
      <p style={{ fontFamily: "'Space Mono',monospace", fontSize: '0.78rem', color: 'var(--mut)', marginBottom: '0.5rem' }}>
        Cada disco es un formato físico (vinilo, CD o cassette) de un lanzamiento ya creado en "Lanzamientos".
        El estado se actualiza solo según el stock.
      </p>
      <div className="page-toolbar">
        <div />
        <button className="btn btn-lime" onClick={() => setEditing({ ...emptyDisco })} disabled={releases.length === 0}>
          + Nuevo Disco
        </button>
      </div>
      {releases.length === 0 && <p className="error-text">Primero crea un Lanzamiento — cada disco necesita estar vinculado a uno.</p>}

      {loading ? (
        <div className="spinner">Cargando...</div>
      ) : (
        <CrudTable
          columns={[
            { key: 'release_id', label: '', type: 'image', render: (row) => releaseMap[row.release_id]?.cover_url ? <img src={releaseMap[row.release_id].cover_url} className="row-thumb" alt="" /> : <div className="row-thumb" /> },
            { key: 'title', label: 'Lanzamiento', render: (row) => releaseMap[row.release_id]?.title || '—' },
            { key: 'format', label: 'Formato' },
            { key: 'price', label: 'Precio', render: (row) => row.price ? `$${Number(row.price).toLocaleString('es-CL')}` : '—' },
            { key: 'stock', label: 'Stock' },
            { key: 'status', label: 'Estado', render: (row) => <span className="badge badge-mut">{row.status}</span> },
            { key: 'is_published', label: 'Visible', type: 'status' },
          ]}
          rows={rows}
          onEdit={setEditing}
          onDuplicate={handleDuplicate}
          onTogglePublish={handleTogglePublish}
          onDelete={handleDelete}
        />
      )}

      {editing && (
        <DiscoForm initial={editing} releases={releases} onCancel={() => setEditing(null)} onSave={handleSave} />
      )}
    </div>
  );
}

function DiscoForm({ initial, releases, onCancel, onSave }) {
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  function set(name, val) { setValues((v) => ({ ...v, [name]: val })); }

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
    <Modal title={initial.id ? 'Editar Disco' : 'Nuevo Disco'} onClose={onCancel} wide>
      <form onSubmit={submit}>
        <div className="field-row">
          <div className="field">
            <label>Lanzamiento *</label>
            <select required value={values.release_id} onChange={(e) => set('release_id', e.target.value)}>
              <option value="">Selecciona un lanzamiento</option>
              {releases.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Formato</label>
            <select value={values.format} onChange={(e) => set('format', e.target.value)}>
              {FORMATS.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
        </div>

        <div className="field-row">
          <div className="field"><label>Precio (CLP)</label><input type="number" value={values.price} onChange={(e) => set('price', Number(e.target.value))} /></div>
          <div className="field"><label>Stock</label><input type="number" value={values.stock} onChange={(e) => set('stock', Number(e.target.value))} /></div>
          <div className="field"><label>Código interno</label><input value={values.internal_code || ''} onChange={(e) => set('internal_code', e.target.value)} /></div>
        </div>

        <div className="field">
          <label>Estado</label>
          <select value={values.status} onChange={(e) => set('status', e.target.value)}>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <p style={{ fontFamily: "'Space Mono',monospace", fontSize: '0.7rem', color: 'var(--mut)', marginTop: '0.3rem' }}>
            Si el stock llega a 0, se marca "Agotado" automáticamente al guardar.
          </p>
        </div>

        <div className="field-row">
          <ImageUploader label="Contraportada" bucket="disco-gallery" value={values.back_cover_url} onChange={(v) => set('back_cover_url', v)} />
          <ImageUploader label="Foto del vinilo/CD" bucket="disco-gallery" value={values.vinyl_photo_url} onChange={(v) => set('vinyl_photo_url', v)} />
        </div>
        <div className="field-row">
          <ImageUploader label="Lado A" bucket="disco-gallery" value={values.side_a_url} onChange={(v) => set('side_a_url', v)} />
          <ImageUploader label="Lado B" bucket="disco-gallery" value={values.side_b_url} onChange={(v) => set('side_b_url', v)} />
        </div>
        <ImageUploader label="Booklet" bucket="disco-gallery" value={values.booklet_url} onChange={(v) => set('booklet_url', v)} />
        <ImageUploader label="Imágenes promocionales adicionales" bucket="disco-gallery" multiple value={values.gallery_urls} onChange={(v) => set('gallery_urls', v)} />

        <div className="checkbox-row" style={{ margin: '1rem 0' }}>
          <input type="checkbox" id="disco-pub" checked={values.is_published} onChange={(e) => set('is_published', e.target.checked)} />
          <label htmlFor="disco-pub" style={{ marginBottom: 0, textTransform: 'none' }}>Publicado en el sitio</label>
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
