import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/discos', label: 'Discos' },
  { to: '/admin/lanzamientos', label: 'Lanzamientos' },
  { to: '/admin/artistas', label: 'Artistas' },
  { to: '/admin/radioshows', label: 'Radioshows' },
  { to: '/admin/eventos', label: 'Eventos' },
  { to: '/admin/merch', label: 'Merchandising' },
  { to: '/admin/donaciones', label: 'Donaciones' },
  { to: '/admin/configuracion', label: 'Configuración' },
];

export default function AdminLayout() {
  const { logout } = useAuth();

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{
        width: 230, flexShrink: 0, background: 'var(--void-2)', borderRight: '1px solid var(--line)',
        padding: '1.6rem 1.2rem', position: 'sticky', top: 0, height: '100vh', display: 'flex', flexDirection: 'column',
      }}>
        <div className="distort" style={{ fontSize: '1.1rem', marginBottom: '2rem' }}>ADIMENSIONAL<br /><span style={{ color: 'var(--lime)', fontSize: '0.7rem' }}>ADMIN</span></div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', flex: 1 }}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              style={({ isActive }) => ({
                fontFamily: 'Space Mono, monospace', fontSize: '0.78rem', padding: '0.6rem 0.8rem',
                borderRadius: 8, color: isActive ? 'var(--void)' : 'var(--cream)',
                background: isActive ? 'var(--lime)' : 'transparent', textDecoration: 'none',
              })}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <button className="btn" onClick={logout}>Cerrar sesión</button>
      </aside>
      <main style={{ flex: 1, padding: '2.5rem 3vw' }}>
        <Outlet />
      </main>
    </div>
  );
}
