// Suche im Apple-Music-/iTunes-Katalog über die offene iTunes Search API (kein Login, kein Key).
// Liefert Cover, Infos und eine 30-Sekunden-Hörprobe.
const API = 'https://itunes.apple.com/search';

export const STORES = [
  ['DE', 'Deutschland'], ['AT', 'Österreich'], ['CH', 'Schweiz'], ['FR', 'Frankreich'],
  ['NL', 'Niederlande'], ['BE', 'Belgien'], ['GB', 'Großbritannien'], ['US', 'USA'],
  ['ES', 'Spanien'], ['IT', 'Italien'], ['TR', 'Türkei'], ['JP', 'Japan'], ['KR', 'Südkorea'],
];

let jsonpN = 0;
function jsonp(url) {
  return new Promise((resolve, reject) => {
    const cb = '__itc' + (++jsonpN);
    const s = document.createElement('script');
    const done = () => { delete window[cb]; s.remove(); clearTimeout(t); };
    const t = setTimeout(() => { done(); reject(new Error('timeout')); }, 9000);
    window[cb] = data => { done(); resolve(data); };
    s.onerror = () => { done(); reject(new Error('jsonp')); };
    s.src = url + '&callback=' + cb;
    document.head.appendChild(s);
  });
}

export function slim(r) {
  return {
    id: r.trackId,
    title: r.trackName,
    artist: r.artistName,
    album: r.collectionName || '',
    year: r.releaseDate ? +r.releaseDate.slice(0, 4) : null,
    genre: r.primaryGenreName || '',
    explicit: r.trackExplicitness === 'explicit',
    ms: r.trackTimeMillis || 0,
    art: (r.artworkUrl100 || '').replace('100x100bb', '400x400bb'),
    preview: r.previewUrl || '',
    url: r.trackViewUrl || '',
  };
}

const cache = new Map();
export async function searchSongs(term, store = 'DE', signal) {
  term = term.trim();
  if (term.length < 2) return [];
  const key = store + '|' + term.toLowerCase();
  if (cache.has(key)) return cache.get(key);
  const url = `${API}?term=${encodeURIComponent(term)}&media=music&entity=song&limit=30&country=${store}`;
  let data;
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    data = await res.json();
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    data = await jsonp(url); // Fallback, falls CORS zickt
  }
  const seen = new Set();
  const list = (data.results || [])
    .filter(r => r.kind === 'song' && r.trackId)
    .map(slim)
    .filter(s => { const k = (s.title + s.artist).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  cache.set(key, list);
  return list;
}

// Ein Audio-Player für die ganze App, damit nie zwei Hörproben gleichzeitig laufen
const audio = new Audio();
audio.preload = 'none';
let current = null;
const listeners = new Set();
export const player = {
  get current() { return current; },
  play(song) {
    if (!song?.preview) return;
    if (current === song.preview && !audio.paused) { audio.pause(); emit(); return; }
    current = song.preview;
    audio.src = song.preview;
    audio.currentTime = 0;
    audio.volume = 1;
    audio.play().catch(() => {}).finally(emit);
    emit();
  },
  stop() { audio.pause(); current = null; emit(); },
  playing(preview) { return current === preview && !audio.paused; },
  on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  get progress() { return audio.duration ? audio.currentTime / audio.duration : 0; },
};
function emit() { listeners.forEach(f => f()); }
audio.addEventListener('ended', () => { current = null; emit(); });
audio.addEventListener('pause', emit);
audio.addEventListener('play', emit);
