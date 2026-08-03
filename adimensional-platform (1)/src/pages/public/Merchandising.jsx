import { useEffect, useState } from 'react';
import { supabase } from '../../supabaseClient';
import { useCart } from '../../contexts/CartContext';

export default function Merchandising() {
  const [products, setProducts] = useState([]);
  const { addItem } = useCart();

  useEffect(() => {
    supabase.from('merch_products').select('*').eq('is_published', true).eq('is_available', true).order('sort_order')
      .then(({ data }) => setProducts(data || []));
  }, []);

  return (
    <section style={{ padding: '3rem 5vw 5rem' }}>
      <p className="eyebrow">Tienda</p>
      <h2 className="distort" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>Merchandising</h2>
      <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.8rem', color: 'var(--mut)', marginTop: '0.4rem', marginBottom: '2rem' }}>
        Poleras, accesorios y más.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.4rem' }}>
        {products.map((p) => (
          <div key={p.id} className="table-wrap" style={{ padding: '1.2rem' }}>
            <div className="grain c-indigo" style={{ aspectRatio: '1/1', borderRadius: 8, marginBottom: '0.7rem', backgroundImage: p.images?.[0] ? `url(${p.images[0]})` : undefined, backgroundSize: 'cover' }} />
            <h4 style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '1.05rem' }}>{p.name}</h4>
            <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.7rem', color: 'var(--mut)' }}>{p.category}</p>
            {(p.sizes?.length > 0 || p.colors?.length > 0) && (
              <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.68rem', color: 'var(--mut)', marginTop: '0.3rem' }}>
                {p.sizes?.length > 0 && `Tallas: ${p.sizes.join(', ')}`}
                {p.sizes?.length > 0 && p.colors?.length > 0 && ' · '}
                {p.colors?.length > 0 && `Colores: ${p.colors.join(', ')}`}
              </p>
            )}
            {p.price && <p style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.95rem', color: 'var(--lime)', margin: '0.4rem 0 0.8rem' }}>${Number(p.price).toLocaleString('es-CL')} CLP</p>}
            <button className="btn btn-solid" onClick={() => addItem({ name: p.name, price: Number(p.price) || 0 })}>Agregar al carrito</button>
          </div>
        ))}
        {products.length === 0 && <p style={{ color: 'var(--mut)' }}>Aún no hay productos disponibles.</p>}
      </div>
    </section>
  );
}
