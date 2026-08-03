export default function TracklistEditor({ tracks = [], onChange }) {
  function update(i, field, val) {
    const copy = tracks.slice();
    copy[i] = { ...copy[i], [field]: val };
    onChange(copy);
  }
  function addTrack() {
    onChange([...tracks, {
      track_number: tracks.length + 1, name: '', duration: '', authors: '',
      remix: '', featuring: '', youtube_url: '', soundcloud_url: ''
    }]);
  }
  function removeTrack(i) {
    onChange(tracks.filter((_, idx) => idx !== i));
  }

  return (
    <div className="field">
      <label>Tracklist</label>
      {tracks.map((t, i) => (
        <div key={i} style={{ border: '1px solid var(--line)', borderRadius: 8, padding: '0.8rem', marginBottom: '0.6rem' }}>
          <div className="tracklist-row">
            <input className="input" type="number" value={t.track_number}
              onChange={e => update(i, 'track_number', Number(e.target.value))} placeholder="#" />
            <input className="input" value={t.name} onChange={e => update(i, 'name', e.target.value)} placeholder="Nombre de la pista" />
            <input className="input" value={t.duration} onChange={e => update(i, 'duration', e.target.value)} placeholder="mm:ss" />
            <input className="input" value={t.authors} onChange={e => update(i, 'authors', e.target.value)} placeholder="Autores" />
            <input className="input" value={t.remix} onChange={e => update(i, 'remix', e.target.value)} placeholder="Remix (opcional)" />
            <button className="icon-btn" onClick={() => removeTrack(i)}>✕</button>
          </div>
          <div className="field-row" style={{ marginTop: '0.5rem' }}>
            <input className="input" value={t.featuring} onChange={e => update(i, 'featuring', e.target.value)} placeholder="Featuring (opcional)" />
            <input className="input" value={t.youtube_url} onChange={e => update(i, 'youtube_url', e.target.value)} placeholder="Link de YouTube (opcional)" />
          </div>
        </div>
      ))}
      <button className="btn btn-lime" onClick={addTrack}>+ Agregar pista</button>
    </div>
  );
}
