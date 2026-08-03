import { NavLink } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';

const links = [
  { to: '/radioshows', label: 'Radio Shows' },
  { to: '/artistas', label: 'Artistas' },
  { to: '/lanzamientos', label: 'Lanzamientos' },
  { to: '/discos', label: 'Discos' },
  { to: '/eventos', label: 'Eventos' },
  { to: '/merchandising', label: 'Merchandising' },
  { to: '/donaciones', label: 'Donaciones' },
];

export default function Nav() {
  const { items, setOpen } = useCart();

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, display: 'flex', alignItems: 'center',
      gap: '1.6rem', padding: '0.9rem 3vw', backdropFilter: 'blur(10px)', background: 'rgba(10,10,10,0.85)',
      borderBottom: '1px solid var(--line)',
    }}>
      <NavLink to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginRight: '0.6rem' }}>
        <svg width="30" height="30" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="48" fill="var(--mauve)" />
          <polygon points="50,10 50,50 15,50" fill="var(--mustard)" />
          <polygon points="50,10 50,50 85,50" fill="var(--cobalt)" />
          <polygon points="50,50 15,50 50,90" fill="var(--indigo)" />
        </svg>
        <span style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '0.95rem' }}>ADIMENSIONAL</span>
      </NavLink>
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flex: 1, overflowX: 'auto', whiteSpace: 'nowrap' }}>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} style={({ isActive }) => ({
            fontFamily: 'Space Mono, monospace', fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase',
            color: isActive ? 'var(--cream)' : 'var(--mut)', borderBottom: isActive ? '2px solid var(--lime)' : 'none', paddingBottom: '0.25rem',
          })}>
            {l.label}
          </NavLink>
        ))}
      </div>
      <button className="cart-btn" onClick={() => setOpen(true)} style={{
        background: 'none', border: '1px solid var(--line)', borderRadius: 100, padding: '0.5rem 0.9rem',
        color: 'var(--cream)', display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer',
      }}>
        🛒
        <span style={{ background: 'var(--magenta)', color: 'var(--void)', borderRadius: 100, width: '1.1rem', height: '1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.62rem', fontWeight: 700 }}>
          {items.length}
        </span>
      </button>
    </nav>
  );
}
