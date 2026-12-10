// Suche im Apple-Music-/iTunes-Katalog über die offene iTunes Search API (kein Login, kein Key).
// Liefert Cover, Infos und eine 30-Sekunden-Hörprobe.
const API = 'https://itunes.apple.com/search';

export const STORES = [
  ['DE', 'Deutschland'], ['AT', 'Österreich'], ['CH', 'Schweiz'], ['FR', 'Frankreich'],
  ['NL', 'Niederlande'], ['BE', 'Belgien'], ['GB', 'Großbritannien'], ['US', 'USA'],
  ['ES', 'Spanien'], ['IT', 'Italien'], ['TR', 'Türkei'], ['JP', 'Japan'], ['KR', 'Südkorea'],
];

let jsonpN = 0;
function jsonp(url, ms = 7000) {
  return new Promise((resolve, reject) => {
    const cb = '__sb' + (++jsonpN) + '_' + Date.now().toString(36);
    const s = document.createElement('script');
    const done = () => { window[cb] = () => {}; s.remove(); clearTimeout(t); };
    const t = setTimeout(() => { done(); reject(new Error('timeout')); }, ms);
    window[cb] = data => { done(); resolve(data); };
    s.onerror = () => { done(); reject(new Error('jsonp')); };
    s.src = url + (url.includes('?') ? '&' : '?') + 'callback=' + cb;
    document.head.appendChild(s);
  });
}
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);
const abortable = (p, signal) => !signal ? p : new Promise((res, rej) => {
  if (signal.aborted) return rej(new DOMException('aborted', 'AbortError'));
  signal.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError')), { once: true });
  p.then(res, rej);
});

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
    art: (r.artworkUrl100 || r.artworkUrl60 || r.artworkUrl30 || '').replace(/\/\d+x\d+bb\./, '/600x600bb.'),
    preview: r.previewUrl || '',
    url: r.trackViewUrl || '',
  };
}

const dzCover = a => a?.cover_xl || a?.cover_big || a?.cover_medium || a?.cover ||
  (a?.md5_image ? `https://e-cdns-images.dzcdn.net/images/cover/${a.md5_image}/500x500-000000-80-0-0.jpg` : '');

// Zweite Quelle (Deezer): gleicher Weltkatalog, funktioniert auch dort, wo Apple
// Anfragen aus dem Browser blockt (v. a. iPhone/Safari).
function slimDz(r) {
  return {
    id: r.id,
    title: r.title,
    artist: r.artist?.name || '',
    album: r.album?.title || '',
    year: null,
    genre: '',
    explicit: !!r.explicit_lyrics,
    ms: (r.duration || 0) * 1000,
    art: dzCover(r.album),
    preview: r.preview || '',
    url: r.link || '',
    albumId: r.album?.id || 0,
  };
}

async function itunesFetch(url, signal) {
  const res = await fetch(url, { signal, cache: 'no-store' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return res.json();
}
async function viaItunes(term, store, signal) {
  const url = `${API}?term=${encodeURIComponent(term)}&media=music&entity=song&limit=30&country=${store}`;
  const data = await Promise.any([withTimeout(itunesFetch(url, signal), 6000), jsonp(url, 6000)]);
  const list = (data.results || []).filter(r => r.kind === 'song' && r.trackId).map(slim);
  if (!list.length && (data.resultCount ?? 0) > 0) throw new Error('leer');
  return list;
}
async function viaDeezer(term) {
  const data = await jsonp(`https://api.deezer.com/search?q=${encodeURIComponent(term)}&limit=30&output=jsonp`, 7000);
  if (data.error) throw new Error('deezer');
  return (data.data || []).filter(r => r.type === 'track' && r.id && r.readable !== false).map(slimDz);
}

const dedupe = list => {
  const seen = new Set();
  return list.filter(s => { const k = (s.title + '|' + s.artist).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
};

let itunesFails = 0; // merkt sich, ob Apple auf diesem Gerät überhaupt antwortet
const cache = new Map();
export async function searchSongs(term, store = 'DE', signal) {
  term = term.trim();
  if (term.length < 2) return [];
  const key = store + '|' + term.toLowerCase();
  if (cache.has(key)) return cache.get(key);
  const it = itunesFails >= 2 ? Promise.reject(new Error('skip')) : viaItunes(term, store, signal);
  const dz = viaDeezer(term);
  it.catch(() => {}); dz.catch(() => {});
  let list;
  try {
    list = await abortable(it, signal);
    itunesFails = 0;
    if (!list.length) list = await dz.catch(() => list);
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    if (itunesFails < 2) itunesFails++;
    list = await abortable(dz, signal); // wirft, wenn auch Deezer nicht geht
  }
  list = dedupe(list);
  cache.set(key, list);
  return list;
}

// Cover nachschlagen, wenn ein Song keins hat oder es nicht lädt
const covers = new Map();
export function coverFor(title, artist) { return covers.get((title + '|' + artist).toLowerCase()); }
export function findCover(title, artist) {
  const key = (title + '|' + artist).toLowerCase();
  if (covers.has(key)) return Promise.resolve(covers.get(key));
  const clean = s => String(s).replace(/\s*[([].*?[)\]]/g, '').replace(/"/g, '').trim();
  const q = async query => {
    const d = await jsonp(`https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=5&output=jsonp`, 6000);
    const a = clean(artist).toLowerCase();
    const hit = (d.data || []).find(r => (r.artist?.name || '').toLowerCase().includes(a.split(/[,&]| feat/)[0].trim())) || (d.data || [])[0];
    return dzCover(hit?.album);
  };
  const p = q(`artist:"${clean(artist)}" track:"${clean(title)}"`)
    .then(u => u || q(`${clean(title)} ${clean(artist)}`))
    .catch(() => '')
    .then(u => { covers.set(key, u || ''); return u || ''; });
  covers.set(key, p);
  return p;
}

// Holt Jahr und Genre nach, wenn die Quelle sie in der Suche nicht liefert (Deezer)
export async function enrichSong(s) {
  if (!s?.albumId || (s.year && s.genre)) return s;
  try {
    const a = await jsonp(`https://api.deezer.com/album/${s.albumId}?output=jsonp`, 4000);
    if (a.release_date) s.year = +a.release_date.slice(0, 4) || s.year;
    const g = (a.genres?.data || []).map(x => String(x.name || '').replace(/hip hop/i, 'Hip-Hop').replace(/^electro$/i, 'Electronic')).filter(Boolean);
    if (g.length) s.genre = g.slice(0, 2).join(', ');
  } catch {}
  return s;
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
  start(song) { // immer von vorne abspielen (kein Umschalten wie bei play)
    if (!song?.preview) return;
    current = song.preview;
    if (audio.src !== song.preview) audio.src = song.preview;
    try { audio.currentTime = 0; } catch {}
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
