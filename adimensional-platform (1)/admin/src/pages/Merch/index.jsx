import CrudPage from '../../components/CrudPage';

const config = {
  table: 'merch_products',
  titleSingular: 'Producto',
  titlePlural: 'Merchandising',
  orderBy: { column: 'sort_order', ascending: true },
  searchKeys: ['name', 'category'],
  columns: [
    { key: 'images', label: '', type: 'image', render: (row) => row.images?.[0] ? <img src={row.images[0]} className="row-thumb" alt="" /> : <div className="row-thumb" /> },
    { key: 'name', label: 'Nombre' },
    { key: 'category', label: 'Categoría' },
    { key: 'price', label: 'Precio', render: (row) => row.price ? `$${Number(row.price).toLocaleString('es-CL')}` : '—' },
    { key: 'stock', label: 'Stock' },
    { key: 'is_published', label: 'Estado', type: 'status' },
  ],
  fields: [
    { name: 'images', label: 'Imágenes', type: 'images', bucket: 'merch-images' },
    { name: 'name', label: 'Nombre', type: 'text', required: true },
    { name: 'category', label: 'Categoría', type: 'text' },
    { name: 'description', label: 'Descripción', type: 'textarea' },
    { name: 'price', label: 'Precio (CLP)', type: 'number' },
    { name: 'stock', label: 'Stock', type: 'number', default: 0 },
    { name: 'sizes', label: 'Tallas', type: 'tags' },
    { name: 'colors', label: 'Colores', type: 'tags' },
    { name: 'is_available', label: 'Disponible para comprar', type: 'boolean', default: true },
    { name: 'is_published', label: 'Publicado en el sitio', type: 'boolean', default: true },
  ],
};

export default function Merch() {
  return <CrudPage config={config} />;
}
