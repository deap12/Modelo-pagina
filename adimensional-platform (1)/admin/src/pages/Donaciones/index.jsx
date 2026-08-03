import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import ImageUploader from '../../components/ImageUploader';

export default function Donaciones() {
  const [values, setValues] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    supabase.from('donation_settings').select('*').eq('id', 1).single().then(({ data }) => setValues(data));
  }, []);

  function set(name, val) { setValues((v) => ({ ...v, [name]: val })); setSaved(false); }

  function addButton() { set('buttons', [...(values.buttons || []), { label: '', url: '' }]); }
  function updateButton(i, key, val) {
    const copy = [...values.buttons];
    copy[i] = { ...copy[i], [key]: val };
    set('buttons', copy);
  }
  function removeButton(i) { set('buttons', values.buttons.filter((_, idx) => idx !== i)); }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    await supabase.from('donation_settings').update(values).eq('id', 1);
    setSaving(false);
    setSaved(true);
  }

  if (!values) return <div className="spinner">Cargando...</div>;

  return (
    <div>
      <div className="eyebrow">Panel</div>
      <h1 className="distort" style={{ fontSize: '1.8rem' }}>Donaciones</h1>
      <p style={{ fontFamily: "'Space Mono',monospace", fontSize: '0.8rem', color: 'var(--mut)', margin: '0.6rem 0 1.4rem' }}>
        Este contenido se refleja directo en el modal de donaciones del sitio público — sin tocar código.
      </p>

      <form onSubmit={handleSave} style={{ maxWidth: 600 }}>
        <div className="field"><label>Título</label><input value={values.headline || ''} onChange={(e) => set('headline', e.target.value)} /></div>
        <div className="field"><label>Texto</label><textarea value={values.body_text || ''} onChange={(e) => set('body_text', e.target.value)} /></div>

        <div className="field-row">
          <div className="field"><label>Link PayPal</label><input value={values.paypal_url || ''} onChange={(e) => set('paypal_url', e.target.value)} /></div>
          <div className="field"><label>Link Flow</label><input value={values.flow_url || ''} onChange={(e) => set('flow_url', e.target.value)} /></div>
        </div>
        <div className="field-row">
          <div className="field"><label>Link Mercado Pago</label><input value={values.mercadopago_url || ''} onChange={(e) => set('mercadopago_url', e.target.value)} /></div>
          <div className="field"><label>Dirección cripto</label><input value={values.crypto_address || ''} onChange={(e) => set('crypto_address', e.target.value)} /></div>
        </div>

        <ImageUploader label="Imagen QR" bucket="donation-assets" value={values.qr_image_url} onChange={(v) => set('qr_image_url', v)} />

        <div className="field">
          <label>Botones personalizados</label>
          {(values.buttons || []).map((b, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2.2rem', gap: '0.6rem', marginBottom: '0.5rem' }}>
              <input placeholder="Texto del botón" value={b.label} onChange={(e) => updateButton(i, 'label', e.target.value)} />
              <input placeholder="URL" value={b.url} onChange={(e) => updateButton(i, 'url', e.target.value)} />
              <button type="button" className="btn btn-sm btn-danger" onClick={() => removeButton(i)}>✕</button>
            </div>
          ))}
          <button type="button" className="btn btn-sm" onClick={addButton}>+ Agregar botón</button>
        </div>

        {saved && <p style={{ color: 'var(--lime)', fontFamily: "'Space Mono',monospace", fontSize: '0.8rem', marginBottom: '0.8rem' }}>Guardado ✓</p>}
        <button type="submit" className="btn btn-lime" disabled={saving}>{saving ? 'Guardando...' : 'Guardar cambios'}</button>
      </form>
    </div>
  );
}
