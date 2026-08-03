import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Artistas from './pages/Artistas';
import Releases from './pages/Releases';
import Discos from './pages/Discos';
import Radioshows from './pages/Radioshows';
import Eventos from './pages/Eventos';
import Merch from './pages/Merch';
import Donaciones from './pages/Donaciones';
import Configuracion from './pages/Configuracion';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/admin/discos" element={<ProtectedRoute><Discos /></ProtectedRoute>} />
          <Route path="/admin/lanzamientos" element={<ProtectedRoute><Releases /></ProtectedRoute>} />
          <Route path="/admin/artistas" element={<ProtectedRoute><Artistas /></ProtectedRoute>} />
          <Route path="/admin/radioshows" element={<ProtectedRoute><Radioshows /></ProtectedRoute>} />
          <Route path="/admin/eventos" element={<ProtectedRoute><Eventos /></ProtectedRoute>} />
          <Route path="/admin/merchandising" element={<ProtectedRoute><Merch /></ProtectedRoute>} />
          <Route path="/admin/donaciones" element={<ProtectedRoute><Donaciones /></ProtectedRoute>} />
          <Route path="/admin/configuracion" element={<ProtectedRoute><Configuracion /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
