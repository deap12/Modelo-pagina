import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { useCart } from '../../contexts/CartContext';

function youtubeId(url) {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}

export default function DiscoDetail() {
  const { id } = useParams();
  const [disco, setDisco] = useState(null);
  const [tracks, setTracks] = useState([]);
  const [playingTrack, setPlayingTrack] = useState(null);
  const { addItem } = useCart();

  useEffect(() => {
    supabase.from('discos').select('*, releases(*, artists(stage_name))').eq('id', id).single()
      .then(({ data }) => setDisco(data));
  }, [id]);

  useEffect(() => {
    if (disco?.release_id) {
      supabase.from('tracks').select('*').eq('release_id', disco.release_id).order('track_number')
        .then(({ data }) => setTracks(data || []));
    }
  }, [disco]);

  if (!disco) return <section style={{ padding: '6rem 5vw' }}><p style={{ color: 'var(--mut)' }}>Cargando…</p></section>;

  const release = disco.releases;
  const gallery = [release?.cover_url, disco.back_cover_url, disco.vinyl_photo_url, disco.side_a_url, disco.side_b_url, disco.booklet_url, ...(disco.gallery_urls || [])].filter(Boolean);

  return (
    <section style={{ padding: '3rem 5vw 5rem', position: 'relative', zIndex: 1 }}>
      <Link to="/discos" className="btn" style={{ marginBottom: '2rem', display: 'inline-block' }}>← Volver a Discos</Link>

      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: '2.4rem', alignItems: 'start' }}>
        <div>
          <div className="grain c-magenta" style={{ aspectRatio: '1/1', borderRadius: 12, backgroundImage: release?.cover_url ? `url(${release.cover_url})` : undefined, backgroundSize: 'cover' }} />
          {gallery.length > 1 && (
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.8rem', flexWrap: 'wrap' }}>
              {gallery.slice(1).map((g, i) => (
                <img key={i} src={g} alt="" style={{ width: 60, height: 60, borderRadius: 6, objectFit: 'cover' }} />
              ))}
            </div>
          )}
        </div>

        <div>
          <span className="pill pill-ok">{disco.status}</span>
          <h2 className="distort" style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', marginTop: '0.6rem' }}>{release?.title}</h2>
          <p style={{ fontFamily: 'Space Mono, monospace', color: 'var(--mut)', fontSize: '0.85rem' }}>
            {release?.artists?.stage_name || 'V.A.'} · {disco.format} · {release?.catalog_number} · {release?.release_date}
          </p>
          <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.85rem', color: 'var(--mut)', lineHeight: 1.8, marginTop: '1rem', maxWidth: 560 }}>
            {release?.description}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', marginTop: '1.5rem' }}>
            {disco.price && <span style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '1.4rem', color: 'var(--lime)' }}>${Number(disco.price).toLocaleString('es-CL')} CLP</span>}
            <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.75rem', color: 'var(--mut)' }}>Stock: {disco.stock}</span>
          </div>
          {disco.status === 'Disponible' && (
            <button className="btn btn-solid" style={{ marginTop: '1rem' }}
              onClick={() => addItem({ id: disco.id, name: `${release?.title} (${disco.format})`, price: Number(disco.price) || 0 })}>
              Comprar
            </button>
          )}

          {release?.credits && (
            <>
              <h3 style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '1.1rem', marginTop: '2rem' }}>Créditos</h3>
              <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.8rem', color: 'var(--mut)', whiteSpace: 'pre-line' }}>{release.credits}</p>
            </>
          )}
        </div>
      </div>

      <h3 className="distort" style={{ fontSize: '1.4rem', marginTop: '2.5rem', marginBottom: '1rem' }}>Tracklist</h3>
      {tracks.map((t) => {
        const yid = youtubeId(t.youtube_url);
        return (
          <div key={t.id} style={{ borderBottom: '1px solid var(--line)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.9rem 0.4rem', cursor: yid ? 'pointer' : 'default' }}
              onClick={() => yid && setPlayingTrack(playingTrack === t.id ? null : t.id)}>
              <span style={{ fontFamily: 'Space Mono, monospace', color: 'var(--mut)', width: '1.6rem' }}>{String(t.track_number).padStart(2, '0')}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '0.95rem' }}>
                  {t.name} {t.remix && <span style={{ color: 'var(--mut)', fontFamily: 'Space Mono, monospace', fontSize: '0.75rem' }}>({t.remix})</span>}
                </div>
                <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.68rem', color: 'var(--mut)' }}>
                  {t.authors}{t.featuring ? ` feat. ${t.featuring}` : ''}
                </span>
              </div>
              <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.75rem', color: 'var(--mut)' }}>{t.duration}</span>
              {yid && <span className="icon-btn" style={{ borderRadius: 100 }}>▶</span>}
              {t.soundcloud_url && !yid && (
                <a href={t.soundcloud_url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="icon-btn" style={{ borderRadius: 100 }}>☁</a>
              )}
            </div>
            {playingTrack === t.id && yid && (
              <div style={{ padding: '0 0.4rem 1.2rem' }}>
                <iframe
                  width="100%" height="315" src={`https://www.youtube.com/embed/${yid}`}
                  title={t.name} frameBorder="0" allow="autoplay; encrypted-media" allowFullScreen
                  style={{ borderRadius: 8 }}
                />
              </div>
            )}
          </div>
        );
      })}
      {tracks.length === 0 && <p style={{ color: 'var(--mut)', fontFamily: 'Space Mono, monospace', fontSize: '0.82rem' }}>Sin tracklist cargado.</p>}
    </section>
  );
}
