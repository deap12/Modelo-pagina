import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';

export default function ProtectedRoute({ children }) {
  const { session, isAdmin, loading } = useAuth();

  if (loading) return <div className="spinner">Cargando...</div>;
  if (!session) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) {
    return (
      <div className="login-shell">
        <div className="login-card">
          <h1>Sin acceso</h1>
          <p>Tu cuenta inició sesión correctamente, pero no está autorizada como administrador. Pide a un admin que te agregue en la tabla "admins".</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <Sidebar />
      <main className="admin-main">{children}</main>
    </div>
  );
}
