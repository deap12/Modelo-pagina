import { useState } from 'react';
import { useCrud } from '../../hooks/useCrud';
import { entities } from '../../config/entities';
import DataTable from '../../components/ui/DataTable';
import CrudForm from '../../components/ui/CrudForm';
import Modal from '../../components/ui/Modal';

export default function AdminGeneric({ entityKey }) {
  const config = entities[entityKey];
  const { rows, loading, create, update, remove, duplicate, togglePublish } = useCrud(config.table, {
    select: config.select || '*',
    orderBy: config.orderBy,
    ascending: config.ascending ?? true,
  });
  const { rows: artists } = useCrud('artists', { select: 'id, stage_name', orderBy: 'stage_name' });

  const [editing, setEditing] = useState(null); // null = cerrado, {} = nuevo, {...} = editar
  const [saving, setSaving] = useState(false);

  function openNew() { setEditing({ ...config.defaults }); }
  function openEdit(row) { setEditing({ ...row }); }
  function close() { setEditing(null); }

  async function save() {
    setSaving(true);
    try {
      const { id, ...values } = editing;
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
        <h2 className="distort" style={{ fontSize: '2rem' }}>{config.label}</h2>
        <button className="btn btn-solid" onClick={openNew}>+ Nuevo {config.singular}</button>
      </div>

      {loading ? <p style={{ color: 'var(--mut)' }}>Cargando…</p> : (
        <DataTable
          rows={rows}
          columns={config.columns}
          onEdit={openEdit}
          onDuplicate={duplicate}
          onTogglePublish={(row) => togglePublish(row.id, row.is_published)}
          onDelete={(row) => remove(row.id)}
        />
      )}

      {editing && (
        <Modal title={editing.id ? `Editar ${config.singular}` : `Nuevo ${config.singular}`} onClose={close} wide>
          <CrudForm fields={config.fields} value={editing} onChange={setEditing} artists={artists} />
          <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
            <button className="btn btn-solid" disabled={saving} onClick={save}>{saving ? 'Guardando…' : 'Guardar'}</button>
            <button className="btn" onClick={close}>Cancelar</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
