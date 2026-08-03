import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { PlayerProvider } from './contexts/PlayerContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './components/public/PublicLayout';
import AdminLayout from './components/admin/AdminLayout';

import Home from './pages/public/Home';
import RadioShows from './pages/public/RadioShows';
import Artistas from './pages/public/Artistas';
import ArtistDetail from './pages/public/ArtistDetail';
import Lanzamientos from './pages/public/Lanzamientos';
import Discos from './pages/public/Discos';
import DiscoDetail from './pages/public/DiscoDetail';
import Eventos from './pages/public/Eventos';
import Merchandising from './pages/public/Merchandising';
import Donaciones from './pages/public/Donaciones';

import Login from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import AdminDiscos from './pages/admin/AdminDiscos';
import AdminLanzamientos from './pages/admin/AdminLanzamientos';
import AdminDonaciones from './pages/admin/AdminDonaciones';
import AdminConfiguracion from './pages/admin/AdminConfiguracion';
import AdminGeneric from './pages/admin/AdminGeneric';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <PlayerProvider>
          <BrowserRouter>
            <Routes>
              {/* ---------- SITIO PÚBLICO ---------- */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/radioshows" element={<RadioShows />} />
                <Route path="/artistas" element={<Artistas />} />
                <Route path="/artistas/:id" element={<ArtistDetail />} />
                <Route path="/lanzamientos" element={<Lanzamientos />} />
                <Route path="/discos" element={<Discos />} />
                <Route path="/discos/:id" element={<DiscoDetail />} />
                <Route path="/eventos" element={<Eventos />} />
                <Route path="/merchandising" element={<Merchandising />} />
                <Route path="/donaciones" element={<Donaciones />} />
              </Route>

              {/* ---------- PANEL DE ADMINISTRACIÓN ---------- */}
              <Route path="/admin/login" element={<Login />} />
              <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
                <Route index element={<Dashboard />} />
                <Route path="discos" element={<AdminDiscos />} />
                <Route path="lanzamientos" element={<AdminLanzamientos />} />
                <Route path="artistas" element={<AdminGeneric entityKey="artistas" />} />
                <Route path="radioshows" element={<AdminGeneric entityKey="radioshows" />} />
                <Route path="eventos" element={<AdminGeneric entityKey="eventos" />} />
                <Route path="merch" element={<AdminGeneric entityKey="merch" />} />
                <Route path="donaciones" element={<AdminDonaciones />} />
                <Route path="configuracion" element={<AdminConfiguracion />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </PlayerProvider>
      </CartProvider>
    </AuthProvider>
  );
}
