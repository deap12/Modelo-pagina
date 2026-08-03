import { Outlet } from 'react-router-dom';
import Nav from './Nav';
import Footer from './Footer';
import PlayerBar from './PlayerBar';
import CartDrawer from './CartDrawer';
import AmoebaBackground from './AmoebaBackground';

export default function PublicLayout() {
  return (
    <div style={{ paddingTop: 70, paddingBottom: 86, position: 'relative' }}>
      <AmoebaBackground />
      <Nav />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Outlet />
      </div>
      <Footer />
      <PlayerBar />
      <CartDrawer />
    </div>
  );
}
