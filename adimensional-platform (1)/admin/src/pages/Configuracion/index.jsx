import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../context/AuthContext';

export default function Configuracion() {
  const { session } = useAuth();
  const [admins, setAdmins] = useState(null);

  useEffect(() => {
    supabase.from('admins').select('*').order('created_at').then(({ data }) => setAdmins(data || []));
  }, []);

  return (
    <div>
      <div className="eyebrow">Panel</div>
      <h1 className="distort" style={{ fontSize: '1.8rem' }}>Configuración</h1>

      <div className="stat-card" style={{ marginTop: '1.4rem', maxWidth: 480 }}>
        <div className="label">Sesión actual</div>
        <div style={{ marginTop: '0.4rem' }}>{session?.user?.email}</div>
      </div>

      <div style={{ marginTop: '1.6rem', maxWidth: 480 }}>
        <h3 style={{ fontFamily: "'Archivo Black',sans-serif", fontSize: '1.05rem', marginBottom: '0.8rem' }}>Administradores</h3>
        {admins === null ? (
          <div className="spinner">Cargando...</div>
        ) : admins.length === 0 ? (
          <p className="empty">No hay administradores registrados.</p>
        ) : (
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {admins.map((a) => (
              <li key={a.id} className="stat-card" style={{ padding: '0.8rem 1rem' }}>
                {a.full_name || 'Sin nombre'} <span style={{ color: 'var(--mut)', fontFamily: "'Space Mono',monospace", fontSize: '0.72rem' }}>({a.id})</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="stat-card" style={{ marginTop: '1.6rem', maxWidth: 560 }}>
        <div className="label" style={{ marginBottom: '0.6rem' }}>¿Cómo agrego otro administrador?</div>
        <p style={{ fontFamily: "'Space Mono',monospace", fontSize: '0.78rem', color: 'var(--mut)', lineHeight: 1.7 }}>
          Por seguridad, crear usuarios nuevos no se puede hacer desde el navegador (requiere una clave privada
          que nunca debe estar en una app pública). Para agregar a alguien:
          <br />1. Dashboard de Supabase → Authentication → Users → "Add user".
          <br />2. Copia el UUID generado.
          <br />3. En el SQL Editor: <code>insert into admins (id, full_name) values ('UUID', 'Nombre');</code>
        </p>
      </div>
    </div>
  );
}
