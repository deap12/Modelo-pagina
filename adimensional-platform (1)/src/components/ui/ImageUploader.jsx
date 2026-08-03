import { useRef, useState } from 'react';
import { uploadImage } from '../../supabaseClient';

export default function ImageUploader({ bucket, value, onChange, label }) {
  const inputRef = useRef(null);
  const [loading, setLoading] = useState(false);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const url = await uploadImage(bucket, file);
      onChange(url);
    } catch (err) {
      alert('Error al subir la imagen: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="field">
      {label && <label>{label}</label>}
      <div className="uploader" onClick={() => inputRef.current?.click()}>
        <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} />
        {loading ? <small>Subiendo…</small> : value ? (
          <>
            <img src={value} alt="" />
            <small>Clic para reemplazar</small>
          </>
        ) : (
          <small>Arrastra o haz clic para subir una imagen</small>
        )}
      </div>
    </div>
  );
}
