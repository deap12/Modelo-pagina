import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { usePlayer } from '../../contexts/PlayerContext';

export default function ArtistDetail() {
  const { id } = useParams();
  const [artist, setArtist] = useState(null);
  const [shows, setShows] = useState([]);
  const [releases, setReleases] = useState([]);
  const { playQueue } = usePlayer();

  useEffect(() => {
    supabase.from('artists').select('*').eq('id', id).single().then(({ data }) => setArtist(data));
    supabase.from('radioshows').select('*').eq('artist_id', id).eq('is_published', true).order('show_date', { ascending: false })
      .then(({ data }) => setShows(data || []));
    supabase.from('releases').select('*').eq('artist_id', id).eq('is_published', true).order('release_date', { ascending: false })
      .then(({ data }) => setReleases(data || []));
  }, [id]);

  if (!artist) return <section style={{ padding: '6rem 5vw' }}><p style={{ color: 'var(--mut)' }}>Cargando…</p></section>;

  return (
    <section style={{ padding: '3rem 5vw 5rem', position: 'relative', zIndex: 1 }}>
      <Link to="/artistas" className="btn" style={{ marginBottom: '2rem', display: 'inline-block' }}>← Volver a Artistas</Link>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '2rem', alignItems: 'start' }}>
        <div className="grain" style={{
          aspectRatio: '1/1', borderRadius: 14,
          backgroundImage: artist.photo_url ? `url(${artist.photo_url})` : 'linear-gradient(160deg, var(--indigo), var(--magenta))',
          backgroundSize: 'cover', backgroundPosition: 'center',
        }} />
        <div>
          <h2 className="distort" style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)' }}>{artist.stage_name}</h2>
          {artist.instagram && (
            <a href={`https://instagram.com/${artist.instagram}`} target="_blank" rel="noopener noreferrer"
              style={{ display: 'inline-block', marginTop: '0.6rem', fontFamily: 'Space Mono, monospace', fontSize: '0.78rem', color: 'var(--lime)' }}>
              @{artist.instagram}
            </a>
          )}
          <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.85rem', color: 'var(--mut)', lineHeight: 1.8, marginTop: '1rem', maxWidth: 620 }}>
            {artist.bio}
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            {artist.soundcloud && <a className="btn" href={artist.soundcloud} target="_blank" rel="noopener noreferrer">SoundCloud</a>}
            {artist.bandcamp && <a className="btn" href={artist.bandcamp} target="_blank" rel="noopener noreferrer">Bandcamp</a>}
            {artist.spotify && <a className="btn" href={artist.spotify} target="_blank" rel="noopener noreferrer">Spotify</a>}
            {artist.website && <a className="btn" href={artist.website} target="_blank" rel="noopener noreferrer">Sitio web</a>}
          </div>
        </div>
      </div>

      <h3 className="distort" style={{ fontSize: '1.4rem', marginTop: '2.5rem', marginBottom: '1rem' }}>Radio Shows</h3>
      {shows.length === 0 && <p style={{ color: 'var(--mut)', fontFamily: 'Space Mono, monospace', fontSize: '0.82rem' }}>Aún no tiene Radio Shows subidos.</p>}
      {shows.map((s) => (
        <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: '1.1rem', padding: '1rem 0.4rem', borderBottom: '1px solid var(--line)', cursor: 'pointer' }}
          onClick={() => playQueue([{ title: s.title, artist: artist.stage_name, url: s.soundcloud_url }], 0)}>
          <div className="grain c-magenta" style={{ width: 56, height: 56, borderRadius: 8, backgroundImage: s.image_url ? `url(${s.image_url})` : undefined, backgroundSize: 'cover' }} />
          <h4 style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '1rem', flex: 1 }}>{s.title}</h4>
          <span className="icon-btn" style={{ borderRadius: 100 }}>▶</span>
        </div>
      ))}

      <h3 className="distort" style={{ fontSize: '1.4rem', marginTop: '2.5rem', marginBottom: '1rem' }}>Álbumes y lanzamientos</h3>
      {releases.length === 0 && <p style={{ color: 'var(--mut)', fontFamily: 'Space Mono, monospace', fontSize: '0.82rem' }}>Sin lanzamientos registrados todavía.</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.4rem' }}>
        {releases.map((r) => (
          <Link to={`/lanzamientos`} key={r.id} className="table-wrap" style={{ padding: '1.2rem', display: 'block' }}>
            <div className="grain c-cobalt" style={{ aspectRatio: '1/1', borderRadius: 8, marginBottom: '0.7rem', backgroundImage: r.cover_url ? `url(${r.cover_url})` : undefined, backgroundSize: 'cover' }} />
            <h4 style={{ fontFamily: 'Archivo Black, sans-serif' }}>{r.title}</h4>
            <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.7rem', color: 'var(--mut)' }}>{r.release_type} · {r.release_date}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
