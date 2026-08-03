import { useRef, useState } from 'react';
import { uploadImage } from '../../supabaseClient';

export default function GalleryUploader({ bucket, value = [], onChange, label }) {
  const inputRef = useRef(null);
  const [loading, setLoading] = useState(false);

  async function handleFiles(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setLoading(true);
    try {
      const urls = [];
      for (const file of files) urls.push(await uploadImage(bucket, file));
      onChange([...value, ...urls]);
    } catch (err) {
      alert('Error al subir imágenes: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  function removeAt(i) {
    onChange(value.filter((_, idx) => idx !== i));
  }

  return (
    <div className="field">
      {label && <label>{label}</label>}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.6rem' }}>
        {value.map((url, i) => (
          <div key={i} style={{ position: 'relative' }}>
            <img src={url} alt="" style={{ width: 72, height: 72, borderRadius: 8, objectFit: 'cover' }} />
            <button className="icon-btn" onClick={() => removeAt(i)}
              style={{ position: 'absolute', top: -6, right: -6, width: '1.4rem', height: '1.4rem', background: 'var(--void)', fontSize: '0.65rem' }}>✕</button>
          </div>
        ))}
      </div>
      <div className="uploader" onClick={() => inputRef.current?.click()}>
        <input ref={inputRef} type="file" accept="image/*" multiple onChange={handleFiles} />
        <small>{loading ? 'Subiendo…' : 'Agregar imágenes a la galería'}</small>
      </div>
    </div>
  );
}
