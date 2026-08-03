import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../supabaseClient';

const FORMATS = ['Vinilo', 'CD', 'Cassette'];

export default function Discos() {
  const [discos, setDiscos] = useState([]);
  const [genres, setGenres] = useState([]);
  const [activeGenres, setActiveGenres] = useState(new Set());
  const [activeFormats, setActiveFormats] = useState(new Set(FORMATS));

  useEffect(() => {
    supabase.from('discos').select('*, releases(title, genres, cover_url, artists(stage_name))')
      .eq('is_published', true).neq('status', 'Agotado')
      .then(({ data }) => {
        setDiscos(data || []);
        const allGenres = new Set();
        (data || []).forEach((d) => (d.releases?.genres || []).forEach((g) => allGenres.add(g)));
        setGenres([...allGenres]);
        setActiveGenres(allGenres);
      });
  }, []);

  function toggleGenre(g) {
    const next = new Set(activeGenres);
    next.has(g) ? next.delete(g) : next.add(g);
    setActiveGenres(next);
  }
  function toggleFormat(f) {
    const next = new Set(activeFormats);
    next.has(f) ? next.delete(f) : next.add(f);
    setActiveFormats(next);
  }

  const filtered = discos.filter((d) =>
    activeFormats.has(d.format) && (d.releases?.genres || []).some((g) => activeGenres.has(g))
  );

  return (
    <section style={{ padding: '3rem 5vw 5rem', position: 'relative', zIndex: 1 }}>
      <p className="eyebrow">Tienda</p>
      <h2 className="distort" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>Discos</h2>
      <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.8rem', color: 'var(--mut)', marginTop: '0.4rem', marginBottom: '2rem' }}>
        Vinilos, CDs y cassettes de nuestro catálogo.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '2.4rem', alignItems: 'start' }}>
        <div className="table-wrap" style={{ padding: '1.3rem', position: 'sticky', top: 90 }}>
          <h4 style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--mut)', marginBottom: '0.9rem' }}>Géneros</h4>
          {genres.map((g) => (
            <label key={g} style={{ display: 'flex', gap: '0.6rem', fontFamily: 'Space Mono, monospace', fontSize: '0.8rem', padding: '0.4rem 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={activeGenres.has(g)} onChange={() => toggleGenre(g)} /> {g}
            </label>
          ))}
          <h4 style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--mut)', margin: '1.4rem 0 0.9rem' }}>Formato</h4>
          {FORMATS.map((f) => (
            <label key={f} style={{ display: 'flex', gap: '0.6rem', fontFamily: 'Space Mono, monospace', fontSize: '0.8rem', padding: '0.4rem 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={activeFormats.has(f)} onChange={() => toggleFormat(f)} /> {f}
            </label>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.4rem' }}>
          {filtered.map((d) => (
            <Link to={`/discos/${d.id}`} key={d.id} className="table-wrap" style={{ padding: '1.2rem', display: 'block' }}>
              <div className="grain c-magenta" style={{ aspectRatio: '1/1', borderRadius: 8, marginBottom: '0.7rem', position: 'relative', backgroundImage: d.releases?.cover_url ? `url(${d.releases.cover_url})` : undefined, backgroundSize: 'cover' }}>
                <span style={{ position: 'absolute', top: '0.5rem', left: '0.5rem', background: 'var(--void)', color: 'var(--cream)', fontFamily: 'Space Mono, monospace', fontSize: '0.62rem', padding: '0.2rem 0.5rem', borderRadius: 4 }}>{d.format}</span>
              </div>
              <h4 style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '1.05rem' }}>{d.releases?.title}</h4>
              <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.7rem', color: 'var(--mut)' }}>{d.releases?.artists?.stage_name || 'V.A.'}</p>
              {d.price && <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.95rem', color: 'var(--lime)', marginTop: '0.3rem' }}>${Number(d.price).toLocaleString('es-CL')} CLP</p>}
            </Link>
          ))}
          {filtered.length === 0 && <p style={{ color: 'var(--mut)' }}>No hay discos con estos filtros.</p>}
        </div>
      </div>
    </section>
  );
}
