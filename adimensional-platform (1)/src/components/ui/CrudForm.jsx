import { useState } from 'react';
import ImageUploader from './ImageUploader';
import GalleryUploader from './GalleryUploader';

/**
 * Formulario genérico: recibe un array de `fields` (ver src/config/entities.js)
 * y un objeto `value`, y renderiza el input correcto para cada tipo de campo.
 */
export default function CrudForm({ fields, value, onChange, artists = [] }) {
  function set(key, v) {
    onChange({ ...value, [key]: v });
  }

  return (
    <div>
      {fields.map((f) => {
        const v = value[f.key];
        switch (f.type) {
          case 'image':
            return <ImageUploader key={f.key} bucket={f.bucket} label={f.label} value={v} onChange={(url) => set(f.key, url)} />;
          case 'gallery':
            return <GalleryUploader key={f.key} bucket={f.bucket} label={f.label} value={v || []} onChange={(arr) => set(f.key, arr)} />;
          case 'textarea':
            return (
              <div className="field" key={f.key}>
                <label>{f.label}</label>
                <textarea className="textarea" value={v || ''} onChange={(e) => set(f.key, e.target.value)} />
              </div>
            );
          case 'select':
            return (
              <div className="field" key={f.key}>
                <label>{f.label}</label>
                <select className="select" value={v || f.options[0]} onChange={(e) => set(f.key, e.target.value)}>
                  {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            );
          case 'checkbox':
            return (
              <div className="field" key={f.key} style={{ flexDirection: 'row', alignItems: 'center', gap: '0.6rem' }}>
                <input type="checkbox" checked={!!v} onChange={(e) => set(f.key, e.target.checked)} />
                <label style={{ marginBottom: 0 }}>{f.label}</label>
              </div>
            );
          case 'number':
            return (
              <div className="field" key={f.key}>
                <label>{f.label}</label>
                <input className="input" type="number" value={v ?? ''} onChange={(e) => set(f.key, e.target.value === '' ? null : Number(e.target.value))} />
              </div>
            );
          case 'date':
            return (
              <div className="field" key={f.key}>
                <label>{f.label}</label>
                <input className="input" type="date" value={v || ''} onChange={(e) => set(f.key, e.target.value)} />
              </div>
            );
          case 'tags':
            return (
              <div className="field" key={f.key}>
                <label>{f.label}</label>
                <input
                  className="input"
                  value={Array.isArray(v) ? v.join(', ') : ''}
                  onChange={(e) => set(f.key, e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
                />
              </div>
            );
          case 'artist-select':
            return (
              <div className="field" key={f.key}>
                <label>{f.label}</label>
                <select className="select" value={v || ''} onChange={(e) => set(f.key, e.target.value || null)}>
                  <option value="">— Sin asignar —</option>
                  {artists.map((a) => <option key={a.id} value={a.id}>{a.stage_name}</option>)}
                </select>
              </div>
            );
          case 'ticket-tiers':
            return <TicketTiersField key={f.key} label={f.label} value={v || []} onChange={(arr) => set(f.key, arr)} />;
          default:
            return (
              <div className="field" key={f.key}>
                <label>{f.label}{f.required && ' *'}</label>
                <input className="input" value={v || ''} onChange={(e) => set(f.key, e.target.value)} />
              </div>
            );
        }
      })}
    </div>
  );
}

function TicketTiersField({ label, value, onChange }) {
  function update(i, k, val) {
    const copy = value.slice();
    copy[i] = { ...copy[i], [k]: val };
    onChange(copy);
  }
  function add() { onChange([...value, { name: '', price: 0 }]); }
  function remove(i) { onChange(value.filter((_, idx) => idx !== i)); }

  return (
    <div className="field">
      <label>{label}</label>
      {value.map((t, i) => (
        <div key={i} className="field-row" style={{ marginBottom: '0.5rem' }}>
          <input className="input" placeholder="Ej: Preventa" value={t.name} onChange={(e) => update(i, 'name', e.target.value)} />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input className="input" type="number" placeholder="Precio" value={t.price} onChange={(e) => update(i, 'price', Number(e.target.value))} />
            <button className="icon-btn" onClick={() => remove(i)}>✕</button>
          </div>
        </div>
      ))}
      <button className="btn btn-lime" type="button" onClick={add}>+ Agregar tipo de entrada</button>
    </div>
  );
}
