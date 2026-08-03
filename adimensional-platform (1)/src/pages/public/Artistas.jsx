import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../supabaseClient';

const colorClasses = ['c-magenta', 'c-lime', 'c-cobalt', 'c-mustard', 'c-indigo', 'c-mauve'];

export default function Artistas() {
  const [artists, setArtists] = useState([]);
  const [letter, setLetter] = useState('Todos');

  useEffect(() => {
    supabase.from('artists').select('*').eq('is_published', true).order('stage_name')
      .then(({ data }) => setArtists(data || []));
  }, []);

  const availableLetters = new Set(artists.map((a) => a.stage_name[0]?.toUpperCase()));
  const list = artists.filter((a) => letter === 'Todos' || a.stage_name[0]?.toUpperCase() === letter);

  return (
    <section style={{ padding: '3rem 5vw 5rem', position: 'relative', zIndex: 1 }}>
      <p className="eyebrow">Artistas</p>
      <h2 className="distort" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', marginBottom: '2rem' }}>Roster</h2>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '2rem' }}>
        <button className={`alpha-btn ${letter === 'Todos' ? 'active' : ''}`} onClick={() => setLetter('Todos')}
          style={btnStyle(letter === 'Todos')}>Todos</button>
        {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l) => (
          <button key={l} disabled={!availableLetters.has(l)} onClick={() => setLetter(l)} style={btnStyle(letter === l, !availableLetters.has(l))}>{l}</button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.3rem' }}>
        {list.map((a) => (
          <Link to={`/artistas/${a.id}`} key={a.id} className="grain" style={{
            borderRadius: 10, textDecoration: 'none', display: 'block',
            backgroundImage: a.photo_url ? `url(${a.photo_url})` : `linear-gradient(160deg, var(--indigo), var(--magenta))`,
            backgroundSize: 'cover', backgroundPosition: 'center',
          }}>
            <div style={{ aspectRatio: '1/1' }} />
            <div style={{ padding: '0.9rem 1rem 1.1rem', background: 'rgba(10,10,10,0.55)' }}>
              <h3 style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '1.05rem' }}>{a.stage_name}</h3>
            </div>
          </Link>
        ))}
      </div>
      {list.length === 0 && <p style={{ color: 'var(--mut)' }}>Sin artistas para este filtro.</p>}
    </section>
  );
}

function btnStyle(active, disabled) {
  return {
    minWidth: '2.1rem', height: '2.1rem', padding: '0 0.5rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    border: '1px solid var(--line)', borderRadius: 6, background: active ? 'var(--lime)' : 'none',
    color: active ? 'var(--void)' : disabled ? 'var(--mut)' : 'var(--mut)', fontFamily: 'Space Mono, monospace', fontSize: '0.7rem',
    cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.3 : 1,
  };
}
