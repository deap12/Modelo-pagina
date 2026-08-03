export default function Modal({ title, onClose, children, wide }) {
  return (
    <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box" style={wide ? { maxWidth: 880 } : undefined}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}
