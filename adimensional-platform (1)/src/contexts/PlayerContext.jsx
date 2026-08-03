import { createContext, useContext, useEffect, useRef, useState } from 'react';

const PlayerContext = createContext(null);

function fmtTime(ms) {
  if (!ms && ms !== 0) return '0:00';
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return m + ':' + String(s).padStart(2, '0');
}

export function PlayerProvider({ children }) {
  const iframeRef = useRef(null);
  const widgetRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [queue, setQueue] = useState([]); // [{ title, artist, url }]
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  const isSeekingRef = useRef(false);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://w.soundcloud.com/player/api.js';
    script.onload = () => {
      widgetRef.current = window.SC.Widget(iframeRef.current);
      widgetRef.current.bind(window.SC.Widget.Events.READY, () => { setReady(true); widgetRef.current.setVolume(70); });
      widgetRef.current.bind(window.SC.Widget.Events.PLAY, () => {
        setIsPlaying(true);
        widgetRef.current.getDuration((ms) => setDuration(ms));
      });
      widgetRef.current.bind(window.SC.Widget.Events.PAUSE, () => setIsPlaying(false));
      widgetRef.current.bind(window.SC.Widget.Events.FINISH, () => next());
      widgetRef.current.bind(window.SC.Widget.Events.PLAY_PROGRESS, (p) => {
        if (!isSeekingRef.current) setCurrent(p.currentPosition);
      });
    };
    document.body.appendChild(script);
    return () => document.body.removeChild(script);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function playQueue(list, index) {
    setQueue(list);
    setCurrentIndex(index);
    setCurrent(0);
    const track = list[index];
    if (widgetRef.current && ready) widgetRef.current.load(track.url, { auto_play: true });
  }

  function playAt(index) {
    setCurrentIndex(index);
    setCurrent(0);
    const track = queue[index];
    if (track && widgetRef.current && ready) widgetRef.current.load(track.url, { auto_play: true });
  }

  function toggle() { widgetRef.current?.toggle(); }
  function next() { if (queue.length) playAt((currentIndex + 1 + queue.length) % queue.length); }
  function prev() { if (queue.length) playAt((currentIndex - 1 + queue.length) % queue.length); }
  function seek(ms) { widgetRef.current?.seekTo(ms); }
  function setVolume(v) { widgetRef.current?.setVolume(v); }
  function setSeeking(v) { isSeekingRef.current = v; setIsSeeking(v); }

  const value = {
    ready, queue, currentIndex, isPlaying, current, duration, isSeeking,
    currentTrack: currentIndex >= 0 ? queue[currentIndex] : null,
    playQueue, playAt, toggle, next, prev, seek, setVolume, setSeeking, fmtTime,
  };

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <iframe
        ref={iframeRef}
        title="soundcloud-engine"
        style={{ position: 'fixed', bottom: 0, left: 0, width: 1, height: 1, opacity: 0, overflow: 'hidden', pointerEvents: 'none' }}
        scrolling="no" frameBorder="no" allow="autoplay"
        src="https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Fadimensional-455449956&color=%23d7e64b&auto_play=false&show_artwork=false&visual=false"
      />
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  return useContext(PlayerContext);
}
