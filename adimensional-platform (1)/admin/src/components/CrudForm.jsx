import { useState } from 'react';
import ImageUploader from './ImageUploader';

/**
 * Formulario genérico. `fields` define qué inputs mostrar y cómo.
 * Tipos soportados: text, textarea, number, date, boolean, select, tags, image, images
 */
export default function CrudForm({ fields, initialValues, onCancel, onSubmit, submitLabel = 'Guardar' }) {
  const [values, setValues] = useState(() => {
    const base = {};
    fields.forEach((f) => {
      base[f.name] = initialValues?.[f.name] ?? f.default ?? (f.type === 'tags' ? [] : f.type === 'boolean' ? false : '');
    });
    return base;
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  function setField(name, val) {
    setValues((v) => ({ ...v, [name]: val }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err.message || 'Ocurrió un error al guardar.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {fields.map((f) => {
        if (f.type === 'image') {
          return (
            <ImageUploader
              key={f.name}
              label={f.label}
              bucket={f.bucket}
              value={values[f.name]}
              onChange={(v) => setField(f.name, v)}
            />
          );
        }
        if (f.type === 'images') {
          return (
            <ImageUploader
              key={f.name}
              label={f.label}
              bucket={f.bucket}
              multiple
              value={values[f.name]}
              onChange={(v) => setField(f.name, v)}
            />
          );
        }
        if (f.type === 'boolean') {
          return (
            <div className="field checkbox-row" key={f.name}>
              <input
                type="checkbox"
                id={f.name}
                checked={!!values[f.name]}
                onChange={(e) => setField(f.name, e.target.checked)}
              />
              <label htmlFor={f.name} style={{ marginBottom: 0, textTransform: 'none', fontSize: '0.85rem' }}>{f.label}</label>
            </div>
          );
        }
        if (f.type === 'select') {
          return (
            <div className="field" key={f.name}>
              <label>{f.label}</label>
              <select value={values[f.name] || ''} onChange={(e) => setField(f.name, e.target.value)}>
                {!f.required && <option value="">—</option>}
                {f.options.map((op) => {
                  const val = typeof op === 'object' ? op.value : op;
                  const lbl = typeof op === 'object' ? op.label : op;
                  return <option key={val} value={val}>{lbl}</option>;
                })}
              </select>
            </div>
          );
        }
        if (f.type === 'textarea') {
          return (
            <div className="field" key={f.name}>
              <label>{f.label}</label>
              <textarea value={values[f.name] || ''} onChange={(e) => setField(f.name, e.target.value)} />
            </div>
          );
        }
        if (f.type === 'tags') {
          return (
            <div className="field" key={f.name}>
              <label>{f.label} (separados por coma)</label>
              <input
                type="text"
                value={Array.isArray(values[f.name]) ? values[f.name].join(', ') : ''}
                onChange={(e) => setField(f.name, e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
              />
            </div>
          );
        }
        return (
          <div className="field" key={f.name}>
            <label>{f.label}{f.required ? ' *' : ''}</label>
            <input
              type={f.type || 'text'}
              required={f.required}
              value={values[f.name] ?? ''}
              onChange={(e) => setField(f.name, f.type === 'number' ? e.target.valueAsNumber : e.target.value)}
            />
          </div>
        );
      })}
      {error && <p className="error-text">{error}</p>}
      <div className="modal-actions">
        <button type="button" className="btn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="btn btn-lime" disabled={saving}>{saving ? 'Guardando...' : submitLabel}</button>
      </div>
    </form>
  );
}
