export default function CrudTable({ columns, rows, onEdit, onDuplicate, onTogglePublish, onDelete, onMove }) {
  if (rows.length === 0) return <div className="empty">No hay registros todavía.</div>;

  return (
    <table className="crud-table">
      <thead>
        <tr>
          <th></th>
          {columns.map((c) => <th key={c.key}>{c.label}</th>)}
          <th style={{ textAlign: 'right' }}>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={row.id}>
            <td style={{ width: 60 }}>
              {onMove && (
                <div style={{ display: 'flex', gap: 4 }}>
                  <button className="btn btn-icon btn-sm" onClick={() => onMove(row, i, -1)} title="Subir">↑</button>
                  <button className="btn btn-icon btn-sm" onClick={() => onMove(row, i, 1)} title="Bajar">↓</button>
                </div>
              )}
            </td>
            {columns.map((c) => (
              <td key={c.key}>
                {c.type === 'image' ? (
                  row[c.key] ? <img src={row[c.key]} className="row-thumb" alt="" /> : <div className="row-thumb" />
                ) : c.type === 'status' ? (
                  <span className={'badge ' + (row[c.key] ? 'badge-lime' : 'badge-mut')}>
                    {row[c.key] ? 'Publicado' : 'Oculto'}
                  </span>
                ) : c.type === 'tags' ? (
                  (row[c.key] || []).join(', ')
                ) : c.render ? (
                  c.render(row)
                ) : (
                  row[c.key]
                )}
              </td>
            ))}
            <td>
              <div className="row-actions" style={{ justifyContent: 'flex-end' }}>
                <button className="btn btn-sm" onClick={() => onEdit(row)}>Editar</button>
                {onDuplicate && <button className="btn btn-sm" onClick={() => onDuplicate(row)}>Duplicar</button>}
                {onTogglePublish && (
                  <button className="btn btn-sm" onClick={() => onTogglePublish(row)}>
                    {row.is_published ? 'Ocultar' : 'Publicar'}
                  </button>
                )}
                <button className="btn btn-sm btn-danger" onClick={() => onDelete(row)}>Eliminar</button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
