import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/discos', label: 'Discos' },
  { to: '/admin/lanzamientos', label: 'Lanzamientos' },
  { to: '/admin/artistas', label: 'Artistas' },
  { to: '/admin/radioshows', label: 'Radioshows' },
  { to: '/admin/eventos', label: 'Eventos' },
  { to: '/admin/merchandising', label: 'Merchandising' },
  { to: '/admin/donaciones', label: 'Donaciones' },
  { to: '/admin/configuracion', label: 'Configuración' },
];

export default function Sidebar() {
  const { signOut } = useAuth();
  return (
    <aside className="admin-sidebar">
      <div className="brand distort">ADIMENSIONAL</div>
      {links.map((l) => (
        <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>
          {l.label}
        </NavLink>
      ))}
      <button className="btn signout" onClick={signOut}>Cerrar sesión</button>
    </aside>
  );
}
