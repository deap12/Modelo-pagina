import { useEffect, useState } from 'react';
import { supabase } from '../../supabaseClient';
import { useCart } from '../../contexts/CartContext';

export default function Eventos() {
  const [upcoming, setUpcoming] = useState([]);
  const [past, setPast] = useState([]);
  const { addItem } = useCart();

  useEffect(() => {
    supabase.from('events').select('*').eq('is_published', true).eq('status', 'Próximamente').order('event_date')
      .then(({ data }) => setUpcoming(data || []));
    supabase.from('events').select('*').eq('is_published', true).eq('status', 'Finalizado').order('event_date', { ascending: false })
      .then(({ data }) => setPast(data || []));
  }, []);

  return (
    <section style={{ padding: '3rem 5vw 5rem' }}>
      <p className="eyebrow">Eventos</p>
      <h2 className="distort" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', marginBottom: '2rem' }}>Próximos eventos</h2>

      {upcoming.length === 0 && <p style={{ color: 'var(--mut)', fontFamily: 'Space Mono, monospace', fontSize: '0.85rem' }}>No hay eventos próximos por ahora.</p>}

      {upcoming.map((ev) => (
        <div key={ev.id} className="table-wrap" style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '2rem', padding: '1.8rem', marginBottom: '2rem' }}>
          <div className="grain c-indigo" style={{ aspectRatio: '3/4', borderRadius: 10, backgroundImage: ev.image_url ? `url(${ev.image_url})` : undefined, backgroundSize: 'cover' }} />
          <div>
            <h3 style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '1.6rem', marginBottom: '0.8rem' }}>{ev.title}</h3>
            <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.85rem', color: 'var(--mut)', lineHeight: 2 }}>
              <b style={{ color: 'var(--cream)' }}>Fecha:</b> {ev.event_date}<br />
              <b style={{ color: 'var(--cream)' }}>Lugar:</b> {ev.venue}{ev.city ? `, ${ev.city}` : ''}
            </div>
            {ev.description && <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.82rem', color: 'var(--mut)', marginTop: '0.8rem', maxWidth: 520 }}>{ev.description}</p>}
            {ev.map_url && <a href={ev.map_url} target="_blank" rel="noopener noreferrer" className="btn" style={{ display: 'inline-block', marginTop: '0.8rem' }}>Ver mapa</a>}

            {(ev.ticket_tiers || []).length > 0 && (
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.4rem', flexWrap: 'wrap' }}>
                {ev.ticket_tiers.map((t, i) => (
                  <div key={i} style={{ border: '1px solid var(--line)', borderRadius: 8, padding: '0.9rem 1.1rem', flex: 1, minWidth: 160 }}>
                    <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.68rem', color: 'var(--mut)', textTransform: 'uppercase' }}>{t.name}</div>
                    <div style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '1.3rem', color: 'var(--lime)', margin: '0.3rem 0 0.7rem' }}>${Number(t.price).toLocaleString('es-CL')}</div>
                    <button className="btn btn-solid" onClick={() => addItem({ name: `Entrada ${t.name} · ${ev.title}`, price: Number(t.price) || 0 })}>Comprar</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}

      {past.length > 0 && (
        <>
          <h3 className="distort" style={{ fontSize: '1.8rem', margin: '3rem 0 1.4rem' }}>Histórico</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
            {past.map((ev) => (
              <div key={ev.id} className="grain c-cobalt" style={{
                aspectRatio: '3/4', borderRadius: 8, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '0.8rem',
                backgroundImage: ev.image_url ? `url(${ev.image_url})` : undefined, backgroundSize: 'cover',
              }}>
                <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.68rem', background: 'rgba(10,10,10,0.55)', padding: '0.3rem 0.5rem', borderRadius: 4 }}>
                  {ev.title} · {ev.event_date}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
