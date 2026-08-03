import { useEffect, useState, useMemo } from 'react';
import { supabase } from '../lib/supabaseClient';
import CrudTable from './CrudTable';
import CrudForm from './CrudForm';
import Modal from './Modal';

export default function CrudPage({ config }) {
  const { table, titleSingular, titlePlural, columns, fields, searchKeys, orderBy } = config;
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null); // null = cerrado, {} = nuevo, {...} = editar
  const [err, setErr] = useState(null);

  async function load() {
    setLoading(true);
    let query = supabase.from(table).select('*');
    if (orderBy) query = query.order(orderBy.column, { ascending: orderBy.ascending });
    const { data, error } = await query;
    if (error) setErr(error.message);
    else setRows(data || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []); // eslint-disable-line

  const filtered = useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter((r) => (searchKeys || []).some((k) => (r[k] || '').toString().toLowerCase().includes(q)));
  }, [rows, search, searchKeys]);

  async function handleSave(values) {
    if (editing?.id) {
      const { error } = await supabase.from(table).update(values).eq('id', editing.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from(table).insert([values]);
      if (error) throw error;
    }
    setEditing(null);
    await load();
  }

  async function handleDuplicate(row) {
    const copy = { ...row };
    delete copy.id;
    delete copy.created_at;
    delete copy.updated_at;
    copy.is_published = false;
    const { error } = await supabase.from(table).insert([copy]);
    if (!error) await load();
  }

  async function handleTogglePublish(row) {
    const { error } = await supabase.from(table).update({ is_published: !row.is_published }).eq('id', row.id);
    if (!error) await load();
  }

  async function handleDelete(row) {
    if (!confirm(`¿Eliminar "${row[searchKeys?.[0]] || 'este registro'}"? Esta acción no se puede deshacer.`)) return;
    const { error } = await supabase.from(table).delete().eq('id', row.id);
    if (!error) await load();
  }

  async function handleMove(row, index, dir) {
    const target = rows[index + dir];
    if (!target) return;
    const a = row.sort_order ?? index;
    const b = target.sort_order ?? index + dir;
    await supabase.from(table).update({ sort_order: b }).eq('id', row.id);
    await supabase.from(table).update({ sort_order: a }).eq('id', target.id);
    await load();
  }

  return (
    <div>
      <div className="eyebrow">Panel</div>
      <h1 className="distort" style={{ fontSize: '1.8rem' }}>{titlePlural}</h1>

      <div className="page-toolbar">
        <input
          type="search"
          placeholder={`Buscar ${titlePlural.toLowerCase()}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-lime" onClick={() => setEditing({})}>+ Nuevo {titleSingular}</button>
      </div>

      {loading ? (
        <div className="spinner">Cargando...</div>
      ) : err ? (
        <p className="error-text">{err}</p>
      ) : (
        <CrudTable
          columns={columns}
          rows={filtered}
          onEdit={setEditing}
          onDuplicate={handleDuplicate}
          onTogglePublish={config.hasPublish === false ? null : handleTogglePublish}
          onDelete={handleDelete}
          onMove={orderBy?.column === 'sort_order' ? handleMove : null}
        />
      )}

      {editing !== null && (
        <Modal title={editing.id ? `Editar ${titleSingular}` : `Nuevo ${titleSingular}`} onClose={() => setEditing(null)}>
          <CrudForm
            fields={fields}
            initialValues={editing}
            onCancel={() => setEditing(null)}
            onSubmit={handleSave}
          />
        </Modal>
      )}
    </div>
  );
}
