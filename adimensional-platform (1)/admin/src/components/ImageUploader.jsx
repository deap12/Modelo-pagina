import { useRef, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

/**
 * Sube una o varias imágenes a un bucket de Supabase Storage y devuelve URLs públicas.
 * - bucket: nombre del bucket (debe existir y estar marcado como público)
 * - value: string (una imagen) o array de strings (varias), según `multiple`
 * - onChange: recibe el nuevo valor (string o array)
 */
export default function ImageUploader({ bucket, value, onChange, multiple = false, label = 'Imagen' }) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const urls = multiple ? (value || []) : (value ? [value] : []);

  async function uploadFiles(files) {
    setUploading(true);
    setError(null);
    try {
      const uploaded = [];
      for (const file of files) {
        const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`;
        const { error: upErr } = await supabase.storage.from(bucket).upload(path, file, { upsert: false });
        if (upErr) throw upErr;
        const { data } = supabase.storage.from(bucket).getPublicUrl(path);
        uploaded.push(data.publicUrl);
      }
      if (multiple) {
        onChange([...urls, ...uploaded]);
      } else {
        onChange(uploaded[0]);
      }
    } catch (err) {
      setError('No se pudo subir la imagen. Verifica que el bucket "' + bucket + '" exista y sea público. (' + err.message + ')');
    } finally {
      setUploading(false);
    }
  }

  function removeAt(i) {
    if (multiple) {
      const copy = [...urls];
      copy.splice(i, 1);
      onChange(copy);
    } else {
      onChange(null);
    }
  }

  return (
    <div className="field">
      <label>{label}</label>
      <div
        className={'image-drop' + (dragging ? ' dragging' : '')}
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          uploadFiles(Array.from(e.dataTransfer.files));
        }}
      >
        {uploading ? 'Subiendo...' : 'Arrastra una imagen aquí o haz clic para elegir archivo'}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          style={{ display: 'none' }}
          onChange={(e) => uploadFiles(Array.from(e.target.files))}
        />
      </div>
      {error && <p className="error-text">{error}</p>}
      {urls.length > 0 && (
        <div className="image-preview">
          {urls.map((u, i) => (
            <div className="thumb" key={i}>
              <img src={u} alt="" />
              <button type="button" className="remove" onClick={() => removeAt(i)}>✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
