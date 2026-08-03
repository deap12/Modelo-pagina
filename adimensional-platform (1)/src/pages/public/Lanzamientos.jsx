import { useEffect, useState } from 'react';
import { supabase } from '../../supabaseClient';

export default function Lanzamientos() {
  const [releases, setReleases] = useState([]);

  useEffect(() => {
    supabase.from('releases').select('*, artists(stage_name)').eq('is_published', true).order('release_date', { ascending: false })
      .then(({ data }) => setReleases(data || []));
  }, []);

  return (
    <section style={{ padding: '3rem 5vw 5rem', position: 'relative', zIndex: 1 }}>
      <p className="eyebrow">Lanzamientos</p>
      <h2 className="distort" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>Nueva música</h2>
      <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.8rem', color: 'var(--mut)', marginTop: '0.4rem', marginBottom: '2rem' }}>
        Álbumes, EPs, LPs y edits de los artistas que han pasado por Adimensional.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.4rem' }}>
        {releases.map((r) => (
          <div key={r.id} className="table-wrap" style={{ padding: '1.2rem' }}>
            <div className="grain c-cobalt" style={{ aspectRatio: '1/1', borderRadius: 8, marginBottom: '0.7rem', position: 'relative', backgroundImage: r.cover_url ? `url(${r.cover_url})` : undefined, backgroundSize: 'cover' }}>
              <span style={{ position: 'absolute', top: '0.5rem', left: '0.5rem', background: 'var(--void)', color: 'var(--cream)', fontFamily: 'Space Mono, monospace', fontSize: '0.62rem', padding: '0.2rem 0.5rem', borderRadius: 4 }}>{r.release_type}</span>
            </div>
            <h4 style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '1.05rem' }}>{r.title}</h4>
            <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.7rem', color: 'var(--mut)' }}>{r.artists?.stage_name || 'V.A.'} · {r.release_date?.slice(0, 4)}</p>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.7rem', flexWrap: 'wrap' }}>
              {r.streaming_links?.soundcloud && <a className="btn" href={r.streaming_links.soundcloud} target="_blank" rel="noopener noreferrer">SoundCloud</a>}
              {r.streaming_links?.bandcamp && <a className="btn" href={r.streaming_links.bandcamp} target="_blank" rel="noopener noreferrer">Bandcamp</a>}
            </div>
          </div>
        ))}
      </div>
      {releases.length === 0 && <p style={{ color: 'var(--mut)' }}>Aún no hay lanzamientos publicados.</p>}
    </section>
  );
}
