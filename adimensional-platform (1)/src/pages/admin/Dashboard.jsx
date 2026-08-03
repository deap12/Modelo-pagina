import { useEffect, useState } from 'react';
import { supabase } from '../../supabaseClient';

async function countOf(table) {
  const { count } = await supabase.from(table).select('*', { count: 'exact', head: true });
  return count || 0;
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [lastRelease, setLastRelease] = useState(null);

  useEffect(() => {
    (async () => {
      const [discos, artistas, radioshows, lanzamientos, eventos, merch] = await Promise.all([
        countOf('discos'), countOf('artists'), countOf('radioshows'),
        countOf('releases'), countOf('events'), countOf('merch_products'),
      ]);
      setStats({ discos, artistas, radioshows, lanzamientos, eventos, merch });

      const { data } = await supabase.from('releases').select('title, created_at').order('created_at', { ascending: false }).limit(1).maybeSingle();
      setLastRelease(data);
    })();
  }, []);

  if (!stats) return <p style={{ color: 'var(--mut)' }}>Cargando estadísticas…</p>;

  const cards = [
    { label: 'Discos', num: stats.discos },
    { label: 'Artistas', num: stats.artistas },
    { label: 'Radioshows', num: stats.radioshows },
    { label: 'Lanzamientos', num: stats.lanzamientos },
    { label: 'Eventos', num: stats.eventos },
    { label: 'Productos', num: stats.merch },
  ];

  return (
    <div>
      <h2 className="distort" style={{ fontSize: '2rem', marginBottom: '1.6rem' }}>Dashboard</h2>
      <div className="stat-grid">
        {cards.map((c) => (
          <div className="stat-card" key={c.label}>
            <div className="num">{c.num}</div>
            <div className="label">{c.label}</div>
          </div>
        ))}
      </div>
      <div className="stat-card" style={{ marginTop: '1.2rem', maxWidth: 420 }}>
        <div className="label" style={{ marginBottom: '0.5rem' }}>Último lanzamiento agregado</div>
        <div style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '1.2rem' }}>
          {lastRelease ? lastRelease.title : 'Aún no hay lanzamientos'}
        </div>
      </div>
    </div>
  );
}
