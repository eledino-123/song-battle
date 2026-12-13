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

/* ---------- Beste Stelle (Refrain) finden ---------- */
// Lädt die 30-s-Hörprobe, misst die Lautstärke-Energie und sucht das stärkste Fenster.
// Der Refrain ist fast immer der lauteste, dichteste Teil. Klappt das nicht (z. B. CORS), bleibt es bei 0.
// Hörprobe laden und als Mono-Audio (22 kHz) dekodieren. null, wenn es nicht geht (z. B. CORS).
const decodedMono = new Map();
export function decodeMono(url) {
  if (!url) return Promise.resolve(null);
  if (decodedMono.has(url)) return decodedMono.get(url);
  const p = (async () => {
    const ctl = new AbortController();
    const tm = setTimeout(() => ctl.abort(), 9000);
    try {
      const res = await fetch(url, { mode: 'cors', signal: ctl.signal });
      if (!res.ok) return null;
      const buf = await res.arrayBuffer();
      const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!Ctx) return null;
      const ctx = new Ctx(1, 22050, 22050);
      return await new Promise((ok, no) => { const r = ctx.decodeAudioData(buf, ok, no); if (r?.catch) r.catch(no); });
    } catch { return null; } finally { clearTimeout(tm); }
  })();
  decodedMono.set(url, p);
  return p;
}
const hooks = new Map();
export function findHook(url, len = 10) {
  if (!url) return Promise.resolve(0);
  const k = url + '|' + len;
  if (!hooks.has(k)) hooks.set(k, decodeMono(url).then(a => a ? hookFrom(a, len) : 0).catch(() => 0));
  return hooks.get(k);
}
export function hookFrom(audio, len = 10) {
  const sr = audio.sampleRate, step = 0.25, frame = Math.floor(sr * step);
  const n = Math.floor(audio.length / frame);
  const w = Math.round(len / step);
  if (n <= w + 4) return 0;
  const chans = [];
  for (let c = 0; c < audio.numberOfChannels; c++) chans.push(audio.getChannelData(c));
  const e = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (const d of chans) for (let j = i * frame, k = j + frame; j < k; j += 4) s += d[j] * d[j];
    e[i] = Math.sqrt(s / (frame / 4) / chans.length);
  }
  // Ausblenden am Ende der Hörprobe nicht mitnehmen
  const last = n - w - 6;
  let sum = 0;
  for (let i = 0; i < w; i++) sum += e[i];
  let best = sum, at = 0;
  for (let i = 1; i <= last; i++) {
    sum += e[i + w - 1] - e[i - 1];
    if (sum > best * 1.02) { best = sum; at = i; } // nur klar lautere Stellen ersetzen den frühen Start
  }
  return Math.max(0, at * step - 0.5); // halbe Sekunde vorher einsteigen, damit der Einsatz nicht abgeschnitten ist
}

/* ---------- Web Audio (für echte Übergänge, auch auf dem iPhone) ---------- */
let actx = null;
function audioCtx() {
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  if (!actx) {
    // iOS: Web Audio soll auch bei Stummschalter wie normale Musik laufen
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    actx = new C();
  }
  return actx;
}
// Ton gesperrt? (iOS lässt nach dem Zurückkehren in die App oft erst nach einem Antippen wieder Ton zu)
let blocked = false;
const soundFns = new Set();
function setBlocked(v) { if (blocked !== v) { blocked = v; soundFns.forEach(f => f(v)); } }
export const sound = { get blocked() { return blocked; }, on(fn) { soundFns.add(fn); } };

// Bei jeder Berührung: Audio-Kontext starten. War der Ton gesperrt, im selben Moment wieder anwerfen.
const unlock = () => {
  try { const c = audioCtx(); if (c && c.state !== 'running') c.resume(); } catch {}
  if (blocked) {
    if (current && audio.src && audio.paused && !deckCur) audio.play().catch(() => {});
    setBlocked(false);
  }
};
['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, unlock, { passive: true, capture: true }));

// iOS-Fehler: Nach dem Wechsel in eine andere App ist der Audio-Kontext oft stumm, obwohl er „läuft“.
// Darum beim Zurückkommen alles verwerfen und frisch aufbauen.
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
  const away = hiddenAt ? Date.now() - hiddenAt : 0;
  hiddenAt = 0;
  if (away > 600) resetAudio();
  try { audioCtx()?.resume(); } catch {}
});
function resetAudio() {
  try { deckCur?.src.stop(); } catch {}
  deckCur = null;
  if (actx) { const old = actx; actx = null; try { old.close(); } catch {} }
  decoded.clear();
  audio.pause();
}
window.addEventListener('pageshow', e => { if (e.persisted) resetAudio(); });
const ready = () => actx && actx.state === 'running';

// Kurze Signaltöne (Countdown-Ticken, Überboten-Ding). notes: [[Frequenz, Start s, Dauer s], …]
export function beep(notes, vol = 0.18) {
  const ctx = audioCtx();
  if (!ctx) return;
  if (ctx.state !== 'running') { try { ctx.resume(); } catch {} return; }
  const t0 = ctx.currentTime + 0.01;
  for (const [f, at, d] of notes) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0 + at);
    g.gain.exponentialRampToValueAtTime(vol, t0 + at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + d);
    o.connect(g).connect(ctx.destination);
    o.start(t0 + at); o.stop(t0 + at + d + 0.02);
  }
}

// Übergangs-Sound: Rauschen, das nach oben zieht (Riser), plus ein tiefer Schlag beim Wechsel
export function whoosh(dur = 1.4) {
  const ctx = audioCtx();
  if (!ctx || ctx.state !== 'running') return;
  const t0 = ctx.currentTime;
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
  f.frequency.setValueAtTime(300, t0); f.frequency.exponentialRampToValueAtTime(6000, t0 + dur * 0.8);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.5, t0 + dur * 0.75); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t0); src.stop(t0 + dur);
  // Bass-Schlag am Ende des Risers
  const o = ctx.createOscillator(), og = ctx.createGain(), tb = t0 + dur * 0.78;
  o.type = 'sine'; o.frequency.setValueAtTime(120, tb); o.frequency.exponentialRampToValueAtTime(40, tb + 0.4);
  og.gain.setValueAtTime(0.0001, t0); og.gain.setValueAtTime(0.0001, tb); og.gain.exponentialRampToValueAtTime(0.7, tb + 0.02); og.gain.exponentialRampToValueAtTime(0.0001, tb + 0.5);
  o.connect(og).connect(ctx.destination);
  o.start(tb); o.stop(tb + 0.55);
}

// Hörproben komplett laden, damit sie überblendet werden können (braucht CORS beim Musik-Server)
const decoded = new Map();
export function preload(url) {
  if (!url) return Promise.resolve(null);
  if (decoded.has(url)) return decoded.get(url);
  const p = (async () => {
    const ctx = audioCtx();
    if (!ctx) return null;
    try {
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) return null;
      const buf = await res.arrayBuffer();
      return await new Promise((ok, no) => { const r = ctx.decodeAudioData(buf, ok, no); if (r?.catch) r.catch(no); });
    } catch { return null; }
  })();
  decoded.set(url, p);
  return p;
}

// DJ-Deck: spielt Songs über Web Audio und überblendet zwischen ihnen (Crossfade)
let deckCur = null; // { url, src, gain }
function deckFade(node, to, ms) {
  const g = node.gain.gain, t0 = actx.currentTime;
  g.cancelScheduledValues(t0);
  g.setValueAtTime(g.value, t0);
  g.linearRampToValueAtTime(to, t0 + ms / 1000);
}
export const deck = {
  get url() { return deckCur?.url || null; },
  // aktuelle Position im Song (Sekunden)
  pos() { return deckCur && actx ? Math.max(0, deckCur.at + actx.currentTime - deckCur.t0 - (actx.outputLatency || actx.baseLatency || 0)) : -1; },
  // true = läuft über das Deck; false = Deck nicht verfügbar (dann normaler Player)
  async play(song, { at = 0, fade = 0 } = {}) {
    if (!song?.preview) return false;
    const buf = await Promise.race([preload(song.preview), new Promise(r => setTimeout(() => r(null), 2500))]);
    if (!buf) return false;
    if (!ready()) { try { await Promise.race([actx?.resume(), new Promise(r => setTimeout(r, 300))]); } catch {} }
    if (!ready()) return false;
    audio.pause();
    const old = deckCur;
    const gain = actx.createGain();
    gain.gain.value = fade ? 0.0001 : 1;
    const src = actx.createBufferSource();
    src.buffer = buf;
    src.connect(gain).connect(actx.destination);
    const off = Math.min(at, Math.max(0, buf.duration - 1));
    src.start(0, off);
    deckCur = { url: song.preview, src, gain, at: off, t0: actx.currentTime };
    if (fade) deckFade(deckCur, 1, fade);
    if (old) { deckFade(old, 0.0001, Math.max(fade, 60)); setTimeout(() => { try { old.src.stop(); } catch {} }, Math.max(fade, 60) + 50); }
    current = song.preview; emit();
    return true;
  },
  fadeOut(ms = 1200) {
    const old = deckCur;
    if (!old) return;
    deckCur = null;
    deckFade(old, 0.0001, ms);
    setTimeout(() => { try { old.src.stop(); } catch {} }, ms + 50);
    current = null; emit();
  },
  stop() { if (deckCur) { try { deckCur.src.stop(); } catch {} deckCur = null; current = null; emit(); } },
};

// Ein Audio-Player für die ganze App, damit nie zwei Hörproben gleichzeitig laufen
const audio = new Audio();
audio.preload = 'none';
let current = null, fadeT = null;
const listeners = new Set();
function load(song, at = 0) {
  clearInterval(fadeT);
  deck.stop();
  current = song.preview;
  if (audio.src !== song.preview) audio.src = song.preview;
  audio.volume = 1;
  const seek = () => { try { audio.currentTime = at; } catch {} };
  if (audio.readyState >= 1) seek(); else audio.addEventListener('loadedmetadata', seek, { once: true });
  audio.play().then(() => setBlocked(false)).catch(e => { if (e?.name === 'NotAllowedError') setBlocked(true); }).finally(emit);
  emit();
}
export const player = {
  get current() { return current; },
  // Antippen: an/aus. Startet an der besten Stelle, falls bekannt.
  play(song) {
    if (!song?.preview) return;
    if (current === song.preview && deck.url === song.preview) { deck.stop(); return; }
    if (current === song.preview && !audio.paused) { audio.pause(); emit(); return; }
    load(song, song.hook || 0);
  },
  // Immer neu starten (Hörrunde/Aufdecken)
  start(song, at) {
    if (!song?.preview) return;
    load(song, at ?? song.hook ?? 0);
  },
  // Leiser werden und stoppen (auf iOS ist die Lautstärke gesperrt, dort einfach Stopp am Ende)
  fadeOut(ms = 700) {
    if (audio.paused) return;
    clearInterval(fadeT);
    const steps = 14; let i = 0;
    fadeT = setInterval(() => {
      i++;
      try { audio.volume = Math.max(0, 1 - i / steps); } catch {}
      if (i >= steps) { clearInterval(fadeT); audio.pause(); try { audio.volume = 1; } catch {} emit(); }
    }, ms / steps);
  },
  stop() { clearInterval(fadeT); audio.pause(); deck.stop(); current = null; emit(); },
  playing(preview) { return current === preview && (!audio.paused || deck.url === preview); },
  on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  get progress() { return audio.duration ? audio.currentTime / audio.duration : 0; },
  get time() { return deck.url ? -1 : audio.currentTime; },
};
function emit() { listeners.forEach(f => f()); }
audio.addEventListener('ended', () => { if (!deck.url) current = null; emit(); });
audio.addEventListener('pause', emit);
audio.addEventListener('play', emit);

/* ---------- Direkter Apple-Music-Link zu einem Lied ---------- */
// Songs von Deezer haben keinen Apple-Link. Wir suchen das Lied bei Apple (Titel + Artist)
// und nehmen sonst song.link (Deezer-Link → Apple-Music-Link). Ergebnis wird gemerkt.
const AM_KEY = 'sb-amlinks';
const amLinks = (() => { try { return new Map(Object.entries(JSON.parse(localStorage.getItem(AM_KEY) || '{}'))); } catch { return new Map(); } })();
const amBusy = new Map();
const amKey = s => `${s?.title || ''}|${s?.artist || ''}`.toLowerCase();
const amNorm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s*[([].*?[)\]]/g, '').replace(/\s+-\s+.*$/, '').replace(/[^\p{L}\p{N}]+/gu, '');
const amArtists = a => String(a || '').toLowerCase().split(/,|&|\sx\s|\sfeat\.?\s|\sft\.?\s|\sund\s|\sand\s/).map(amNorm).filter(Boolean);
export function appleCached(s) { return amLinks.get(amKey(s)) || null; }
export function appleUrl(s, store = 'DE') {
  const k = amKey(s);
  if (!s?.title) return Promise.resolve(null);
  if (amLinks.has(k)) return Promise.resolve(amLinks.get(k));
  if (amBusy.has(k)) return amBusy.get(k);
  const p = (async () => {
    let u = null;
    // 1) Apple-Suche
    try {
      const url = `${API}?term=${encodeURIComponent(`${s.title} ${s.artist}`)}&media=music&entity=song&limit=15&country=${store}`;
      const data = await Promise.any([withTimeout(itunesFetch(url), 5000), jsonp(url, 5000)]);
      const t = amNorm(s.title), A = amArtists(s.artist);
      const hits = (data.results || []).filter(r => r.kind === 'song' && r.trackViewUrl);
      const ok = r => amArtists(r.artistName).some(x => A.some(y => x === y || (x.length >= 4 && y.length >= 4 && (x.includes(y) || y.includes(x)))));
      const r = hits.find(r => ok(r) && amNorm(r.trackName) === t) || hits.find(r => ok(r) && (amNorm(r.trackName).startsWith(t) || t.startsWith(amNorm(r.trackName))));
      if (r) u = r.trackViewUrl;
    } catch {}
    // 2) song.link mit dem Deezer-Link
    if (!u && /deezer\.com/.test(s.url || '')) {
      try {
        const res = await withTimeout(fetch(`https://api.song.link/v1-alpha.1/links?url=${encodeURIComponent(s.url)}&userCountry=${store}`), 6000);
        if (res.ok) { const j = await res.json(); u = j.linksByPlatform?.appleMusic?.url || j.linksByPlatform?.itunes?.url || null; }
      } catch {}
    }
    if (u && /^https:\/\/([a-z]+\.)?(music|itunes)\.apple\.com\//.test(u)) {
      amLinks.set(k, u);
      while (amLinks.size > 400) amLinks.delete(amLinks.keys().next().value);
      try { localStorage.setItem(AM_KEY, JSON.stringify(Object.fromEntries(amLinks))); } catch {}
    } else u = null;
    amBusy.delete(k);
    return u;
  })();
  amBusy.set(k, p);
  return p;
}
