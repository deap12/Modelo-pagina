import { useState } from 'react';
import { useCrud } from '../../hooks/useCrud';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import GalleryUploader from '../../components/ui/GalleryUploader';

const FORMATS = ['Vinilo', 'CD', 'Cassette'];
const DEFAULTS = {
  release_id: '', format: 'Vinilo', internal_code: '', price: null, stock: 0,
  status: 'Próximamente', gallery_urls: [], is_published: true, sort_order: 0,
};

export default function AdminDiscos() {
  const { rows, loading, create, update, remove, duplicate, togglePublish } = useCrud('discos', { select: '*, releases(title, cover_url, artists(stage_name))' });
  const { rows: releases } = useCrud('releases', { select: 'id, title', orderBy: 'title' });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  function openNew() { setEditing({ ...DEFAULTS }); }
  function openEdit(row) { setEditing({ ...row }); }
  function close() { setEditing(null); }

  async function save() {
    if (!editing.release_id) { alert('Debes seleccionar a qué lanzamiento pertenece este disco.'); return; }
    setSaving(true);
    try {
      const { id, releases: _r, ...values } = editing;
      if (id) await update(id, values);
      else await create(values);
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
        <h2 className="distort" style={{ fontSize: '2rem' }}>Discos</h2>
        <button className="btn btn-solid" onClick={openNew}>+ Nuevo disco</button>
      </div>
      <p style={{ color: 'var(--mut)', fontSize: '0.82rem', marginBottom: '1.2rem', maxWidth: 640 }}>
        Cada "disco" es un formato físico (vinilo, CD o cassette) de un lanzamiento ya cargado en <b>Lanzamientos</b>.
        Si el lanzamiento no existe aún, créalo primero ahí.
      </p>

      {loading ? <p style={{ color: 'var(--mut)' }}>Cargando…</p> : (
        <DataTable
          rows={rows}
          columns={[
            { key: 'title', label: 'Lanzamiento', render: (r) => r.releases?.title || '—' },
            { key: 'artist', label: 'Artista', render: (r) => r.releases?.artists?.stage_name || '—' },
            { key: 'format', label: 'Formato' },
            { key: 'price', label: 'Precio' },
            { key: 'stock', label: 'Stock' },
            { key: 'status', label: 'Estado' },
          ]}
          onEdit={openEdit}
          onDuplicate={duplicate}
          onTogglePublish={(row) => togglePublish(row.id, row.is_published)}
          onDelete={(row) => remove(row.id)}
        />
      )}

      {editing && (
        <Modal title={editing.id ? 'Editar disco' : 'Nuevo disco'} onClose={close} wide>
          <div className="field">
            <label>Lanzamiento *</label>
            <select className="select" value={editing.release_id || ''} onChange={(e) => setEditing({ ...editing, release_id: e.target.value })}>
              <option value="">— Selecciona un lanzamiento —</option>
              {releases.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
            </select>
          </div>
          <div className="field-row">
            <div className="field">
              <label>Formato</label>
              <select className="select" value={editing.format} onChange={(e) => setEditing({ ...editing, format: e.target.value })}>
                {FORMATS.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Código interno (opcional)</label>
              <input className="input" value={editing.internal_code || ''} onChange={(e) => setEditing({ ...editing, internal_code: e.target.value })} />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label>Precio (CLP, opcional)</label>
              <input className="input" type="number" value={editing.price ?? ''} onChange={(e) => setEditing({ ...editing, price: e.target.value === '' ? null : Number(e.target.value) })} />
            </div>
            <div className="field">
              <label>Cantidad en stock</label>
              <input className="input" type="number" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} />
            </div>
          </div>
          <p style={{ color: 'var(--mut)', fontSize: '0.75rem', marginTop: '-0.6rem', marginBottom: '1rem' }}>
            El estado (Disponible / Agotado) se actualiza solo según el stock. Si llega a 0, se oculta automáticamente de la tienda pública.
          </p>
          <GalleryUploader
            bucket="disco-gallery"
            label="Galería (contraportada, vinilo, lado A/B, booklet, promocionales)"
            value={editing.gallery_urls || []}
            onChange={(arr) => setEditing({ ...editing, gallery_urls: arr })}
          />
          <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
            <button className="btn btn-solid" disabled={saving} onClick={save}>{saving ? 'Guardando…' : 'Guardar'}</button>
            <button className="btn" onClick={close}>Cancelar</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
