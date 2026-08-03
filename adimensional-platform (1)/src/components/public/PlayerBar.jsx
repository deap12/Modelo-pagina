import { usePlayer } from '../../contexts/PlayerContext';

export default function PlayerBar() {
  const { currentTrack, isPlaying, toggle, next, prev, current, duration, seek, setSeeking, fmtTime, setVolume } = usePlayer();

  if (!currentTrack) return null;

  return (
    <div style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 150, background: 'rgba(15,10,15,0.92)',
      backdropFilter: 'blur(16px)', borderTop: '1px solid var(--line)', padding: '0.75rem 3vw',
      display: 'flex', alignItems: 'center', gap: '1rem',
    }}>
      <button className="icon-btn" style={{ borderRadius: 100 }} onClick={prev}>⏮</button>
      <button onClick={toggle} style={{ width: '2.6rem', height: '2.6rem', borderRadius: 8, background: 'var(--lime)', color: 'var(--void)', border: 'none', cursor: 'pointer' }}>
        {isPlaying ? '❚❚' : '▶'}
      </button>
      <button className="icon-btn" style={{ borderRadius: 100 }} onClick={next}>⏭</button>
      <div style={{ width: 170, minWidth: 0 }}>
        <div style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.62rem', color: 'var(--lime)' }}>ADIMENSIONAL RADIO</div>
        <div style={{ fontFamily: 'Archivo Black, sans-serif', fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {currentTrack.title} — {currentTrack.artist}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flex: 1, minWidth: 120 }}>
        <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.68rem', color: 'var(--mut)', width: '2.6rem' }}>{fmtTime(current)}</span>
        <input type="range" min={0} max={duration || 1000} value={current} style={{ flex: 1, accentColor: 'var(--lime)' }}
          onMouseDown={() => setSeeking(true)}
          onChange={(e) => { /* preview only while dragging */ }}
          onInput={(e) => { setSeeking(true); }}
          onMouseUp={(e) => { seek(Number(e.target.value)); setSeeking(false); }}
        />
        <span style={{ fontFamily: 'Space Mono, monospace', fontSize: '0.68rem', color: 'var(--mut)', width: '2.6rem', textAlign: 'right' }}>{fmtTime(duration)}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        🔊<input type="range" min={0} max={100} defaultValue={70} style={{ width: 90, accentColor: 'var(--lime)' }} onChange={(e) => setVolume(e.target.value)} />
      </div>
    </div>
  );
}
