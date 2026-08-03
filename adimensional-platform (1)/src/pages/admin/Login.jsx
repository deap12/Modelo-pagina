import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError('Credenciales inválidas. ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
      <form onSubmit={handleSubmit} style={{ width: 360, background: 'var(--void-2)', border: '1px solid var(--line)', borderRadius: 14, padding: '2.2rem' }}>
        <div className="distort" style={{ fontSize: '1.4rem', marginBottom: '0.3rem' }}>ADIMENSIONAL</div>
        <p className="eyebrow" style={{ marginBottom: '1.6rem' }}>Panel de administración</p>
        <div className="field">
          <label>Email</label>
          <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label>Contraseña</label>
          <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p style={{ color: '#e5484d', fontSize: '0.8rem', marginBottom: '1rem' }}>{error}</p>}
        <button className="btn btn-solid" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
    </div>
  );
}
