import { useEffect, useState } from 'react';
import { supabase } from '../../supabaseClient';

export default function Donaciones() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    supabase.from('donation_settings').select('*').eq('id', 1).single().then(({ data }) => setSettings(data));
  }, []);

  if (!settings) return <section style={{ padding: '6rem 5vw' }}><p style={{ color: 'var(--mut)' }}>Cargando…</p></section>;

  const buttons = [
    settings.paypal_url && { label: 'PayPal', url: settings.paypal_url },
    settings.flow_url && { label: 'Flow', url: settings.flow_url },
    settings.mercadopago_url && { label: 'Mercado Pago', url: settings.mercadopago_url },
    ...(settings.buttons || []),
  ].filter(Boolean);

  return (
    <section style={{ padding: '4rem 5vw 6rem', display: 'flex', justifyContent: 'center' }}>
      <div className="table-wrap" style={{ padding: '2.4rem', maxWidth: 480, width: '100%', textAlign: 'center' }}>
        <h2 className="distort" style={{ fontSize: '1.8rem', color: 'var(--mustard)', marginBottom: '0.9rem' }}>{settings.headline || 'Apoya a Adimensional'}</h2>
        {settings.body_text && (
          <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.82rem', color: 'var(--mut)', lineHeight: 1.7, marginBottom: '1.6rem' }}>{settings.body_text}</p>
        )}

        {settings.qr_image_url && (
          <img src={settings.qr_image_url} alt="Código QR" style={{ width: 180, height: 180, objectFit: 'contain', margin: '0 auto 1.6rem', borderRadius: 8, background: 'var(--void)' }} />
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          {buttons.map((b, i) => (
            <a key={i} href={b.url} target="_blank" rel="noopener noreferrer" className="btn btn-solid">{b.label}</a>
          ))}
          {settings.crypto_address && (
            <div style={{ marginTop: '0.6rem', fontFamily: 'Space Mono, monospace', fontSize: '0.72rem', color: 'var(--mut)', wordBreak: 'break-all' }}>
              Cripto: {settings.crypto_address}
            </div>
          )}
        </div>

        {buttons.length === 0 && !settings.crypto_address && (
          <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.78rem', color: 'var(--mut)' }}>Los métodos de donación se están configurando.</p>
        )}
      </div>
    </section>
  );
}
