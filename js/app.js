import { THEMES, randomTheme, themeProfile } from './themes.js';
import { searchSongs, enrichSong, findCover, coverFor, player, STORES } from './music.js';
import { judge } from './judge.js';
import { hostRoom, joinRoom, cleanCode } from './net.js';
import { CHANGELOG, WELCOME } from './changelog.js';

/* ================= Einstellungen ================= */
const KEY = 'songbattle.v1';
const AVATARS = ['😎', '🦁', '🐺', '🦊', '🐸', '👽', '🤖', '👑', '🔥', '💀', '🐉', '🦈', '🥷', '🧛', '🐼', '🦄', '🎧', '🍕'];
const cfg = Object.assign({
  name: '', avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
  store: 'DE', apiKey: '', rounds: 5, time: 90,
}, JSON.parse(localStorage.getItem(KEY) || '{}'));
// Spieler-ID pro Tab: so kann man zum Testen in zwei Tabs gegeneinander spielen.
// Sie überlebt ein Neuladen, damit man nach einem Reload wieder im selben Spiel landet.
const newId = () => crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2);
delete cfg.id;
const tabId = sessionStorage.getItem(KEY + '.id') || newId();
sessionStorage.setItem(KEY + '.id', tabId);
const save = () => { const { id, ...rest } = cfg; localStorage.setItem(KEY, JSON.stringify(rest)); };
cfg.id = tabId;
save();

/* ================= Hilfen ================= */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const buzz = (ms = 12) => { try { navigator.vibrate?.(ms); } catch {} };
const appleUrl = u => typeof u === 'string' && /^https:\/\/([a-z0-9.-]+\.)?(mzstatic\.com|apple\.com|dzcdn\.net|deezer\.com)\//i.test(u) ? u : '';
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('out'), 2200);
  setTimeout(() => t.remove(), 2700);
}

/* ================= Zustand ================= */
// S.game ist der öffentliche Spielstand, den der Host an alle schickt.
const S = {
  role: null,       // 'host' | 'guest' | null
  net: null,
  game: null,
  conn: 'online',   // Verbindungsstatus: online | reconnecting | offline
  clock: 0,         // Unterschied Host-Uhr ↔ eigene Uhr (ms)
  myPick: null,     // eigener Song (bis aufgedeckt wird nur lokal + beim Host bekannt)
  results: [], query: '', searching: false, searchErr: '',
  screen: 'home', joinCode: '',
};
// Nur beim Host:
const H = { picks: new Map(), seen: new Map(), timer: null, beat: null };
// Spiel überlebt ein Neuladen der Seite (z. B. wenn iOS den Tab im Hintergrund verwirft)
const SKEY = KEY + '.session';
const persist = () => {
  try {
    if (!S.role) return sessionStorage.removeItem(SKEY);
    sessionStorage.setItem(SKEY, JSON.stringify(S.role === 'host'
      ? { role: 'host', game: S.game, picks: [...H.picks], at: Date.now() }
      : { role: 'guest', code: S.game?.code || S.joinCode, myPick: S.myPick, round: S.game?.round, at: Date.now() }));
  } catch {}
};
const OFFLINE_AFTER = 30000; // so lange ohne Lebenszeichen gilt ein Spieler als offline
const PING_EVERY = 8000;

/* ================= Host-Logik ================= */
function newGame(code) {
  return {
    code, phase: 'lobby', hostId: cfg.id,
    players: [{ id: cfg.id, name: cfg.name, avatar: cfg.avatar, score: 0, online: true, picked: false, last: 0 }],
    settings: { rounds: cfg.rounds, time: cfg.time },
    jury: cfg.apiKey ? 'ki' : 'app',
    round: 0, theme: null, usedThemes: [], suggestions: [],
    results: [], revealIdx: 0, history: [], endsAt: 0, ts: Date.now(),
  };
}

function sync(quiet) {
  const g = S.game;
  g.ts = Date.now();
  S.net?.publish(g);
  persist();
  if (!quiet) render();
}

function hostMessage(msg) {
  const g = S.game;
  if (!g || !msg || typeof msg !== 'object') return;
  const id = String(msg.id || '').slice(0, 64);
  if (!id || id === cfg.id) return;
  let p = g.players.find(x => x.id === id);
  if (msg.t === 'bye') {
    H.seen.delete(id);
    if (!p) return;
    if (g.phase === 'lobby' && !msg.will) g.players = g.players.filter(x => x.id !== id);
    else p.online = false;
    sync();
    hostCheckAllPicked();
    return;
  }
  H.seen.set(id, Date.now());
  if (msg.t === 'hello') {
    const name = String(msg.name || 'Gast').trim().slice(0, 16) || 'Gast';
    const avatar = AVATARS.includes(msg.avatar) ? msg.avatar : '😎';
    let changed = false;
    if (!p) {
      if (g.players.length >= 12) return;
      changed = true;
      p = { id, name, avatar, score: 0, online: true, picked: false, last: 0 };
      g.players.push(p);
      if (g.phase !== 'lobby') toast(`${name} ist dazugekommen`);
      buzz();
    }
    changed = changed || p.name !== name || p.avatar !== avatar || !p.online;
    Object.assign(p, { name, avatar, online: true });
    if (changed) sync();
    return;
  }
  if (!p) return;
  if (!p.online) { p.online = true; sync(); }
  if (msg.t === 'pick') hostSetPick(id, msg.song);
  if (msg.t === 'unpick') hostSetPick(id, null);
}

// Läuft regelmäßig beim Host: Stand neu senden (Lebenszeichen), stille Spieler als offline markieren,
// abgelaufene Wahlzeit prüfen (Timer laufen im Hintergrund nicht zuverlässig)
function hostBeat() {
  const g = S.game;
  if (!g || S.role !== 'host') return;
  let changed = false;
  for (const p of g.players) {
    if (p.id === cfg.id) continue;
    const alive = Date.now() - (H.seen.get(p.id) || 0) < OFFLINE_AFTER;
    if (p.online && !alive) { p.online = false; changed = true; }
  }
  if (g.phase === 'pick' && Date.now() > g.endsAt + 500) return hostJudge();
  sync(!changed);
  if (changed) hostCheckAllPicked();
}

function cleanSong(s) {
  if (!s || typeof s !== 'object') return null;
  const str = (v, n) => String(v ?? '').slice(0, n);
  const song = {
    id: Number(s.id) || 0, title: str(s.title, 120), artist: str(s.artist, 120), album: str(s.album, 120),
    year: Number(s.year) || null, genre: str(s.genre, 40), explicit: !!s.explicit, ms: Number(s.ms) || 0,
    art: appleUrl(s.art), preview: appleUrl(s.preview), url: appleUrl(s.url),
  };
  return song.id && song.title ? song : null;
}

function hostSetPick(pid, song) {
  const g = S.game;
  if (g.phase !== 'pick') return;
  const p = g.players.find(x => x.id === pid);
  if (!p) return;
  song = song ? cleanSong(song) : null;
  const before = H.picks.get(pid)?.id;
  if (song) H.picks.set(pid, song); else H.picks.delete(pid);
  if (p.picked === !!song && before === song?.id) return; // doppelt angekommen
  p.picked = !!song;
  if (!hostCheckAllPicked()) sync();
}

function hostCheckAllPicked() {
  const g = S.game;
  if (g?.phase !== 'pick') return false;
  const active = g.players.filter(x => x.online);
  if (active.length && active.every(x => x.picked)) { hostJudge(); return true; }
  return false;
}

function hostThemePhase() {
  const g = S.game;
  g.round += 1;
  g.phase = 'theme';
  const sug = [];
  while (sug.length < 3) {
    const t = randomTheme([...g.usedThemes, ...sug.map(x => x.t)]);
    if (!sug.includes(t)) sug.push(t);
  }
  g.suggestions = sug.map(x => ({ t: x.t, e: x.e }));
  sync();
}

function hostStartRound(themeText) {
  const g = S.game;
  const p = themeProfile(themeText);
  g.theme = { t: p.t, e: p.e };
  g.usedThemes.push(p.t);
  g.phase = 'pick';
  g.results = []; g.revealIdx = 0;
  H.picks.clear();
  g.players.forEach(x => { x.picked = false; x.last = 0; });
  S.myPick = null; S.results = []; S.query = '';
  g.endsAt = Date.now() + g.settings.time * 1000;
  clearTimeout(H.timer);
  H.timer = setTimeout(hostJudge, g.settings.time * 1000 + 600);
  sync();
}

async function hostJudge() {
  const g = S.game;
  if (g.phase !== 'pick') return;
  clearTimeout(H.timer);
  g.phase = 'judging';
  sync();
  const picks = [...H.picks.entries()].map(([playerId, song]) => ({ playerId, song }));
  let res = { jury: 'app', results: [] };
  if (picks.length) res = await judge({ apiKey: cfg.apiKey, theme: g.theme.t, picks });
  g.jury = res.jury;
  // Aufsteigend sortiert: der Sieger wird zuletzt aufgedeckt
  g.results = res.results.sort((a, b) => a.score - b.score);
  const top = g.results.length ? g.results[g.results.length - 1].score : 0;
  for (const r of g.results) {
    const p = g.players.find(x => x.id === r.playerId);
    if (p) { p.score += r.score; p.last = r.score; }
    r.win = r.score === top;
  }
  const winners = g.results.filter(r => r.win).map(r => g.players.find(p => p.id === r.playerId)?.name).filter(Boolean);
  const best = g.results.filter(r => r.win).map(r => ({ title: r.song.title, artist: r.song.artist, art: r.song.art }));
  g.history.push({ theme: g.theme, winners, top, songs: best });
  g.phase = 'reveal';
  g.revealIdx = 0;
  sync();
}

function hostNext() {
  const g = S.game;
  buzz();
  if (g.phase === 'reveal' && g.revealIdx < g.results.length) { g.revealIdx += 1; return sync(); }
  if (g.round >= g.settings.rounds) { g.phase = 'final'; return sync(); }
  hostThemePhase();
}

function hostRestart() {
  const g = S.game;
  Object.assign(g, { phase: 'lobby', round: 0, theme: null, usedThemes: [], results: [], revealIdx: 0, history: [] });
  g.players = g.players.filter(p => p.online);
  g.players.forEach(p => { p.score = 0; p.last = 0; p.picked = false; });
  sync();
}

async function startHosting(saved) {
  S.role = 'host';
  S.net = await hostRoom({ code: saved?.game.code, message: hostMessage, status: setConn });
  if (saved) {
    S.game = saved.game;
    H.picks = new Map(saved.picks || []);
    S.myPick = H.picks.get(cfg.id) || null;
    // Nach dem Neuladen bekommen alle 30 s Zeit, sich wieder zu melden
    S.game.players.forEach(p => { if (p.id !== cfg.id) H.seen.set(p.id, Date.now()); });
    if (S.game.phase === 'judging') { S.game.phase = 'pick'; S.game.endsAt = 0; }
  } else {
    S.game = newGame(S.net.code);
  }
  clearInterval(H.beat);
  H.beat = setInterval(hostBeat, PING_EVERY);
  history.replaceState(null, '', location.pathname + location.search.replace(/([?&])code=[^&]*&?/, '$1').replace(/[?&]$/, ''));
  sync();
  if (S.game.phase === 'pick') hostBeat();
}

async function createGame() {
  if (!ensureName()) return;
  setBusy('Raum wird erstellt…');
  try { await startHosting(null); }
  catch (e) {
    S.role = null; S.net = null;
    setBusy(null);
    toast('Fehler: ' + (e.message || e));
  }
}

/* ================= Gast-Logik ================= */
let guestPing = null, lastHello = 0, lastPickSent = 0;
async function join(codeRaw, saved) {
  if (!saved && !ensureName()) return;
  const code = cleanCode(codeRaw);
  if (code.length !== 5) { toast('Der Code hat 5 Zeichen.'); return; }
  S.joinCode = code;
  setBusy('Suche Raum ' + code + '…');
  try {
    S.role = 'guest';
    if (saved?.myPick) S.myPick = saved.myPick;
    S.net = await joinRoom(code, { id: cfg.id, state: guestState, status: setConn });
    hello(true);
    clearInterval(guestPing);
    guestPing = setInterval(() => hello(true), PING_EVERY);
    persist();
  } catch (e) {
    S.role = null; S.net = null; S.game = null;
    persist();
    setBusy(null);
    toast(e.message || 'Beitreten fehlgeschlagen.');
  }
}

function hello(force) {
  if (S.role !== 'guest' || !S.net) return;
  if (!force && Date.now() - lastHello < 2500) return;
  lastHello = Date.now();
  S.net.send({ t: 'hello', name: cfg.name, avatar: cfg.avatar });
}

function guestState(g) {
  if (S.role !== 'guest') return;
  if (g.closed) { leave(); toast('Der Host hat das Spiel beendet.'); return; }
  const prev = S.game;
  if (prev && g.ts && prev.ts && g.ts < prev.ts) return; // veraltete Nachricht
  S.game = g;
  // Uhrzeit-Unterschied grob schätzen (nur große Abweichungen zählen)
  if (g.ts) { const d = Date.now() - g.ts; if (Math.abs(d) > 3000) S.clock = d; }
  if (g.phase === 'pick' && prev && (prev.phase !== 'pick' || prev.round !== g.round)) {
    S.myPick = null; S.results = []; S.query = '';
  }
  const mine = g.players.find(p => p.id === cfg.id);
  // Selbstheilung: Host kennt mich nicht (mehr) → melden; meine Wahl kam nicht an → nochmal schicken
  if (!mine || !mine.online) hello();
  if (g.phase === 'pick' && S.myPick && mine && !mine.picked && Date.now() - lastPickSent > 2500) {
    lastPickSent = Date.now();
    S.net.send({ t: 'pick', song: S.myPick });
  }
  persist();
  render();
}

function sendPick(song) {
  S.myPick = song;
  buzz(25);
  persist();
  if (S.role === 'host') hostSetPick(cfg.id, song);
  else { lastPickSent = Date.now(); S.net.send(song ? { t: 'pick', song } : { t: 'unpick' }); render(); }
}

function setConn(st) {
  if (S.conn === st) return;
  S.conn = st;
  updateConnBanner();
  // Wieder online: sofort Lebenszeichen und aktuellen Stand schicken
  if (st === 'online') { if (S.role === 'guest') hello(true); if (S.role === 'host' && S.game) sync(true); }
}

function leave() {
  try { S.net?.close(); } catch {}
  clearTimeout(H.timer); clearInterval(H.beat); clearInterval(guestPing);
  player.stop();
  Object.assign(S, { role: null, net: null, game: null, myPick: null, screen: 'home', conn: 'online' });
  H.picks.clear(); H.seen.clear();
  persist();
  updateConnBanner();
  render();
  applyUpdateWhenIdle();
}

/* ================= Ansichten ================= */
const app = $('#app');
let busyMsg = null;
function setBusy(m) { busyMsg = m; render(); }

function ensureName() {
  const inp = $('#name');
  if (inp) cfg.name = inp.value.trim().slice(0, 16);
  if (!cfg.name) { toast('Gib zuerst deinen Namen ein.'); inp?.focus(); return false; }
  save();
  return true;
}

const avatarEl = (p, cls = '') => `<span class="av ${cls}">${esc(p.avatar)}</span>`;
const cover = (s, cls = '') => {
  if (!s) return `<span class="cover ${cls} empty">♪</span>`;
  const found = coverFor(s.title, s.artist);
  const art = s.art || (typeof found === 'string' ? found : '');
  const data = `data-t="${esc(s.title)}" data-a="${esc(s.artist)}"`;
  return art ? `<img class="cover ${cls}" src="${esc(art)}" alt="" ${data} referrerpolicy="no-referrer">`
    : `<span class="cover ${cls} empty" ${data}>♪</span>`;
};
// Fehlende oder kaputte Cover automatisch nachladen
async function fixCover(el) {
  if (el.dataset.tried || !el.dataset.t) return;
  el.dataset.tried = '1';
  const url = await findCover(el.dataset.t, el.dataset.a || '');
  if (url && url !== el.getAttribute('src')) {
    const img = document.createElement('img');
    img.className = el.className.replace(' empty', ''); img.alt = ''; img.referrerPolicy = 'no-referrer';
    img.dataset.t = el.dataset.t; img.dataset.a = el.dataset.a || ''; img.dataset.tried = '1';
    img.onerror = () => img.replaceWith(Object.assign(document.createElement('span'), { className: img.className + ' empty', textContent: '♪' }));
    img.src = url;
    if (el.isConnected) el.replaceWith(img);
  } else if (el.tagName === 'IMG' && el.isConnected) {
    el.replaceWith(Object.assign(document.createElement('span'), { className: el.className + ' empty', textContent: '♪' }));
  }
}
document.addEventListener('error', e => { if (e.target.matches?.('img.cover')) fixCover(e.target); }, true);
new MutationObserver(() => document.querySelectorAll('span.cover.empty[data-t]:not([data-tried])').forEach(fixCover))
  .observe(document.body, { childList: true, subtree: true });
const playBtn = s => s?.preview ? `<button class="play ${player.playing(s.preview) ? 'on' : ''}" data-play="${esc(s.preview)}" aria-label="Hörprobe">${player.playing(s.preview) ? '❚❚' : '▶'}</button>` : '';
const isHost = () => S.role === 'host';
const me = () => S.game?.players.find(p => p.id === cfg.id);

function vHome() {
  const code = cleanCode(new URLSearchParams(location.search).get('code') || S.joinCode);
  return `
  <section class="screen home">
    <header class="logo">
      <div class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      <h1>SONG<br><span>BATTLE</span></h1>
      <p>Thema. Song. Jury. Wer hat den besseren Geschmack?</p>
    </header>
    <div class="card">
      <label class="lbl" for="name">Dein Name</label>
      <div class="namerow">
        <button class="av big" id="avbtn" aria-label="Avatar wählen">${esc(cfg.avatar)}</button>
        <input id="name" maxlength="16" autocomplete="nickname" placeholder="z. B. Edin" value="${esc(cfg.name)}">
      </div>
      <div class="avgrid" id="avgrid" hidden>${AVATARS.map(a => `<button data-av="${a}" class="${a === cfg.avatar ? 'on' : ''}">${a}</button>`).join('')}</div>
    </div>
    ${code ? `
    <div class="card invite">
      <p>Du wurdest eingeladen in Raum</p>
      <div class="code small">${code.split('').map(c => `<b>${c}</b>`).join('')}</div>
      <button class="btn primary" data-act="join" data-code="${code}">Beitreten</button>
    </div>` : ''}
    <button class="btn primary big" data-act="create">🎤 Spiel erstellen</button>
    <div class="card joinbox">
      <label class="lbl" for="code">Mit Code beitreten</label>
      <div class="joinrow">
        <input id="code" class="codeinp" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABCDE" value="${esc(S.joinCode)}">
        <button class="btn" data-act="joincode">Los</button>
      </div>
    </div>
    <details class="card how">
      <summary>So geht's</summary>
      <ol>
        <li>Einer erstellt das Spiel und schickt den Code oder Einladungslink.</li>
        <li>Jede Runde gibt es ein Thema, z. B. <i>„Aggressiver Rap – maximale Aura“</i>.</li>
        <li>Alle suchen heimlich einen passenden Song aus dem ganzen Apple-Music-Katalog.</li>
        <li>Die Jury bewertet jeden Song mit 0–100 Punkten. Die Songs werden nacheinander aufgedeckt, der beste zum Schluss.</li>
        <li>Nach allen Runden gewinnt, wer die meisten Punkte hat.</li>
      </ol>
    </details>
    <button class="link" data-act="settings">⚙︎ Einstellungen</button>
  </section>`;
}

function vSettings() {
  return `
  <section class="screen">
    <div class="top"><button class="back" data-act="home">‹ Zurück</button><h2>Einstellungen</h2><span></span></div>
    <div class="card">
      <label class="lbl" for="store">Apple-Music-Land für die Suche</label>
      <select id="store">${STORES.map(([c, n]) => `<option value="${c}" ${c === cfg.store ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <p class="hint">Im Katalog jedes Landes sind fast alle internationalen Songs: Deutschrap, französischer und niederländischer Rap, US-Hip-Hop, Pop, Latin und mehr. Das Land ändert nur, welche Treffer zuerst kommen.</p>
    </div>
    <div class="card">
      <label class="lbl" for="apikey">KI-Jury (optional, nur für den Host)</label>
      <input id="apikey" type="password" autocomplete="off" placeholder="Anthropic-API-Key: sk-ant-…" value="${esc(cfg.apiKey)}">
      <p class="hint">Mit Key bewertet Claude die Songs mit echtem Musikwissen und schreibt Kommentare. Ohne Key bewertet die eingebaute App-Jury nach Genre, Titel, Sprache, Erscheinungsjahr und Bauchgefühl. Der Key bleibt nur auf diesem Gerät und wird direkt an Anthropic geschickt. Jede Bewertung kostet ein paar Cent.</p>
    </div>
    <button class="btn primary" data-act="savesettings">Speichern</button>
    <div class="card">
      <p class="lbl">App</p>
      <button class="srow" data-act="news"><span>📰</span><div><b>Was ist neu</b><small>Version ${CHANGELOG[0].version} · ${esc(CHANGELOG[0].title)}</small></div><i>›</i></button>
      <button class="srow" data-act="update"><span>🔄</span><div><b>Nach Updates suchen</b><small>Updates kommen normalerweise automatisch</small></div><i>›</i></button>
    </div>
  </section>`;
}

function playersList(g, showPicked) {
  return `<ul class="players">${g.players.map(p => `
    <li class="${p.online ? '' : 'off'} ${p.id === cfg.id ? 'me' : ''}">
      ${avatarEl(p)}<span class="pn">${esc(p.name)}${p.id === g.hostId ? ' <i title="Host">👑</i>' : ''}</span>
      ${showPicked ? `<span class="tick ${p.picked ? 'on' : ''}">${p.picked ? '✓' : '…'}</span>` : `<span class="pts">${p.score}</span>`}
    </li>`).join('')}</ul>`;
}

function vLobby() {
  const g = S.game;
  const link = inviteLink();
  return `
  <section class="screen lobby">
    <div class="top"><button class="back" data-act="leave">‹ Verlassen</button><h2>Lobby</h2><span></span></div>
    <div class="card center">
      <p class="lbl">Raum-Code</p>
      <div class="code" data-act="copycode">${g.code.split('').map(c => `<b>${c}</b>`).join('')}</div>
      <div class="row2">
        <button class="btn primary" data-act="share">📨 Freunde einladen</button>
        <button class="btn" data-act="copylink">🔗 Link kopieren</button>
      </div>
      <p class="hint tiny">${esc(link)}</p>
    </div>
    <div class="card">
      <p class="lbl">Spieler (${g.players.length})</p>
      ${playersList(g, false)}
    </div>
    ${isHost() ? `
    <div class="card">
      <p class="lbl">Runden</p>
      <div class="seg" data-set="rounds">${[3, 5, 7, 10].map(n => `<button data-v="${n}" class="${g.settings.rounds === n ? 'on' : ''}">${n}</button>`).join('')}</div>
      <p class="lbl">Zeit pro Song-Wahl</p>
      <div class="seg" data-set="time">${[45, 60, 90, 120, 180].map(n => `<button data-v="${n}" class="${g.settings.time === n ? 'on' : ''}">${n < 120 ? n + 's' : n / 60 + 'm'}</button>`).join('')}</div>
      <p class="hint">Jury: ${g.jury === 'ki' ? '🤖 KI-Jury (Claude)' : '🎛️ App-Jury'} ${g.jury === 'ki' ? '' : '· KI-Jury in den Einstellungen aktivieren'}</p>
    </div>
    <button class="btn primary big" data-act="start" ${g.players.length < 2 ? 'disabled' : ''}>${g.players.length < 2 ? 'Warte auf Mitspieler…' : '▶ Spiel starten'}</button>
    ` : `
    <div class="card center wait"><div class="dots"><i></i><i></i><i></i></div><p>Warte, bis der Host startet…</p>
      <p class="hint">${g.settings.rounds} Runden · ${g.settings.time}s pro Wahl · ${g.jury === 'ki' ? '🤖 KI-Jury' : '🎛️ App-Jury'}</p></div>`}
  </section>`;
}

function roundBadge(g) { return `<span class="rbadge">Runde ${g.round}/${g.settings.rounds}</span>`; }

function vTheme() {
  const g = S.game;
  if (!isHost()) return `
  <section class="screen center-screen">
    ${roundBadge(g)}
    <div class="bigicon spin">🎲</div>
    <h2>Der Host wählt das Thema…</h2>
    ${scoreStrip(g)}
  </section>`;
  return `
  <section class="screen">
    <div class="top"><span></span>${roundBadge(g)}<span></span></div>
    <h2 class="h-center">Thema für diese Runde</h2>
    <div class="themes">
      ${g.suggestions.map(x => `<button class="theme-opt" data-theme="${esc(x.t)}"><span>${x.e}</span>${esc(x.t)}</button>`).join('')}
    </div>
    <button class="btn" data-act="reroll">🎲 Andere Vorschläge</button>
    <div class="card">
      <label class="lbl" for="custom">Oder eigenes Thema</label>
      <div class="joinrow"><input id="custom" maxlength="80" placeholder="z. B. Song für den Abschlussball"><button class="btn primary" data-act="customtheme">OK</button></div>
    </div>
  </section>`;
}

function vPick() {
  const g = S.game;
  const mine = me();
  if (S.myPick && mine?.picked) {
    return `
    <section class="screen pick">
      ${themeHeader(g)}
      <div class="card chosen">
        <p class="lbl">Deine Wahl</p>
        <div class="song big">${cover(S.myPick, 'lg')}<div class="meta"><b>${esc(S.myPick.title)}</b><span>${esc(S.myPick.artist)}</span></div>${playBtn(S.myPick)}</div>
        <button class="btn" data-act="unpick">Doch anders entscheiden</button>
      </div>
      <div class="card"><p class="lbl">Wer ist fertig?</p>${playersList(g, true)}</div>
    </section>`;
  }
  return `
  <section class="screen pick">
    ${themeHeader(g)}
    <div class="search">
      <input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Song oder Artist suchen…" value="${esc(S.query)}">
    </div>
    <div id="results" class="results">${resultsHtml()}</div>
    <div class="donebar" id="donebar">${doneBar(g)}</div>
  </section>`;
}

function themeHeader(g) {
  return `<div class="themehead">
    <div class="th-top">${roundBadge(g)}<span class="timer" id="timer"></span></div>
    <div class="th-title"><span>${esc(g.theme.e)}</span>${esc(g.theme.t)}</div>
    <div class="tbar"><i id="tbar"></i></div>
  </div>`;
}

function doneBar(g) {
  const n = g.players.filter(p => p.picked).length;
  return `<span>${g.players.filter(p => p.online).map(p => `<i class="${p.picked ? 'on' : ''}">${esc(p.avatar)}</i>`).join('')}</span><small>${n}/${g.players.filter(p => p.online).length} fertig</small>`;
}

function resultsHtml() {
  if (S.searchErr) return `<p class="empty">${esc(S.searchErr)}</p>`;
  if (S.searching && !S.results.length) return `<p class="empty"><span class="dots"><i></i><i></i><i></i></span></p>`;
  if (!S.results.length) return S.query.length >= 2 ? `<p class="empty">Nichts gefunden.</p>` : `<p class="empty">Tipp einen Song oder Artist ein.<br><small>Alle Songs aus Apple Music, mit 30-Sekunden-Hörprobe.</small></p>`;
  return S.results.map((s, i) => `
    <div class="song" data-i="${i}">
      ${cover(s)}
      <div class="meta"><b>${esc(s.title)}</b><span>${s.explicit ? '<em class="e">E</em>' : ''}${esc(s.artist)}${s.year ? ' · ' + s.year : ''}</span></div>
      ${playBtn(s)}
    </div>`).join('');
}

function vJudging() {
  const g = S.game;
  return `
  <section class="screen center-screen">
    ${roundBadge(g)}
    <div class="bigicon pulse">${g.jury === 'ki' ? '🤖' : '🎛️'}</div>
    <h2>Die Jury bewertet…</h2>
    <p class="hint">${esc(g.theme.e)} ${esc(g.theme.t)}</p>
  </section>`;
}

function resultCard(r, g, i, shown) {
  const p = g.players.find(x => x.id === r.playerId) || { name: '?', avatar: '❓' };
  if (!shown) return `<div class="rcard hidden"><span>#${g.results.length - i}</span><b>?</b></div>`;
  const place = g.results.filter(x => x.score > r.score).length + 1;
  return `
  <div class="rcard ${r.win && g.revealIdx >= g.results.length ? 'win' : ''} ${i === g.revealIdx - 1 ? 'fresh' : ''}">
    <div class="rhead">${avatarEl(p)}<b>${esc(p.name)}</b><span class="place">#${place}</span></div>
    <div class="song">${cover(r.song, 'lg')}<div class="meta"><b>${esc(r.song.title)}</b><span>${esc(r.song.artist)}${r.song.year ? ' · ' + r.song.year : ''}</span></div>${playBtn(r.song)}</div>
    <div class="score"><div class="sbar"><i style="--w:${r.score}%"></i></div><strong>${r.score}</strong></div>
    <p class="comment">„${esc(r.comment)}“</p>
    ${r.song.url ? `<a class="am" href="${esc(r.song.url)}" target="_blank" rel="noopener">${/apple\.com/.test(r.song.url) ? 'In Apple Music öffnen' : 'Ganzen Song anhören'} ↗</a>` : ''}
  </div>`;
}

function vReveal() {
  const g = S.game;
  const done = g.revealIdx >= g.results.length;
  const missing = g.players.filter(p => !g.results.some(r => r.playerId === p.id));
  return `
  <section class="screen reveal">
    <div class="themehead small"><div class="th-top">${roundBadge(g)}<span class="jbadge">${g.jury === 'ki' ? '🤖 KI-Jury' : '🎛️ App-Jury'}</span></div>
      <div class="th-title"><span>${esc(g.theme.e)}</span>${esc(g.theme.t)}</div></div>
    ${!g.results.length ? `<div class="card center"><p>Niemand hat rechtzeitig gewählt. 🤷</p></div>` : ''}
    <div class="rlist">${g.results.map((r, i) => resultCard(r, g, i, i < g.revealIdx)).reverse().join('')}</div>
    ${done && missing.length ? `<p class="hint center">Kein Song: ${missing.map(p => esc(p.name)).join(', ')} (0 Punkte)</p>` : ''}
    ${done ? `<div class="card"><p class="lbl">Zwischenstand</p>${scoreTable(g)}</div>` : ''}
    <div class="sticky">
      ${isHost()
        ? `<button class="btn primary big" data-act="next">${!done ? (g.revealIdx === g.results.length - 1 ? '🏆 Sieger aufdecken' : 'Nächsten Song aufdecken') : g.round >= g.settings.rounds ? '🏁 Endergebnis' : 'Nächste Runde ▶'}</button>`
        : `<p class="hint center">${done ? 'Warte auf den Host…' : 'Der Host deckt auf…'}</p>`}
    </div>
  </section>`;
}

function scoreTable(g) {
  const list = [...g.players].sort((a, b) => b.score - a.score);
  return `<ol class="table">${list.map((p, i) => `<li class="${p.id === cfg.id ? 'me' : ''}"><span class="rk">${i + 1}</span>${avatarEl(p)}<span class="pn">${esc(p.name)}</span>${p.last ? `<small>+${p.last}</small>` : ''}<b>${p.score}</b></li>`).join('')}</ol>`;
}

function scoreStrip(g) {
  if (!g.round || g.round === 1) return '';
  return `<div class="card">${scoreTable(g)}</div>`;
}

function vFinal() {
  const g = S.game;
  const list = [...g.players].sort((a, b) => b.score - a.score);
  const pod = [list[1], list[0], list[2]];
  return `
  <section class="screen final">
    <h2 class="h-center">🏆 Endergebnis</h2>
    <div class="podium">${pod.map((p, i) => p ? `<div class="pd p${[2, 1, 3][i]}">${avatarEl(p, 'big')}<b>${esc(p.name)}</b><span>${p.score}</span><div class="block">${[2, 1, 3][i]}</div></div>` : '<div class="pd"></div>').join('')}</div>
    <div class="card">${scoreTable(g)}</div>
    <div class="card"><p class="lbl">Rundensieger</p><ul class="hist">${g.history.map(h => `<li>${h.songs?.length ? `<i class="hcov">${cover(h.songs[0])}<em>${esc(h.theme.e)}</em></i>` : `<span>${esc(h.theme.e)}</span>`}<div><b>${esc(h.theme.t)}</b>${h.songs?.length ? `<small class="hsong">${h.songs.map(s => `${esc(s.title)} – ${esc(s.artist)}`).join(' / ')}</small>` : ''}<small>${h.winners.map(esc).join(' & ') || '–'} · ${h.top} Pkt.</small></div></li>`).join('')}</ul></div>
    ${isHost() ? `<button class="btn primary big" data-act="restart">🔁 Nochmal spielen</button>` : `<p class="hint center">Der Host kann eine neue Partie starten.</p>`}
    <button class="btn" data-act="leave">Beenden</button>
  </section>`;
}

/* ================= Rendern ================= */
let lastKey = '';
function render() {
  let html, key;
  if (busyMsg && !S.game) { key = 'busy'; html = `<section class="screen center-screen"><div class="dots"><i></i><i></i><i></i></div><p>${esc(busyMsg)}</p></section>`; }
  else if (!S.game) { busyMsg = null; key = S.screen; html = S.screen === 'settings' ? vSettings() : vHome(); }
  else {
    busyMsg = null;
    const g = S.game;
    const mine = me();
    key = g.phase + g.round + (g.phase === 'pick' ? (S.myPick && mine?.picked ? 'chosen' : 'search') : '');
    // Suche nicht neu aufbauen, sonst verliert das Eingabefeld den Fokus
    if (key === lastKey && g.phase === 'pick' && key.endsWith('search')) {
      $('#donebar').innerHTML = doneBar(g);
      return;
    }
    html = ({ lobby: vLobby, theme: vTheme, pick: vPick, judging: vJudging, reveal: vReveal, final: vFinal })[g.phase]();
    // Aufdecken: Hörprobe des neuen Songs automatisch abspielen
    if (g.phase === 'reveal' && g.revealIdx > 0 && S.lastRevealed !== g.round + ':' + g.revealIdx) {
      S.lastRevealed = g.round + ':' + g.revealIdx;
      const r = g.results[g.revealIdx - 1];
      if (r?.song.preview) setTimeout(() => player.play(r.song), 300);
      buzz(r?.win ? [30, 60, 30] : 15);
    }
    if (g.phase !== 'reveal' && g.phase !== 'pick') player.stop();
  }
  const scroll = key === lastKey ? window.scrollY : 0;
  app.innerHTML = html;
  if (key !== lastKey) app.firstElementChild?.classList.add('enter');
  lastKey = key;
  window.scrollTo(0, scroll);
  tick();
}

function tick() {
  updateConnBanner();
  // Host-Seite: Zeit abgelaufen, aber setTimeout wurde im Hintergrund verschluckt
  if (S.role === 'host' && S.game?.phase === 'pick' && S.game.endsAt && Date.now() > S.game.endsAt + 800) hostJudge();
  const el = $('#timer');
  if (!el || S.game?.phase !== 'pick') return;
  const endsAt = S.game.endsAt + (S.role === 'guest' ? S.clock : 0);
  const left = Math.max(0, endsAt - Date.now());
  const s = Math.ceil(left / 1000);
  el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  el.classList.toggle('hurry', s <= 10);
  const bar = $('#tbar');
  if (bar) bar.style.width = (left / (S.game.settings.time * 1000) * 100) + '%';
}
setInterval(tick, 250);

// Hinweis-Leiste oben, wenn die Verbindung hakt oder der Host gerade weg ist
const banner = document.createElement('div');
banner.className = 'connbar';
document.body.appendChild(banner);
function updateConnBanner() {
  let msg = '';
  if (S.role && S.conn !== 'online') msg = '📡 Verbindung weg – verbinde neu…';
  else if (S.role === 'guest' && S.game?.ts && Date.now() - S.clock - S.game.ts > 25000) msg = '⏳ Host ist gerade nicht erreichbar – warte…';
  if (banner.textContent !== msg) banner.textContent = msg;
  banner.classList.toggle('on', !!msg);
}

player.on(() => {
  document.querySelectorAll('[data-play]').forEach(b => {
    const on = player.playing(b.dataset.play);
    b.classList.toggle('on', on);
    b.textContent = on ? '❚❚' : '▶';
  });
});

/* ================= Suche ================= */
let searchT = null, searchAbort = null;
function onSearch(q) {
  S.query = q;
  clearTimeout(searchT);
  searchT = setTimeout(async () => {
    searchAbort?.abort();
    searchAbort = new AbortController();
    S.searching = true; S.searchErr = '';
    if (q.trim().length < 2) { S.results = []; S.searching = false; updateResults(); return; }
    updateResults();
    try {
      S.results = await searchSongs(q, cfg.store, searchAbort.signal);
      S.searching = false;
      updateResults();
    } catch (e) {
      if (e.name === 'AbortError') return;
      S.searching = false;
      S.searchErr = 'Suche gerade nicht erreichbar – prüf dein Internet und tipp nochmal.';
      updateResults();
    }
  }, 400);
}
function updateResults() { const r = $('#results'); if (r) r.innerHTML = resultsHtml(); }

const songMeta = s => `${s.explicit ? '<em class="e">E</em>' : ''}${esc(s.artist)}${s.year ? ' · ' + s.year : ''}<br><small>${esc(s.album)}${s.genre ? ' · ' + esc(s.genre) : ''}</small>`;
function confirmSong(s) {
  player.play(s);
  const sheet = document.createElement('div');
  sheet.className = 'sheet-wrap';
  sheet.innerHTML = `<div class="sheet">
    <div class="grab"></div>
    ${cover(s, 'xl')}
    <h3>${esc(s.title)}</h3>
    <p data-meta>${songMeta(s)}</p>
    <button class="btn primary big" data-ok>✅ Diesen Song nehmen</button>
    <button class="btn" data-cancel>Weitersuchen</button>
  </div>`;
  document.body.appendChild(sheet);
  requestAnimationFrame(() => sheet.classList.add('open'));
  enrichSong(s).then(() => { const m = sheet.querySelector('[data-meta]'); if (m) m.innerHTML = songMeta(s); });
  const close = () => { sheet.classList.remove('open'); setTimeout(() => sheet.remove(), 250); };
  sheet.addEventListener('click', e => {
    if (e.target === sheet || e.target.closest('[data-cancel]')) close();
    if (e.target.closest('[data-ok]')) { close(); if (S.game?.phase === 'pick') sendPick(s); }
  });
}

/* ================= Einladen ================= */
function inviteLink() {
  const u = new URL(location.href);
  u.search = '';
  u.hash = '';
  u.searchParams.set('code', S.game.code);
  const broker = new URLSearchParams(location.search).get('broker');
  if (broker) u.searchParams.set('broker', broker);
  return u.toString();
}
async function copy(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch { prompt('Kopieren:', text); }
}

/* ================= Ereignisse ================= */
app.addEventListener('click', e => {
  const t = e.target;
  const pb = t.closest('[data-play]');
  if (pb) {
    e.stopPropagation();
    const s = { preview: pb.dataset.play };
    player.play(s);
    return;
  }
  const av = t.closest('[data-av]');
  if (av) { cfg.avatar = av.dataset.av; cfg.name = $('#name').value.trim().slice(0, 16); save(); buzz(); render(); return; }
  if (t.closest('#avbtn')) { const g = $('#avgrid'); g.hidden = !g.hidden; return; }
  const row = t.closest('.results .song');
  if (row) { confirmSong(S.results[+row.dataset.i]); return; }
  const th = t.closest('[data-theme]');
  if (th && isHost()) { buzz(); hostStartRound(th.dataset.theme); return; }
  const seg = t.closest('.seg button');
  if (seg && isHost()) {
    const k = seg.parentElement.dataset.set; const v = +seg.dataset.v;
    S.game.settings[k] = v; cfg[k] = v; save(); sync(); return;
  }
  const a = t.closest('[data-act]');
  if (!a) return;
  const act = a.dataset.act;
  buzz(8);
  ({
    create: createGame,
    join: () => join(a.dataset.code),
    joincode: () => join($('#code').value),
    settings: () => { cfg.name = $('#name')?.value.trim().slice(0, 16) || cfg.name; save(); S.screen = 'settings'; render(); },
    home: () => { S.screen = 'home'; render(); },
    news: () => showWhatsNew(true),
    update: checkForUpdate,
    savesettings: () => { cfg.store = $('#store').value; cfg.apiKey = $('#apikey').value.trim(); save(); toast('Gespeichert'); S.screen = 'home'; render(); },
    leave: () => { if (!S.game || S.game.phase === 'lobby' || S.game.phase === 'final' || confirm('Spiel wirklich verlassen?')) leave(); },
    share: async () => {
      const url = inviteLink();
      const text = `Song Battle! Komm in meinen Raum: Code ${S.game.code}`;
      if (navigator.share) { try { await navigator.share({ title: 'Song Battle', text, url }); } catch {} }
      else copy(url, 'Einladungslink kopiert');
    },
    copylink: () => copy(inviteLink(), 'Einladungslink kopiert'),
    copycode: () => copy(S.game.code, 'Code kopiert'),
    start: () => { if (S.game.players.length >= 2) hostThemePhase(); },
    reroll: () => { S.game.round -= 1; hostThemePhase(); },
    customtheme: () => { const v = $('#custom').value.trim(); if (v.length >= 3) hostStartRound(v); else toast('Thema ist zu kurz.'); },
    unpick: () => sendPick(null),
    next: hostNext,
    restart: hostRestart,
  })[act]?.();
});

app.addEventListener('input', e => {
  if (e.target.id === 'q') onSearch(e.target.value);
  if (e.target.id === 'code') { const v = cleanCode(e.target.value); if (v !== e.target.value) e.target.value = v; S.joinCode = v; }
  if (e.target.id === 'name') { cfg.name = e.target.value.trim().slice(0, 16); save(); }
});
app.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  if (e.target.id === 'code') join(e.target.value);
  if (e.target.id === 'custom') $('[data-act="customtheme"]').click();
  if (e.target.id === 'q') e.target.blur();
});

// Host schließt die Seite → Gäste merken es über die getrennte Verbindung
window.addEventListener('beforeunload', e => {
  if (S.role === 'host' && S.game && S.game.phase !== 'lobby' && S.game.phase !== 'final') { e.preventDefault(); e.returnValue = ''; }
});

/* ================= Updates (wie bei einer echten App) ================= */
// Der Service Worker lädt neue Versionen im Hintergrund. Ist eine neue aktiv, lädt die App einmal neu.
// Läuft gerade ein Spiel, wird damit gewartet, bis man wieder auf dem Startbildschirm ist.
let updatePending = false;
function applyUpdateWhenIdle() {
  if (!updatePending) return;
  if (S.role) return; // mitten im Spiel nicht unterbrechen
  updatePending = false;
  location.reload();
}
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    updatePending = true;
    applyUpdateWhenIdle();
  });
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // Beim Zurückkommen in die App kurz nachsehen, ob es etwas Neues gibt
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible') return;
    try { (await navigator.serviceWorker.getRegistration())?.update(); } catch {}
  });
}
async function checkForUpdate() {
  toast('Suche nach Updates…');
  try { const reg = await navigator.serviceWorker?.getRegistration(); await reg?.update(); } catch {}
  setTimeout(() => location.reload(), 700);
}

/* ================= „Was ist neu“ ================= */
const NEWS_KEY = KEY + '.seenVersion';
function showWhatsNew(force = false) {
  const latest = CHANGELOG[0].version;
  const hash = String(JSON.stringify(CHANGELOG[0].items).split('').reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7));
  const seen = +localStorage.getItem(NEWS_KEY) || 0;
  const changedLatest = seen === latest && localStorage.getItem(NEWS_KEY + '.hash') !== hash;
  const markSeen = () => { localStorage.setItem(NEWS_KEY, String(latest)); localStorage.setItem(NEWS_KEY + '.hash', hash); };
  if (!force && seen > latest) { markSeen(); return; }
  if (!force && seen === latest && !changedLatest) return;
  let title, sub, groups;
  if (!seen && !force) {
    title = WELCOME.title; sub = 'Thema. Song. Jury.';
    groups = [{ items: WELCOME.items }];
  } else {
    const news = force ? CHANGELOG.slice(0, 6) : changedLatest ? CHANGELOG.slice(0, 1) : CHANGELOG.filter(c => c.version > seen);
    title = 'Was ist neu';
    sub = force ? 'Die letzten Updates' : news.length > 1 ? `${news.length} Updates seit deinem letzten Besuch` : news[0].title;
    const fmt = d => new Date(d + 'T12:00').toLocaleDateString('de-AT', { day: 'numeric', month: 'long' });
    groups = news.map(c => ({ head: news.length > 1 || force ? `<div class="news-head"><b>Update ${c.version}</b><span>${esc(c.title)}</span><small>${esc(fmt(c.date))}</small></div>` : '', items: c.items }));
  }
  let n = 0; const st = () => Math.min(n++, 10);
  const root = document.createElement('div');
  root.className = 'news-root';
  root.innerHTML = `<div class="news" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="news-badge">✨</div>
      <h2>${esc(title)}</h2><p class="hint">${esc(sub)}</p>
      <div class="news-list">${groups.map(g => (g.head ? g.head.replace('class="news-head"', `class="news-head" style="--i:${st()}"`) : '') +
        g.items.map(([ic, h, txt]) => `<div class="news-item" style="--i:${st()}"><span>${ic}</span><div><b>${esc(h)}</b><p>${esc(txt)}</p></div></div>`).join('')).join('')}</div>
      <button class="btn primary big" data-ok>Los geht’s</button>
    </div>`;
  document.body.appendChild(root);
  requestAnimationFrame(() => root.classList.add('open'));
  const close = e => {
    if (e.target !== root && !e.target.closest('[data-ok]')) return;
    markSeen(); buzz();
    root.classList.remove('open'); setTimeout(() => root.remove(), 300);
  };
  root.addEventListener('click', close);
}
setTimeout(() => { if (!S.role) showWhatsNew(); }, 500);

render();

// Nach dem Neuladen (oder wenn iOS den Tab verworfen hat) automatisch ins laufende Spiel zurück
(async () => {
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(SKEY) || 'null'); } catch {}
  if (!saved || Date.now() - saved.at > 6 * 3600e3) return;
  await new Promise(r => window.mqtt ? r() : window.addEventListener('load', r, { once: true }));
  if (saved.role === 'host' && saved.game?.code) {
    setBusy('Spiel wird wiederhergestellt…');
    try { await startHosting(saved); }
    catch (e) { S.role = null; S.net = null; setBusy(null); toast('Wiederherstellen fehlgeschlagen: ' + e.message); }
  } else if (saved.role === 'guest' && saved.code) {
    join(saved.code, saved);
  }
})();
// Für Tests/Fehlersuche
window.__sb = { S, cfg, THEMES };
