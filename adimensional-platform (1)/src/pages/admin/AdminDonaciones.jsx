import { useEffect, useState } from 'react';
import { supabase } from '../../supabaseClient';
import ImageUploader from '../../components/ui/ImageUploader';

export default function AdminDonaciones() {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from('donation_settings').select('*').eq('id', 1).single().then(({ data }) => setSettings(data));
  }, []);

  function set(key, val) { setSettings({ ...settings, [key]: val }); }

  function updateButton(i, key, val) {
    const buttons = settings.buttons.slice();
    buttons[i] = { ...buttons[i], [key]: val };
    set('buttons', buttons);
  }
  function addButton() { set('buttons', [...(settings.buttons || []), { label: '', url: '' }]); }
  function removeButton(i) { set('buttons', settings.buttons.filter((_, idx) => idx !== i)); }

  async function save() {
    setSaving(true);
    try {
      const { id, ...values } = settings;
      const { error } = await supabase.from('donation_settings').update(values).eq('id', 1);
      if (error) throw error;
      alert('Guardado ✓');
    } catch (err) {
      alert('Error al guardar: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!settings) return <p style={{ color: 'var(--mut)' }}>Cargando…</p>;

  return (
    <div style={{ maxWidth: 640 }}>
      <h2 className="distort" style={{ fontSize: '2rem', marginBottom: '1.6rem' }}>Donaciones</h2>

      <div className="field">
        <label>Título</label>
        <input className="input" value={settings.headline || ''} onChange={(e) => set('headline', e.target.value)} />
      </div>
      <div className="field">
        <label>Texto</label>
        <textarea className="textarea" value={settings.body_text || ''} onChange={(e) => set('body_text', e.target.value)} />
      </div>

      <div className="field-row">
        <div className="field">
          <label>Link de PayPal</label>
          <input className="input" value={settings.paypal_url || ''} onChange={(e) => set('paypal_url', e.target.value)} />
        </div>
        <div className="field">
          <label>Link de Flow</label>
          <input className="input" value={settings.flow_url || ''} onChange={(e) => set('flow_url', e.target.value)} />
        </div>
      </div>
      <div className="field-row">
        <div className="field">
          <label>Link de Mercado Pago</label>
          <input className="input" value={settings.mercadopago_url || ''} onChange={(e) => set('mercadopago_url', e.target.value)} />
        </div>
        <div className="field">
          <label>Dirección de criptomonedas</label>
          <input className="input" value={settings.crypto_address || ''} onChange={(e) => set('crypto_address', e.target.value)} />
        </div>
      </div>

      <ImageUploader bucket="donation-assets" label="Imagen de QR" value={settings.qr_image_url} onChange={(url) => set('qr_image_url', url)} />

      <div className="field">
        <label>Botones personalizados</label>
        {(settings.buttons || []).map((b, i) => (
          <div key={i} className="field-row" style={{ marginBottom: '0.5rem' }}>
            <input className="input" placeholder="Texto del botón" value={b.label} onChange={(e) => updateButton(i, 'label', e.target.value)} />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input className="input" placeholder="URL" value={b.url} onChange={(e) => updateButton(i, 'url', e.target.value)} />
              <button className="icon-btn" onClick={() => removeButton(i)}>✕</button>
            </div>
          </div>
        ))}
        <button className="btn btn-lime" onClick={addButton}>+ Agregar botón</button>
      </div>

      <button className="btn btn-solid" disabled={saving} onClick={save}>{saving ? 'Guardando…' : 'Guardar cambios'}</button>
    </div>
  );
}
