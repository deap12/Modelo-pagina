export default function Footer() {
  return (
    <footer style={{ position: 'relative', zIndex: 1, padding: '3.5rem 5vw 4.5rem', borderTop: '1px solid var(--line)', textAlign: 'center', fontFamily: 'Space Mono, monospace', fontSize: '0.76rem', color: 'var(--mut)' }}>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '1.4rem' }}>
        <a href="https://adimensional.net" target="_blank" rel="noopener noreferrer" title="Sitio web" className="icon-btn" style={{ borderRadius: 100, width: '2.2rem', height: '2.2rem' }}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.8 5.7 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.7-3.8-9s1.3-6.5 3.8-9z" /></svg>
        </a>
        <a href="https://www.instagram.com/adimension4l/" target="_blank" rel="noopener noreferrer" title="Instagram" className="icon-btn" style={{ borderRadius: 100, width: '2.2rem', height: '2.2rem' }}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" /></svg>
        </a>
        <a href="mailto:c@adimensional.net" title="Correo" className="icon-btn" style={{ borderRadius: 100, width: '2.2rem', height: '2.2rem' }}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 6l9 7 9-7" /></svg>
        </a>
        <a href="https://wa.me/56900000000" target="_blank" rel="noopener noreferrer" title="WhatsApp" className="icon-btn" style={{ borderRadius: 100, width: '2.2rem', height: '2.2rem' }}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 20l1.2-4A8 8 0 1112 20a8 8 0 01-4-1.1L4 20z" /><path d="M8.5 10.5c0 3 2.5 5.5 5.5 5.5" strokeLinecap="round" /></svg>
        </a>
      </div>
      <p>adimensional.net · <a href="https://www.instagram.com/adimension4l/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--lime)' }}>@adimension4l</a> · c@adimensional.net</p>
      <p style={{ marginTop: '0.7rem', opacity: 0.6 }}>Adimensional — {new Date().getFullYear()}</p>
    </footer>
  );
}
