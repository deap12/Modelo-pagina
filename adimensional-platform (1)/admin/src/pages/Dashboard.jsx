import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

const STAT_TABLES = [
  { table: 'discos', label: 'Discos' },
  { table: 'artists', label: 'Artistas' },
  { table: 'radioshows', label: 'Radio Shows' },
  { table: 'releases', label: 'Lanzamientos' },
  { table: 'events', label: 'Eventos' },
  { table: 'merch_products', label: 'Productos Merch' },
];

export default function Dashboard() {
  const [stats, setStats] = useState({});
  const [lastRelease, setLastRelease] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const results = {};
      for (const s of STAT_TABLES) {
        const { count } = await supabase.from(s.table).select('*', { count: 'exact', head: true });
        results[s.table] = count ?? 0;
      }
      setStats(results);

      const { data: last } = await supabase
        .from('releases')
        .select('title, created_at, artists(stage_name)')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      setLastRelease(last);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div>
      <div className="eyebrow">Panel</div>
      <h1 className="distort" style={{ fontSize: '1.8rem' }}>Dashboard</h1>

      {loading ? (
        <div className="spinner">Cargando estadísticas...</div>
      ) : (
        <>
          <div className="stat-grid">
            {STAT_TABLES.map((s) => (
              <div className="stat-card" key={s.table}>
                <div className="num">{stats[s.table] ?? 0}</div>
                <div className="label">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="stat-card" style={{ marginTop: '1.2rem', maxWidth: 420 }}>
            <div className="label" style={{ marginBottom: '0.5rem' }}>Último lanzamiento agregado</div>
            {lastRelease ? (
              <>
                <div style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: '1.1rem' }}>{lastRelease.title}</div>
                <div className="label" style={{ marginTop: '0.3rem' }}>{lastRelease.artists?.stage_name || 'Varios artistas'}</div>
              </>
            ) : (
              <p style={{ color: 'var(--mut)', fontFamily: "'Space Mono', monospace", fontSize: '0.8rem' }}>Aún no hay lanzamientos.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
