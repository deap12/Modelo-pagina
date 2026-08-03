import { useEffect, useState } from 'react';
import { supabase } from '../../supabaseClient';
import { usePlayer } from '../../contexts/PlayerContext';

export default function RadioShows() {
  const [shows, setShows] = useState([]);
  const { playQueue, currentIndex, currentTrack, current, duration, seek, setSeeking, fmtTime } = usePlayer();

  useEffect(() => {
    supabase.from('radioshows').select('*, artists(stage_name)').eq('is_published', true).order('show_date', { ascending: false })
      .then(({ data }) => setShows(data || []));
  }, []);

  const queue = shows.map((s) => ({ title: s.title, artist: s.artists?.stage_name || 'Adimensional', url: s.soundcloud_url }));

  return (
    <section style={{ padding: '3rem 5vw 5rem', position: 'relative', zIndex: 1 }}>
      <p className="eyebrow">Radio Shows</p>
      <h2 className="distort" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>Sesiones grabadas</h2>
      <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.8rem', color: 'var(--mut)', marginTop: '0.4rem', marginBottom: '2rem' }}>
        Reproducidas directo desde SoundCloud, sin salir de adimensional.net.
      </p>

      {shows.length === 0 && <p style={{ color: 'var(--mut)' }}>Aún no hay radioshows publicados.</p>}

      {shows.map((s, i) => {
        const isActive = currentTrack && currentIndex === i && currentTrack.url === s.soundcloud_url;
        return (
          <div key={s.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', padding: '1.3rem 0.6rem', borderBottom: '1px solid var(--line)', background: isActive ? 'rgba(242,61,147,0.06)' : 'transparent' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem', cursor: 'pointer' }} onClick={() => playQueue(queue, i)}>
              <div className="grain c-magenta" style={{
                width: 68, height: 68, borderRadius: 10, flexShrink: 0,
                backgroundImage: s.image_url ? `url(${s.image_url})` : undefined, backgroundSize: 'cover',
                outline: isActive ? '2px solid var(--lime)' : 'none', outlineOffset: 2,
              }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <h4 style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '1.1rem' }}>{s.title}</h4>
                <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.7rem', color: 'var(--mut)', display: 'block', marginTop: '0.2rem' }}>{s.artists?.stage_name || 'Adimensional'}</span>
              </div>
              <span className="icon-btn" style={{ width: '2.4rem', height: '2.4rem', borderRadius: 100, color: 'var(--lime)' }}>▶</span>
            </div>
            {isActive && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', paddingLeft: 'calc(68px + 1.1rem)' }}>
                <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.66rem', color: 'var(--mut)', width: '2.6rem' }}>{fmtTime(current)}</span>
                <input type="range" min={0} max={duration || 1000} defaultValue={current} style={{ flex: 1, accentColor: 'var(--lime)' }}
                  onMouseDown={() => setSeeking(true)}
                  onMouseUp={(e) => { seek(Number(e.target.value)); setSeeking(false); }}
                />
                <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.66rem', color: 'var(--mut)', width: '2.6rem', textAlign: 'right' }}>{fmtTime(duration)}</span>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
