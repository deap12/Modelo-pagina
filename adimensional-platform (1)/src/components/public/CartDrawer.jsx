import { useCart } from '../../contexts/CartContext';

export default function CartDrawer() {
  const { items, removeItem, total, open, setOpen } = useCart();

  return (
    <>
      <div onClick={() => setOpen(false)} style={{
        position: 'fixed', inset: 0, background: 'rgba(10,10,10,0.6)', zIndex: 290,
        opacity: open ? 1 : 0, pointerEvents: open ? 'auto' : 'none', transition: 'opacity 0.3s',
      }} />
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, width: 'min(400px, 92vw)', zIndex: 295,
        background: 'var(--void-2)', borderLeft: '1px solid var(--line)', padding: '2rem 1.6rem',
        display: 'flex', flexDirection: 'column', transform: open ? 'translateX(0)' : 'translateX(100%)', transition: 'transform 0.35s ease',
      }}>
        <button onClick={() => setOpen(false)} style={{ position: 'absolute', top: '1.6rem', right: '1.6rem', background: 'none', border: 'none', color: 'var(--mut)', fontSize: '1.3rem', cursor: 'pointer' }}>✕</button>
        <h3 style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '1.4rem', marginBottom: '1.4rem' }}>Tu carrito</h3>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {items.length === 0 && <div style={{ color: 'var(--mut)', fontFamily: 'Space Mono, monospace', fontSize: '0.82rem', marginTop: '2rem', textAlign: 'center' }}>Tu carrito está vacío.</div>}
          {items.map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--line)', paddingBottom: '0.9rem' }}>
              <div>
                <div style={{ fontSize: '0.88rem' }}>{item.name}</div>
                <div style={{ fontFamily: 'Space Mono, monospace', color: 'var(--mut)', fontSize: '0.75rem' }}>${item.price?.toLocaleString('es-CL')} CLP</div>
              </div>
              <button onClick={() => removeItem(i)} style={{ background: 'none', border: 'none', color: 'var(--mut)', cursor: 'pointer' }}>✕</button>
            </div>
          ))}
        </div>
        <div style={{ borderTop: '1px solid var(--line)', paddingTop: '1.1rem', marginTop: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'Space Mono, monospace', marginBottom: '1rem' }}>
            <span>Total</span><span>${total.toLocaleString('es-CL')} CLP</span>
          </div>
          <button className="btn btn-solid" style={{ width: '100%' }}
            onClick={() => items.length && alert('Demo: aquí se conectaría una pasarela real (Mercado Pago, Stripe, WooCommerce).')}>
            Finalizar compra
          </button>
        </div>
      </div>
    </>
  );
}
