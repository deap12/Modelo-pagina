import { useMemo, useState } from 'react';

/**
 * Tabla genérica reutilizable: búsqueda, ordenar, y acciones por fila
 * (editar, duplicar, ocultar/publicar, eliminar). Se usa para todos los
 * módulos de administración.
 */
export default function DataTable({ rows, columns, onEdit, onDuplicate, onTogglePublish, onDelete, searchKeys }) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter((r) =>
      (searchKeys || columns.map((c) => c.key)).some((k) => String(r[k] ?? '').toLowerCase().includes(q))
    );
  }, [rows, search, columns, searchKeys]);

  return (
    <div>
      <div className="toolbar">
        <input
          className="input"
          placeholder="Buscar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.75rem', color: 'var(--mut)' }}>
          {filtered.length} de {rows.length}
        </span>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((c) => <th key={c.key}>{c.label}</th>)}
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id}>
                {columns.map((c) => (
                  <td key={c.key}>{c.render ? c.render(row) : String(row[c.key] ?? '—')}</td>
                ))}
                <td>
                  <span className={`pill ${row.is_published ? 'pill-ok' : 'pill-off'}`}>
                    {row.is_published ? 'Publicado' : 'Oculto'}
                  </span>
                </td>
                <td>
                  <div className="row-actions">
                    <button className="icon-btn" title="Editar" onClick={() => onEdit(row)}>✎</button>
                    {onDuplicate && <button className="icon-btn" title="Duplicar" onClick={() => onDuplicate(row)}>⧉</button>}
                    {onTogglePublish && (
                      <button className="icon-btn" title={row.is_published ? 'Ocultar' : 'Publicar'} onClick={() => onTogglePublish(row)}>
                        {row.is_published ? '🙈' : '👁'}
                      </button>
                    )}
                    <button className="icon-btn" title="Eliminar" onClick={() => { if (confirm('¿Eliminar este registro? Esta acción no se puede deshacer.')) onDelete(row); }}>🗑</button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={columns.length + 2} style={{ textAlign: 'center', color: 'var(--mut)', padding: '2rem' }}>Sin resultados.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
