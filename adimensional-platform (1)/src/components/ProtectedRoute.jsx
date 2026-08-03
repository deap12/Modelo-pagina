import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children }) {
  const { session, isAdmin, loading } = useAuth();

  if (loading) {
    return <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--mut)' }}>Cargando…</div>;
  }
  if (!session) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--mut)' }}>
        Tu cuenta no tiene permisos de administrador. Pide a un admin que te agregue en la tabla <code>admins</code>.
      </div>
    );
  }
  return children;
}
