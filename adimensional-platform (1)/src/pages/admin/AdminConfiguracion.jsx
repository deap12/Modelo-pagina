import { useState } from 'react';
import { supabase } from '../../supabaseClient';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminConfiguracion() {
  const { session } = useAuth();
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  async function changePassword(e) {
    e.preventDefault();
    setMsg('');
    const { error } = await supabase.auth.updateUser({ password });
    setMsg(error ? 'Error: ' + error.message : 'Contraseña actualizada ✓');
    setPassword('');
  }

  return (
    <div style={{ maxWidth: 480 }}>
      <h2 className="distort" style={{ fontSize: '2rem', marginBottom: '1.6rem' }}>Configuración</h2>

      <div className="field">
        <label>Cuenta conectada</label>
        <input className="input" value={session?.user?.email || ''} disabled />
      </div>

      <form onSubmit={changePassword}>
        <div className="field">
          <label>Nueva contraseña</label>
          <input className="input" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {msg && <p style={{ fontSize: '0.8rem', color: msg.startsWith('Error') ? '#e5484d' : 'var(--lime)', marginBottom: '1rem' }}>{msg}</p>}
        <button className="btn btn-solid">Actualizar contraseña</button>
      </form>

      <p style={{ color: 'var(--mut)', fontSize: '0.78rem', marginTop: '2rem' }}>
        Para agregar otros administradores: crea el usuario desde el dashboard de Supabase (Authentication → Users)
        y luego agrégalo en la tabla <code>admins</code> con su UUID. Ver instrucciones en <code>supabase/schema.sql</code>.
      </p>
    </div>
  );
}
