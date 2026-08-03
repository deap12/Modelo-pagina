import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { usePlayer } from '../../contexts/PlayerContext';

export default function Home() {
  const [lastShow, setLastShow] = useState(null);
  const [artists, setArtists] = useState([]);
  const [nextEvent, setNextEvent] = useState(null);
  const [newRelease, setNewRelease] = useState(null);
  const { playQueue } = usePlayer();

  useEffect(() => {
    supabase.from('radioshows').select('*, artists(stage_name)').eq('is_published', true).order('show_date', { ascending: false }).limit(1).maybeSingle()
      .then(({ data }) => setLastShow(data));
    supabase.from('artists').select('*').eq('is_published', true).order('sort_order').limit(3)
      .then(({ data }) => setArtists(data || []));
    supabase.from('events').select('*').eq('status', 'Próximamente').order('event_date').limit(1).maybeSingle()
      .then(({ data }) => setNextEvent(data));
    supabase.from('releases').select('*, artists(stage_name)').eq('is_published', true).order('created_at', { ascending: false }).limit(1).maybeSingle()
      .then(({ data }) => setNewRelease(data));
  }, []);

  return (
    <div>
      <section style={{ minHeight: '70vh', position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '4rem 5vw', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 2, maxWidth: 900 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'var(--cream)', color: 'var(--void)', borderRadius: 100, padding: '0.3rem 0.85rem', fontFamily: 'Space Mono, monospace', fontSize: '0.65rem', letterSpacing: '0.1em', fontWeight: 700, marginBottom: '1.3rem' }}>
            RADIO · EN VIVO
          </span>
          <h1 className="distort" style={{ fontSize: 'clamp(2.8rem, 12vw, 9rem)', lineHeight: 0.95 }}>ADIMENSIONAL</h1>
          <p style={{ marginTop: '1.3rem', fontFamily: 'Space Mono, monospace', fontSize: '0.82rem', color: 'var(--mut)', maxWidth: 460, margin: '1.3rem auto 0' }}>
            Radioshows y fiestas. Una señal que no ocupa un lugar en el mundo — ocupa un momento.
          </p>
        </div>
      </section>

      <section style={{ padding: '0 5vw 5rem', position: 'relative', zIndex: 1 }}>
        <h2 className="distort" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', marginBottom: '1.6rem' }}>Lo último en Adimensional</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.6rem' }} className="dash-grid-responsive">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
            {lastShow && (
              <div className="table-wrap" style={{ padding: '1.4rem 1.5rem' }}>
                <h3 style={{ fontFamily: 'Archivo Black, sans-serif', marginBottom: '1rem' }}>Último Radio Show</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div className="grain c-lime" style={{ width: '2.6rem', height: '2.6rem', borderRadius: 6, backgroundImage: lastShow.image_url ? `url(${lastShow.image_url})` : undefined, backgroundSize: 'cover' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.85rem' }}>{lastShow.title}</div>
                    <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.68rem', color: 'var(--mut)' }}>{lastShow.artists?.stage_name}</div>
                  </div>
                  <button className="icon-btn" style={{ borderRadius: 100 }} onClick={() => playQueue([{ title: lastShow.title, artist: lastShow.artists?.stage_name || 'Adimensional', url: lastShow.soundcloud_url }], 0)}>▶</button>
                </div>
                <Link to="/radioshows" className="btn" style={{ display: 'inline-block', marginTop: '1rem' }}>Ver todos los Radio Shows →</Link>
              </div>
            )}
            {artists.length > 0 && (
              <div className="table-wrap" style={{ padding: '1.4rem 1.5rem' }}>
                <h3 style={{ fontFamily: 'Archivo Black, sans-serif', marginBottom: '1rem' }}>Artistas destacados</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.9rem' }}>
                  {artists.map((a) => (
                    <Link to={`/artistas/${a.id}`} key={a.id} className="grain" style={{
                      borderRadius: 8, padding: '0.9rem', aspectRatio: '1/1', display: 'flex', alignItems: 'flex-end',
                      backgroundImage: a.photo_url ? `url(${a.photo_url})` : 'linear-gradient(160deg, var(--indigo), var(--magenta))', backgroundSize: 'cover', backgroundPosition: 'center',
                    }}>
                      <span style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '0.8rem', background: 'rgba(10,10,10,0.5)', padding: '0.2rem 0.4rem', borderRadius: 4 }}>{a.stage_name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {nextEvent && (
              <div className="table-wrap" style={{ padding: '1.4rem 1.5rem' }}>
                <h3 style={{ fontFamily: 'Archivo Black, sans-serif', marginBottom: '1rem' }}>Próximo evento</h3>
                <div style={{ fontSize: '0.85rem' }}>{nextEvent.title}</div>
                <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.68rem', color: 'var(--mut)' }}>{nextEvent.event_date} · {nextEvent.venue}</div>
                <Link to="/eventos" className="btn" style={{ display: 'inline-block', marginTop: '1rem' }}>Ver eventos →</Link>
              </div>
            )}
          </div>
          <div className="table-wrap" style={{ padding: '1.4rem 1.3rem' }}>
            <h3 style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '0.95rem', color: 'var(--lime)', marginBottom: '1rem' }}>SOUNDCLOUD</h3>
            <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.75rem', color: 'var(--mut)' }}>Ve a Radio Shows para escuchar todas nuestras sesiones sin salir del sitio.</p>
            <a href="https://soundcloud.com/adimensional-455449956" target="_blank" rel="noopener noreferrer" style={{ display: 'block', marginTop: '1rem', fontFamily: 'Space Mono, monospace', fontSize: '0.7rem', color: 'var(--lime)' }}>Ver perfil completo →</a>
          </div>
        </div>
      </section>
    </div>
  );
}
