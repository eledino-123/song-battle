import { THEMES, randomTheme, themeProfile, themesFor, PACKS } from './themes.js';
import { startPresence, setPresence, watchPresence } from './presence.js';
import { appleUrl as resolveApple, appleCached, searchSongs, enrichSong, findCover, coverFor, findHook, decodeMono, whoosh, beep, preload, deck, player, sound, STORES } from './music.js';
import { judge, LANG_NAMES } from './judge.js';
import { hostRoom, joinRoom, cleanCode } from './net.js';
import { CHANGELOG, WELCOME } from './changelog.js';
import * as ACC from './accounts.js';
import { confetti, countUp, keepAwake, haptic } from './fx.js';
import { initAuction } from './auction.js';
import { initQuiz } from './quiz.js';
import { initTiles } from './tiles.js';
import * as SEASON from './season.js';

/* ================= Einstellungen ================= */
const KEY = 'songbattle.v1';
const AVATARS = ['😎', '🦁', '🐺', '🦊', '🐸', '👽', '🤖', '👑', '🔥', '💀', '🐉', '🦈', '🥷', '🧛', '🐼', '🦄', '🎧', '🍕'];
const cfg = Object.assign({
  name: '', avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
  store: 'DE', apiKey: '', rounds: 5, time: 90, game: 'song', aTheme: 'random', budget: 20, slots: 3, bidTime: 10, qSource: 'players', qRounds: 2, qSongs: 10, qTime: 20, tDiff: 'normal', tLen: 3, tMode: 'medley', vote: true, jokers: false, teams: false, themeMode: 'choose', pack: 'rap', mode: 'rounds', target: 5, mute: false, transition: true, recent: [], account: '',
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
// Angemeldetes Konto (oder null)
const myAcc = () => (cfg.account && ACC.accounts()[cfg.account]) || null;

/* ================= Hilfen ================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const buzz = (ms = 12) => haptic(ms);
const GAMES = ['song', 'auction', 'quiz', 'tiles'];
const appleUrl = u => typeof u === 'string' && /^https:\/\/([a-z0-9.-]+\.)?(mzstatic\.com|apple\.com|dzcdn\.net|deezer\.com)\//i.test(u) ? u : '';
// Direkt zum Song in Apple Music (bei Deezer-Treffern über die Apple-Music-Suche)
// Apple-Music-Link: direkt zum Lied. Ist er noch nicht bekannt, erst die Suche; afterRender ersetzt ihn, sobald gefunden.
const amWait = new Map(); // Such-Link -> Song
const appleLink = s => {
  if (/^https:\/\/(music|itunes)\.apple\.com\//.test(s?.url || '')) return s.url;
  const hit = appleCached(s);
  if (hit) return hit;
  const u = `https://music.apple.com/${(cfg.store || 'de').toLowerCase()}/search?term=${encodeURIComponent(`${s?.title || ''} ${s?.artist || ''}`.trim())}`;
  if (s?.title) amWait.set(u, s);
  return u;
};
function fixAppleLinks() {
  document.querySelectorAll('a[href*="music.apple.com/"][href*="/search?term="]').forEach(a => {
    const href = a.getAttribute('href'), song = amWait.get(href);
    if (!song) return;
    resolveApple(song, cfg.store || 'DE').then(u => {
      if (u) document.querySelectorAll('a').forEach(b => { if (b.getAttribute('href') === href) b.setAttribute('href', u); });
    });
  });
}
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
// Zusätzlich im localStorage (mit Spieler-ID): iOS löscht beim Verwerfen einer Home-Bildschirm-App
// den sessionStorage. So landet man nach dem Zurückwechseln trotzdem wieder im selben Spiel.
const LKEY = KEY + '.last';
const persist = () => {
  try {
    if (!S.role) { sessionStorage.removeItem(SKEY); const l = JSON.parse(localStorage.getItem(LKEY) || 'null'); if (l?.id === cfg.id) localStorage.removeItem(LKEY); return; }
    const data = JSON.stringify(S.role === 'host'
      ? { role: 'host', game: S.game, picks: [...H.picks], quiz: QZ.secret(), at: Date.now(), id: cfg.id }
      : { role: 'guest', code: S.game?.code || S.joinCode, myPick: S.myPick, qPick: S.qPick, round: S.game?.round, at: Date.now(), id: cfg.id });
    sessionStorage.setItem(SKEY, data);
    localStorage.setItem(LKEY, data);
  } catch {}
};
const SLOT_STOPS = [1700, 2400, 3100];
const JP_WAIT = 10000; // so lange nach dem Jackpot, bevor die Runde startet (Zeit für den Neues-Thema-Joker) // wann die drei Walzen der Themen-Maschine stehen bleiben (ms)
const LISTEN_MS = 10000;   // so lange läuft jeder Song in der Hörrunde
const XFADE_MS = 2200;    // Überblendung zwischen zwei Songs (wenn „Übergang“ an ist)
const OFFLINE_AFTER = 45000; // so lange ohne Lebenszeichen gilt ein Spieler als offline
const PING_EVERY = 8000;
const VOTE_MS = 25000;     // Zeit fürs Publikumsvoting
const REACTS = ['🔥', '😂', '💀', '😍', '👎', '🤯'];
const JOKERS = [
  ['x2', '✖️2', 'Doppelte Punkte', 'Deine Punkte zählen diese Runde doppelt', 'pick'],
  ['thief', '⏱️', 'Zeitdieb', 'Die restliche Wahlzeit wird für alle halbiert', 'pick'],
  ['spy', '🕵️', 'Spion', 'Sieh den Song eines Gegners, der schon gewählt hat', 'pick'],
  ['reroll', '🎰', 'Neues Thema', 'Die Themen-Maschine dreht nochmal', 'theme'],
];

/* ================= Host-Logik ================= */
// allein spielbar: Tasten-Duell immer, Errate den Song nur mit Songs von der App
const soloOk = g => g.kind === 'tiles' || (g.kind === 'quiz' && (g.settings.qSource || 'players') !== 'players');
function newGame(code) {
  return {
    code, phase: 'lobby', hostId: cfg.id, kind: GAMES.includes(cfg.game) ? cfg.game : 'song',
    players: [{ id: cfg.id, name: cfg.name, avatar: cfg.avatar, acc: myAcc()?.u || null, score: 0, wins: 0, online: true, picked: false, last: 0 }],
    settings: { rounds: cfg.rounds, time: cfg.time, themeMode: cfg.themeMode, pack: cfg.pack || 'rap', mode: cfg.mode, target: cfg.target, aTheme: cfg.aTheme || 'random', budget: cfg.budget || 20, slots: cfg.slots || 3, bidTime: cfg.bidTime || 10, qSource: cfg.qSource || 'players', rapLand: cfg.rapLand || 'all', qRounds: cfg.qRounds || 2, qSongs: cfg.qSongs || 10, qTime: cfg.qTime || 20, tDiff: cfg.tDiff || 'normal', tLen: cfg.tLen || 3, tMode: cfg.tMode || 'medley', vote: cfg.vote !== false, jokers: !!cfg.jokers, teams: !!cfg.teams },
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
    // msg.will = Verbindung nur abgerissen (z. B. App gewechselt) → nicht rauswerfen, Spieler kommt meist gleich wieder
    if (!p || msg.will) return;
    H.seen.delete(id);
    if (g.phase === 'lobby') g.players = g.players.filter(x => x.id !== id);
    else { p.online = false; p.left = true; }
    sync();
    hostCheckAllPicked();
    return;
  }
  H.seen.set(id, Date.now());
  if (msg.t === 'hello') {
    const name = String(msg.name || 'Gast').trim().slice(0, 16) || 'Gast';
    const avatar = AVATARS.includes(msg.avatar) ? msg.avatar : '😎';
    const acc = ACC.cleanUser(msg.acc) || null;
    let changed = false;
    if (!p) {
      if (g.players.length >= 12) return;
      changed = true;
      p = { id, name, avatar, score: 0, wins: 0, online: true, picked: false, last: 0 };
      g.players.push(p);
      if (g.phase !== 'lobby') toast(`${name} ist dazugekommen`);
      buzz();
    }
    changed = changed || p.name !== name || p.avatar !== avatar || !p.online || (p.acc || null) !== acc;
    Object.assign(p, { name, avatar, acc, online: true });
    if (changed) sync();
    return;
  }
  if (!p) return;
  if (!p.online || p.left) { p.online = true; p.left = false; sync(); }
  if (msg.t === 'forfeit') { p.left = true; p.forfeit = true; p.online = false; H.seen.delete(id); hostAfterForfeit(p.name); return; }
  if (msg.t === 'bid' || msg.t === 'pass') { AU.message(p, msg); return; }
  if (msg.t === 'qpick' || msg.t === 'qunpick' || msg.t === 'guess') { QZ.message(p, msg); return; }
  if (msg.t === 'tprop' || msg.t === 'tok' || msg.t === 'tscore') { TL.message(p, msg); return; }
  if (msg.t === 'vote') { hostVote(p, String(msg.p || '')); return; }
  if (msg.t === 'joker') { hostJoker(p, String(msg.k || '')); return; }
  if (msg.t === 'react') { hostReact(p, msg.e); return; }
  if (msg.t === 'season') { const e = SEASON.cleanEntry(msg.e); if (e && p.acc === e.u) { g.season = { ...(g.season || {}), [e.u]: e }; sync(); } return; }
  if (msg.t === 'pick') hostSetPick(id, msg.song);
  if (msg.t === 'h2h' && p.acc && msg.table && typeof msg.table === 'object' && JSON.stringify(msg.table).length < 60000) {
    g.h2h = g.h2h || {};
    g.h2h[p.acc] = msg.table;
    sync();
  }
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
  if (song) {
    H.picks.set(pid, song);
    // Beste Stelle (Refrain) schon jetzt im Hintergrund suchen
    findHook(song.preview, LISTEN_MS / 1000).then(v => { song.hook = v; });
  } else H.picks.delete(pid);
  if (p.picked === !!song && before === song?.id) return; // doppelt angekommen
  p.picked = !!song;
  if (!hostCheckAllPicked()) sync();
}

/* ================= Aufgeben ================= */
// Jemand hat aufgegeben: Bleibt nur noch einer übrig, gewinnt er automatisch.
function hostAfterForfeit(name) {
  const g = S.game;
  if (!g || g.phase === 'lobby' || g.phase === 'final') return;
  const active = g.players.filter(p => !p.left);
  if (active.length > 1) { toast(`🏳️ ${name} hat aufgegeben`); sync(); hostCheckAllPicked(); return; }
  hostEndByForfeit(name);
}
function hostEndByForfeit(name) {
  const g = S.game;
  clearTimeout(H.timer);
  H.verdict = null;
  g.forfeit = { by: name };
  g.phase = 'final';
  sync(true);
}
function forfeit() {
  const g = S.game;
  if (!g) return;
  const me = g.players.find(p => p.id === cfg.id);
  if (S.role === 'host' && g.solo) { leave(true); return; }
  if (S.role === 'host') {
    // Host gibt auf → Spiel endet, die anderen sehen noch den Endstand
    if (me) Object.assign(me, { left: true, forfeit: true, online: false });
    hostEndByForfeit(me?.name || 'Host');
    if (myAcc()) settleFinal(g);
    setTimeout(() => { leave(true); toast('🏳️ Du hast aufgegeben.'); }, 900);
    return;
  }
  // Gast: eigene Niederlage in die ewige Bilanz eintragen, wenn genau ein Gegner übrig ist
  const acc = myAcc();
  const rest = g.players.filter(p => p.id !== cfg.id && !p.left);
  if (acc && g.gid && rest.length === 1 && rest[0].acc && rest[0].acc !== acc.u) ACC.recordGame(acc.u, g.gid, [{ acc: rest[0].acc, name: rest[0].name }], rest[0].acc);
  S.net?.send({ t: 'forfeit' });
  setTimeout(() => { leave(); toast('🏳️ Du hast aufgegeben.'); }, 400);
}

function hostCheckAllPicked() {
  const g = S.game;
  if (g?.phase !== 'pick') return false;
  // Wer nur kurz weg ist (App gewechselt), zählt weiter mit: gewartet wird, bis alle gewählt haben oder die Zeit um ist
  const active = g.players.filter(x => !x.left);
  if (active.length && active.every(x => x.picked)) { hostJudge(); return true; }
  return false;
}

function hostThemePhase() {
  const g = S.game;
  g.round += 1;
  g.phase = 'theme';
  hostSpin();
}

// Themen-Slotmaschine: 3 verschiedene Themen zur Wahl, oder im Zufallsmodus 3× dasselbe (Jackpot)
function hostSpin() {
  const g = S.game;
  clearTimeout(H.timer);
  const jackpot = g.settings.themeMode === 'random';
  const avoid = [...g.usedThemes, ...(cfg.recent || [])];
  const sug = [];
  while (sug.length < (jackpot ? 1 : 3)) {
    const t = randomTheme([...avoid, ...sug.map(x => x.t)], g.settings.pack);
    if (!sug.includes(t)) sug.push(t);
  }
  g.suggestions = sug.map(x => ({ t: x.t, e: x.e, d: x.d || '' }));
  g.slot = { id: Math.random().toString(36).slice(2, 8), at: Date.now(), jackpot };
  sync();
  if (jackpot) hostJackpotTimer();
}
function hostJackpotTimer() {
  const g = S.game;
  clearTimeout(H.timer);
  const wait = Math.max(0, g.slot.at + SLOT_STOPS[2] + JP_WAIT - Date.now());
  const id = g.slot.id;
  H.timer = setTimeout(() => { if (S.game?.phase === 'theme' && S.game.slot?.id === id) hostStartRound(S.game.suggestions[0].t); }, wait);
}

function hostStartRound(themeText) {
  const g = S.game;
  const p = themeProfile(themeText);
  g.theme = { t: p.t, e: p.e, d: p.d || '' };
  g.usedThemes.push(p.t);
  cfg.recent = [...(cfg.recent || []).filter(x => x !== p.t), p.t].slice(-90); save();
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

function judgePicks() {
  const g = S.game;
  const picks = [...H.picks.entries()].map(([playerId, song]) => ({ playerId, song }));
  const p = picks.length ? judge({ apiKey: cfg.apiKey, theme: g.theme.t, picks }) : Promise.resolve({ jury: 'app', results: [] });
  return { picks, verdict: p.catch(() => ({ jury: 'app', results: [] })) };
}

// Zeit um oder alle fertig: erst die Hörrunde (jeder Song 10 s), dabei bewertet die Jury schon im Hintergrund
async function hostJudge() {
  const g = S.game;
  if (g.phase !== 'pick' || H.closing) return;
  clearTimeout(H.timer);
  // kurz auf die Refrain-Suche warten (max. 2,5 s)
  H.closing = true;
  const songs = [...H.picks.values()];
  await Promise.race([Promise.all(songs.map(s => findHook(s.preview, LISTEN_MS / 1000).then(v => { s.hook = v; }))), new Promise(r => setTimeout(r, 2500))]);
  H.closing = false;
  if (S.game !== g || g.phase !== 'pick') return;
  const { picks, verdict } = judgePicks();
  H.verdict = verdict;
  if (!picks.length) return hostVerdict();
  const list = picks.map(x => ({ playerId: x.playerId, song: x.song })).sort(() => Math.random() - 0.5);
  g.phase = 'listen';
  g.listen = { list, idx: 0, endsAt: Date.now() + LISTEN_MS };
  sync();
  H.timer = setTimeout(hostListenNext, LISTEN_MS);
}

function hostListenNext() {
  const g = S.game;
  if (g?.phase !== 'listen') return;
  clearTimeout(H.timer);
  if (g.listen.idx < g.listen.list.length - 1) {
    g.listen.idx += 1;
    g.listen.endsAt = Date.now() + LISTEN_MS;
    sync();
    H.timer = setTimeout(hostListenNext, LISTEN_MS);
  } else if (voteOn(g) && g.listen.list.length >= 2) hostVotePhase();
  else hostVerdict();
}

/* ================= Publikumsvoting (ab 4 Spielern) ================= */
const voteOn = g => (g.kind || 'song') === 'song' && g.settings.vote !== false && g.players.filter(p => !p.left).length >= 4;
// Wer kann abstimmen? Alle aktiven Spieler, die einen fremden Song zur Auswahl haben.
const voters = g => g.players.filter(p => !p.left && g.listen?.list.some(x => x.playerId !== p.id));
function hostVotePhase() {
  const g = S.game;
  clearTimeout(H.timer);
  g.phase = 'vote';
  g.vote = { endsAt: Date.now() + VOTE_MS, v: {} };
  sync();
  H.timer = setTimeout(hostVerdict, VOTE_MS + 500);
}
function hostVote(p, target) {
  const g = S.game;
  if (g?.phase !== 'vote' || !p || p.id === target || !g.listen.list.some(x => x.playerId === target)) return;
  g.vote.v[p.id] = target;
  sync();
  if (voters(g).every(x => g.vote.v[x.id])) hostVerdict();
}
// Jury und Publikum zählen je 50 %
function mergeVotes(g, results) {
  const v = g.vote?.v || {};
  const n = Object.keys(v).length;
  if (!g.vote || !n) return;
  for (const r of results) {
    const votes = Object.values(v).filter(t => t === r.playerId).length;
    const possible = n - (v[r.playerId] ? 1 : 0);
    r.jury = r.score;
    r.votes = votes;
    r.aud = possible ? Math.round(votes / possible * 100) : 0;
    r.score = Math.round((r.jury + r.aud) / 2);
    r.crowd = possible >= 2 && votes === possible;
  }
}

/* ================= Joker & Power-ups (in der Lobby einschaltbar) ================= */
function hostJoker(p, k) {
  const g = S.game;
  const j = JOKERS.find(x => x[0] === k);
  if (!g || !p || p.left || !j || !g.settings.jokers || (g.kind || 'song') !== 'song' || (p.jk || []).includes(k) || g.phase !== j[4]) return;
  if (k === 'x2') g.x2 = { ...(g.x2 || {}), [p.id]: g.round };
  if (k === 'thief') {
    const left = g.endsAt - Date.now();
    if (left < 15000) return;
    const now = Math.max(10000, Math.round(left / 2));
    g.endsAt = Date.now() + now;
    clearTimeout(H.timer);
    H.timer = setTimeout(hostJudge, now + 600);
  }
  if (k === 'spy') {
    const other = [...H.picks.entries()].filter(([id]) => id !== p.id);
    if (!other.length) return;
    const [id, song] = other[Math.floor(Math.random() * other.length)];
    g.spy = { ...(g.spy || {}), [p.id]: { round: g.round, of: g.players.find(x => x.id === id)?.name || '?', song: { title: song.title, artist: song.artist, art: song.art } } };
  }
  p.jk = [...(p.jk || []), k];
  g.jflash = { by: p.name, k, at: Date.now() };
  if (k === 'reroll') { hostSpin(); return; }
  sync();
}
function useJoker(k) {
  const g = S.game;
  const j = JOKERS.find(x => x[0] === k);
  if (!g || !j) return;
  if (k === 'thief' && g.endsAt + (S.role === 'guest' ? S.clock : 0) - Date.now() < 15000) { toast('Zu spät: weniger als 15 Sekunden übrig.'); return; }
  if (k === 'spy' && !g.players.some(p => p.id !== cfg.id && p.picked)) { toast('Noch hat kein Gegner gewählt.'); return; }
  if (!confirm(`${j[1]} ${j[2]} einsetzen? ${j[3]}. Jeden Joker gibt es nur einmal pro Spiel.`)) return;
  if (S.role === 'host') hostJoker(me(), k);
  else S.net?.send({ t: 'joker', k });
}
function jokerBar(g, phase) {
  if (!g.settings.jokers || (g.kind || 'song') !== 'song') return '';
  const mine = me();
  if (!mine || mine.left) return '';
  const list = JOKERS.filter(j => j[4] === phase);
  return `<div class="jokers"><p class="lbl">🃏 Deine Joker</p><div class="jrow">${list.map(([k, e, t]) => {
    const used = (mine.jk || []).includes(k);
    const active = k === 'x2' && g.x2?.[cfg.id] === g.round;
    return `<button class="joker ${used ? 'used' : ''} ${active ? 'active' : ''}" data-act="joker" data-k="${k}" ${used ? 'disabled' : ''}><span>${e}</span><small>${t}</small></button>`;
  }).join('')}</div></div>`;
}

/* ================= Teams 2 gegen 2 (nur bei genau 4 Spielern) ================= */
const TEAM_LOOK = [['Team Rot', '🔴', 'red'], ['Team Blau', '🔵', 'blue']];
function makeTeams(g) {
  const act = g.players.filter(p => !p.left);
  if ((g.kind || 'song') !== 'song' || !g.settings.teams || act.length !== 4) { g.teams = null; return; }
  const ids = act.map(p => p.id).sort(() => Math.random() - 0.5);
  g.teams = TEAM_LOOK.map(([n, e, c], i) => ({ n, e, c, ids: ids.slice(i * 2, i * 2 + 2), wins: 0 }));
}
const teamOf = (g, id) => g.teams?.find(t => t.ids.includes(id)) || null;
const teamScore = (g, t) => t.ids.reduce((s, id) => s + (g.players.find(p => p.id === id)?.score || 0), 0);
function teamWinner(g) {
  if (!g.teams) return null;
  const [a, b] = g.teams;
  const sa = winsMode(g) ? a.wins * 1e6 + teamScore(g, a) : teamScore(g, a), sb = winsMode(g) ? b.wins * 1e6 + teamScore(g, b) : teamScore(g, b);
  if (g.forfeit) { const al = a.ids.every(id => g.players.find(p => p.id === id)?.left), bl = b.ids.every(id => g.players.find(p => p.id === id)?.left); if (al !== bl) return al ? b : a; }
  return sa === sb ? null : sa > sb ? a : b;
}
function teamCard(g) {
  if (!g.teams) return '';
  const lead = teamWinner(g);
  return `<div class="teams">${g.teams.map(t => `<div class="team ${t.c} ${lead === t ? 'lead' : ''}"><b>${t.e} ${t.n}</b><span>${t.ids.map(id => { const p = g.players.find(x => x.id === id); return p ? avatarEl(p) : ''; }).join('')}</span><strong>${teamScore(g, t)}</strong>${winsMode(g) ? `<small>${t.wins}/${g.settings.target} 🏆</small>` : `<small>${t.wins} ${t.wins === 1 ? 'Rundensieg' : 'Rundensiege'}</small>`}</div>`).join('')}</div>`;
}

/* ================= Live-Reaktionen ================= */
let lastReact = 0;
function react(e) {
  if (!REACTS.includes(e) || !S.game || Date.now() - lastReact < 350) return;
  lastReact = Date.now();
  floatEmoji(e, cfg.name);
  if (S.role === 'host') S.net?.fx({ e, id: cfg.id, n: cfg.name });
  else S.net?.send({ t: 'react', e });
}
function hostReact(p, e) {
  if (!REACTS.includes(e)) return;
  const now = Date.now();
  const list = (H.rx = H.rx || new Map()).get(p.id) || [];
  const recent = list.filter(t => now - t < 3000);
  if (recent.length >= 6) return; // nicht zuspammen
  H.rx.set(p.id, [...recent, now]);
  floatEmoji(e, p.name);
  S.net?.fx({ e, id: p.id, n: p.name });
}
function guestReact(m) {
  if (!m || m.id === cfg.id || !REACTS.includes(m.e)) return;
  floatEmoji(m.e, String(m.n || '').slice(0, 16));
}
function floatEmoji(e, name) {
  if (document.querySelectorAll('.femo').length > 24 || document.visibilityState !== 'visible') return;
  const d = document.createElement('div');
  d.className = 'femo';
  d.style.left = (8 + Math.random() * 78) + '%';
  d.style.setProperty('--dx', (Math.random() * 60 - 30) + 'px');
  d.innerHTML = `<span>${esc(e)}</span>${name ? `<small>${esc(name)}</small>` : ''}`;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 2700);
}
const reactBar = () => `<div class="reacts">${REACTS.map(e => `<button data-react="${e}" aria-label="Reaktion ${e}">${e}</button>`).join('')}</div>`;

const isOver = g => g.teams && winsMode(g) ? (() => { const [a, b] = g.teams; return (Math.max(a.wins, b.wins) >= g.settings.target && a.wins !== b.wins) || g.round >= 40; })()
  : g.settings.mode === 'wins'
  ? (() => { const top = Math.max(0, ...g.players.map(p => p.wins || 0)); return top >= g.settings.target && g.players.filter(p => (p.wins || 0) === top).length === 1; })() || g.round >= 40
  : g.round >= g.settings.rounds;

async function hostVerdict() {
  const g = S.game;
  if (g.phase !== 'pick' && g.phase !== 'listen' && g.phase !== 'vote') return;
  clearTimeout(H.timer);
  const round = g.round;
  g.phase = 'judging';
  sync();
  if (!H.verdict) H.verdict = judgePicks().verdict;
  const res = await H.verdict;
  H.verdict = null;
  if (S.game !== g || g.round !== round || g.phase !== 'judging') return;
  g.jury = res.jury;
  mergeVotes(g, res.results);
  // Aufsteigend sortiert: der Sieger wird zuletzt aufgedeckt
  g.results = res.results.sort((a, b) => a.score - b.score);
  const top = g.results.length ? g.results[g.results.length - 1].score : 0;
  g.players.forEach(p => { p.last = 0; });
  for (const r of g.results) {
    const p = g.players.find(x => x.id === r.playerId);
    r.win = r.score === top;
    r.x2 = g.x2?.[r.playerId] === g.round; // Joker: doppelte Punkte
    const pts = r.score * (r.x2 ? 2 : 1);
    if (p) { p.score += pts; p.last = pts; if (r.win && !g.teams) p.wins = (p.wins || 0) + 1; }
    if (!r.win) delete r.why; // ausführliche Begründung nur für den Sieger
  }
  let winners = g.results.filter(r => r.win).map(r => g.players.find(p => p.id === r.playerId)?.name).filter(Boolean);
  if (g.teams) {
    // Teams: die Punkte beider Spieler zählen zusammen, das Team mit mehr Punkten gewinnt die Runde
    const sums = g.teams.map(t => t.ids.reduce((s, id) => s + (g.players.find(p => p.id === id)?.last || 0), 0));
    const best = Math.max(...sums);
    g.teamRound = sums;
    g.teams.forEach((t, i) => { if (sums[i] === best && best > 0) { t.wins += 1; t.ids.forEach(id => { const p = g.players.find(x => x.id === id); if (p) p.wins = (p.wins || 0) + 1; }); } });
    winners = g.teams.filter((t, i) => sums[i] === best && best > 0).map(t => `${t.e} ${t.n}`);
  }
  g.vote = null;
  const best = g.results.filter(r => r.win).map(r => ({ title: r.song.title, artist: r.song.artist, art: r.song.art, url: r.song.url }));
  g.history.push({ theme: g.theme, winners, top, songs: best });
  g.listen = null;
  g.phase = 'reveal';
  g.revealIdx = 0;
  sync();
}

function hostNext() {
  const g = S.game;
  buzz();
  if (g.phase === 'reveal' && g.revealIdx < g.results.length) { g.revealIdx += 1; return sync(); }
  if (isOver(g)) { g.phase = 'final'; return sync(); }
  hostThemePhase();
}

function hostRestart() {
  const g = S.game;
  Object.assign(g, { phase: 'lobby', round: 0, theme: null, usedThemes: [], results: [], revealIdx: 0, history: [], listen: null, slot: null, gid: null, h2h: null, a: null, forfeit: null, q: null, qh: null, t: null, th: null, vote: null, teams: null, teamRound: null, x2: null, spy: null, jflash: null, season: null });
  QZ.reset(); TL.reset();
  g.players = g.players.filter(p => p.online);
  g.players.forEach(p => { p.score = 0; p.wins = 0; p.last = 0; p.picked = false; p.jk = []; p.hits = 0; });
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
    S.game.settings = { themeMode: 'choose', pack: 'rap', mode: 'rounds', target: 5, aTheme: 'random', budget: 20, slots: 3, bidTime: 10, qSource: 'players', qRounds: 2, qSongs: 10, qTime: 20, tDiff: 'normal', tLen: 3, tMode: 'medley', vote: true, jokers: false, teams: false, ...S.game.settings };
    QZ.restore(saved.quiz);
    const ph = S.game.phase;
    if (ph === 'judging') { S.game.phase = 'listen'; setTimeout(hostVerdict, 0); }
    if (ph === 'vote') { H.verdict = judgePicks().verdict; H.timer = setTimeout(hostVerdict, Math.max(0, S.game.vote.endsAt - Date.now())); }
    if (ph === 'listen') { H.verdict = judgePicks().verdict; H.timer = setTimeout(hostListenNext, Math.max(0, S.game.listen.endsAt - Date.now())); }
    if (ph === 'theme' && S.game.slot?.jackpot) setTimeout(hostJackpotTimer, 0);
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
  S.resume = null;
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
  clockS.length = 0; S.clock = 0; S.resume = null;
  S.joinCode = code;
  setBusy('Suche Raum ' + code + '…');
  try {
    S.role = 'guest';
    if (saved?.myPick) S.myPick = saved.myPick;
    if (saved?.qPick) S.qPick = saved.qPick;
    S.net = await joinRoom(code, { id: cfg.id, state: guestState, status: setConn, react: guestReact });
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
  S.net.send({ t: 'hello', name: cfg.name, avatar: cfg.avatar, acc: myAcc()?.u || '' });
}

// Uhrzeit-Unterschied zum Host: kleinster gemessener Abstand der letzten 2 Minuten.
// (Verspätete oder gespeicherte alte Nachrichten sind immer „zu spät“, darum zählt das Minimum.)
const clockS = [];
function clockSample(ts) {
  const now = Date.now();
  clockS.push([now, now - ts]);
  while (clockS.length > 1 && (now - clockS[0][0] > 120000 || clockS.length > 80)) clockS.shift();
  const m = Math.min(...clockS.map(x => x[1]));
  S.clock = Math.abs(m) > 800 ? m : 0;
}
function guestState(g) {
  if (S.role !== 'guest') return;
  if (g.closed) { leave(); toast('Der Host hat das Spiel beendet.'); return; }
  const prev = S.game;
  if (prev && g.ts && prev.ts && g.ts < prev.ts) return; // veraltete Nachricht
  S.game = g;
  // Uhrzeit-Unterschied grob schätzen (nur große Abweichungen zählen)
  if (g.ts) clockSample(g.ts);
  if (g.phase === 'pick' && prev && (prev.phase !== 'pick' || prev.round !== g.round)) {
    S.myPick = null; S.results = []; S.query = '';
  }
  if (g.phase === 'tpick' && prev && (prev.phase !== 'tpick' || prev.round !== g.round)) { S.results = []; S.query = ''; }
  if (g.phase === 'qpick' && prev && (prev.phase !== 'qpick' || prev.round !== g.round)) { S.qPick = null; S.results = []; S.query = ''; }
  // Neuer Song zum Raten: Suchfeld leeren
  if (g.phase === 'qguess' && prev && (prev.phase !== 'qguess' || prev.q?.idx !== g.q?.idx)) { S.results = []; S.query = ''; }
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

function leave(keep = false) {
  try { S.net?.close(keep); } catch {}
  clearTimeout(H.timer); clearInterval(H.beat); clearInterval(guestPing);
  player.stop(); deck.stop(); TL.reset();
  document.body.classList.remove('tiles-on');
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
  const au = cfg.game === 'auction', qz = cfg.game === 'quiz', tl = cfg.game === 'tiles';
  return `
  <section class="screen home ${au ? 'is-auction' : ''} ${qz ? 'is-quiz' : ''} ${tl ? 'is-tiles' : ''}">
    <button class="burger" data-act="menu" aria-label="Spiel wechseln"><i></i><i></i><i></i></button>
    ${S.menu ? gameMenu() : ''}
    <header class="logo">
      ${au ? '<div class="gavel" aria-hidden="true">🔨</div>' : '<div class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>'}
      ${au ? '<h1>BIETER<br><span>DUELL</span></h1><p>Gleiches Startgeld. Bieten. Bauen. Wer hat das beste Loadout?</p>'
        : qz ? '<h1>ERRATE<br><span>DEN SONG</span></h1><p>Song läuft. Erkennen. Schneller sein als die anderen.</p>'
        : tl ? '<h1>TASTEN<br><span>DUELL</span></h1><p>Lied wählen. Tasten im Takt treffen. Mehr Punkte gewinnt.</p>'
        : '<h1>SONG<br><span>BATTLE</span></h1><p>Thema. Song. Jury. Wer hat den besseren Geschmack?</p>'}
    </header>
    <div class="card">
      <label class="lbl" for="name">Dein Name</label>
      <div class="namerow">
        <button class="av big" id="avbtn" aria-label="Avatar wählen">${esc(cfg.avatar)}</button>
        <input id="name" maxlength="16" autocomplete="nickname" placeholder="z. B. Edin" value="${esc(cfg.name)}" ${myAcc() ? 'readonly' : ''}>
      </div>
      ${myAcc() ? `<button class="accrow" data-act="account">👤 Angemeldet als <b>@${esc(myAcc().u)}</b> <i>›</i></button>` : `<button class="accrow" data-act="account">👤 Konto erstellen oder anmelden <i>›</i></button>`}
      <div class="avgrid" id="avgrid" hidden>${AVATARS.map(a => `<button data-av="${a}" class="${a === cfg.avatar ? 'on' : ''}">${a}</button>`).join('')}</div>
    </div>
    ${S.resume && !code ? `
    <div class="card resume-card">
      <p>🔁 Du warst noch in einem Spiel${S.resume.saved.game?.code || S.resume.saved.code ? ` (Raum <b>${esc(S.resume.saved.game?.code || S.resume.saved.code)}</b>)` : ''}.</p>
      <div class="row2"><button class="btn primary" data-act="resume">Fortsetzen</button><button class="btn" data-act="noresume">✕ Nein danke</button></div>
    </div>` : ''}
    ${code ? `
    <div class="card invite">
      <p>Du wurdest eingeladen in Raum</p>
      <div class="code small">${code.split('').map(c => `<b>${c}</b>`).join('')}</div>
      <button class="btn primary" data-act="join" data-code="${code}">Beitreten</button>
    </div>` : ''}
    <button class="btn primary big" data-act="create">${au ? '🔨 Bieterduell erstellen' : qz ? '🎧 Raten-Spiel erstellen' : tl ? '🎹 Tasten-Duell erstellen' : '🎤 Spiel erstellen'}</button>
    ${qz || tl ? `<button class="btn big solo-btn" data-act="solo">🎯 Allein spielen</button>` : ''}
    <div class="card joinbox">
      <label class="lbl" for="code">Mit Code beitreten</label>
      <div class="joinrow">
        <input id="code" class="codeinp" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABCDE" value="${esc(S.joinCode)}">
        <button class="btn" data-act="joincode">Los</button>
      </div>
    </div>
    ${tl ? `<details class="card how">
      <summary>So geht's</summary>
      <ol>
        <li>Einer erstellt das Spiel und schickt den Code oder Einladungslink. Oder du tippst auf <b>🎯 Allein spielen</b> und jagst deine Rekorde.</li>
        <li>Einer sucht ein Lied aus Apple Music, z. B. <i>„Flashing Lights“</i>. Der andere spielt mit oder schlägt ein anderes vor.</li>
        <li>Die App erkennt das Tempo (BPM) des Liedes und setzt die Tasten genau auf die Schläge. Alle bekommen dieselben Tasten.</li>
        <li>Tasten fallen in 4 Spuren und werden mit der Zeit schneller. Tipp jede Taste an: 100 Punkte plus Combo. Tippst du, wenn sie unten ankommt (im Takt), gibt es PERFEKT +50.</li>
        <li>Lange Tasten: kurz antippen reicht. Wer sie gedrückt hält, bis sie durch sind, bekommt Extra-Punkte und einen Bonus. Daneben tippen kostet die Combo.</li>
        <li>Länger spielen: Im Medley kommen nach eurem Lied weitere Hits vom selben Artist (bis 2,5 Minuten).</li>
        <li>Wer mehr Punkte hat, gewinnt das Lied. Danach: Revanche, neues Lied oder Ende.</li>
      </ol>
    </details>` : qz ? `<details class="card how">
      <summary>So geht's</summary>
      <ol>
        <li>Einer erstellt das Spiel und schickt den Code oder Einladungslink.</li>
        <li>Entweder sucht jeder heimlich einen Song aus Apple Music aus, oder die App spielt zufällige Hits.</li>
        <li>Nach einem 3-2-1 läuft der Song bei allen gleichzeitig.</li>
        <li>Such den Song im ganzen Apple-Music-Katalog und tipp auf den richtigen Treffer. 3 Versuche.</li>
        <li>Je schneller du richtig liegst, desto mehr Punkte (100 bis 30). Nur der Artist richtig: 20 Punkte.</li>
        <li>Wer den Song ausgesucht hat, bekommt 15 Punkte für jeden, der ihn erkennt.</li>
      </ol>
    </details>` : au ? `<details class="card how">
      <summary>So geht's</summary>
      <ol>
        <li>Einer erstellt das Spiel und schickt den Code oder Einladungslink.</li>
        <li>Es gibt ein Thema, z. B. <i>„Das perfekte Wohnzimmer“</i>, und jeder startet mit dem gleichen Geld, z. B. 20 €.</li>
        <li>Gegenstände kommen nacheinander. Wer am meisten bietet, bekommt sie. Wer passt, ist für dieses Teil raus.</li>
        <li>Jeder kann z. B. 3 Teile kaufen. Teile einteilen: Gibst du alles am Anfang aus, bleibt nichts für die guten Sachen!</li>
        <li>Am Ende bewertet die Jury (mit Key die KI) jedes Loadout. Übriges Geld bringt einen Spar-Bonus.</li>
      </ol>
    </details>` : `<details class="card how">
      <summary>So geht's</summary>
      <ol>
        <li>Einer erstellt das Spiel und schickt den Code oder Einladungslink.</li>
        <li>Jede Runde gibt es ein Thema, z. B. <i>„Aggressiver Rap – maximale Aura“</i>.</li>
        <li>Alle suchen heimlich einen passenden Song aus dem ganzen Apple-Music-Katalog.</li>
        <li>Danach läuft jeder Song 10 Sekunden in der Hörrunde: diskutiert, wer gewinnt!</li>
        <li>Die Jury bewertet jeden Song mit 0–100 Punkten. Die Songs werden nacheinander aufgedeckt, der beste zum Schluss, mit Begründung.</li>
        <li>Gespielt wird auf feste Runden (meiste Punkte gewinnt) oder bis jemand zuerst z. B. 5 Runden gewonnen hat.</li>
      </ol>
    </details>`}
    <button class="link" data-act="settings">⚙︎ Einstellungen</button>
  </section>`;
}

function gameMenu() {
  const games = [['song', '🎤', 'Song Battle', 'Songs zum Thema wählen, die Jury bewertet'], ['quiz', '🎧', 'Errate den Song', 'Song erkennen, in Apple Music finden, schneller sein'], ['tiles', '🎹', 'Tasten-Duell', 'Lied wählen, Tasten im Takt treffen, 1 gegen 1'], ['auction', '🔨', 'Bieterduell', 'Gegenstände ersteigern, bestes Loadout bauen']];
  return `<div class="gmenu-wrap" data-act="menu"><nav class="gmenu" data-act="noop">
    <p class="lbl">Spiel wählen</p>
    ${games.map(([id, e, t, d]) => `<button class="gm ${(cfg.game || 'song') === id ? 'on' : ''}" data-act="pickgame" data-g="${id}"><span>${e}</span><div><b>${t}</b><small>${d}</small></div>${(cfg.game || 'song') === id ? '<i>✓</i>' : ''}</button>`).join('')}
    <hr>
    <button class="gm small" data-act="season"><span>🏅</span><div><b>Saison & Erfolge</b></div></button>
    <button class="gm small" data-act="account"><span>👤</span><div><b>Konto</b></div></button>
    <button class="gm small" data-act="settings"><span>⚙︎</span><div><b>Einstellungen</b></div></button>
  </nav></div>`;
}

function vAccount() {
  const me = myAcc();
  if (me) {
    const tot = ACC.totals(me.u);
    const rivals = Object.keys(ACC.h2hAll(me.u)).map(o => ({ o, ...ACC.h2h(me.u, o) })).sort((a, b) => b.games - a.games);
    return `
  <section class="screen">
    <div class="top"><button class="back" data-act="home">‹ Zurück</button><h2>Konto</h2><span></span></div>
    <div class="card center acct">
      <div class="av big">${esc(cfg.avatar)}</div>
      <h3>${esc(me.name)}</h3><p class="hint">@${esc(me.u)}</p>
      <div class="stats"><div><b>${tot.games}</b><small>Spiele</small></div><div><b>${tot.wins}</b><small>Siege</small></div><div><b>${tot.games ? Math.round(tot.wins / tot.games * 100) : 0}%</b><small>Siegquote</small></div></div>
    </div>
    <div class="card"><p class="lbl">🤝 Ewige Bilanz</p>
      ${rivals.length ? `<ul class="rivals">${rivals.map(r => `<li><span class="pn">${esc(r.name)}</span><small>${r.games} Spiele</small><b class="${r.me > r.them ? 'lead' : r.me < r.them ? 'behind' : ''}">${r.me} : ${r.them}</b></li>`).join('')}</ul>`
        : '<p class="hint">Noch keine Spiele gegen andere Konten. Sobald ihr beide angemeldet spielt, wird hier mitgezählt.</p>'}
    </div>
    <button class="btn" data-act="logout">Abmelden</button>
    <button class="link danger" data-act="delacc">Konto von diesem Handy löschen</button>
  </section>`;
  }
  const reg = S.accTab === 'register';
  return `
  <section class="screen">
    <div class="top"><button class="back" data-act="home">‹ Zurück</button><h2>Konto</h2><span></span></div>
    <div class="seg acctab"><button data-tab="login" class="${reg ? '' : 'on'}">Anmelden</button><button data-tab="register" class="${reg ? 'on' : ''}">Registrieren</button></div>
    <div class="card">
      <label class="lbl" for="au">Username</label>
      <input id="au" maxlength="16" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="z. B. edin" value="${esc(S.accUser || cfg.name || '')}">
      <label class="lbl" for="ap" style="margin-top:12px">Passwort</label>
      <input id="ap" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" placeholder="mind. 4 Zeichen">
      ${reg ? `<label class="lbl" for="ap2" style="margin-top:12px">Passwort wiederholen</label><input id="ap2" type="password" autocomplete="new-password">` : ''}
    </div>
    <button class="btn primary big" data-act="${reg ? 'register' : 'login'}">${reg ? '✨ Konto erstellen' : '🔓 Anmelden'}</button>
    <p class="hint center">Mit Konto zählt Song Battle, wie oft du gegen andere Konten gewonnen hast, und zeigt es am Ende jedes Spiels. Das Konto liegt auf diesem Handy, die Bilanz wird nach jedem Spiel mit deinen Gegnern abgeglichen.</p>
  </section>`;
}

function vSettings() {
  return `
  <section class="screen">
    <div class="top"><button class="back" data-act="home">‹ Zurück</button><h2>Einstellungen</h2><span></span></div>
    <div class="card">
      <p class="lbl">📡 Gerade online</p>
      <div id="online"><p class="hint">Verbinde…</p></div>
    </div>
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
    <div class="card">
      <p class="lbl">Hörrunde</p>
      <button class="srow" data-act="settransition"><span>🔀</span><div><b>Übergang zwischen den Songs</b><small>Überblenden wie ein DJ, mit Riser-Sound und Animation</small></div><i class="sw ${cfg.transition ? 'on' : ''}"></i></button>
    </div>
    <button class="btn primary" data-act="savesettings">Speichern</button>
    <div class="card">
      <p class="lbl">Freunde einladen</p>
      <button class="srow" data-act="shareapp"><span>💌</span><div><b>Spiel mit Freunden teilen</b><small>Link per WhatsApp, Insta, SMS … verschicken</small></div><i>›</i></button>
      <button class="srow" data-act="copyapp"><span>🔗</span><div><b>Link kopieren</b><small class="applink">${esc(appLink())}</small></div><i>⧉</i></button>
    </div>
    <div class="card">
      <p class="lbl">App</p>
      <button class="srow" data-act="news"><span>📰</span><div><b>Was ist neu</b><small>Version ${CHANGELOG[0].version} · ${esc(CHANGELOG[0].title)}</small></div><i>›</i></button>
      <button class="srow" data-act="update"><span>🔄</span><div><b>Nach Updates suchen</b><small>Updates kommen normalerweise automatisch</small></div><i>›</i></button>
    </div>
  </section>`;
}

function lobbyBadge(p) {
  const me = myAcc();
  if (p.id === cfg.id) return p.acc ? `<span class="accb">@${esc(p.acc)}</span>` : '';
  if (!p.acc) return '';
  if (!me) return `<span class="accb">@${esc(p.acc)}</span>`;
  const r = ACC.h2h(me.u, p.acc);
  return `<span class="accb" title="Ewige Bilanz">🤝 ${r.me}:${r.them}</span>`;
}
function playersList(g, showPicked) {
  return `<ul class="players">${g.players.map(p => `
    <li class="${p.online ? '' : 'off'} ${p.id === cfg.id ? 'me' : ''}">
      ${avatarEl(p)}<span class="pn">${esc(p.name)}${p.id === g.hostId ? ' <i title="Host">👑</i>' : ''}</span>
      ${showPicked ? `<span class="tick ${p.picked ? 'on' : ''}">${p.picked ? '✓' : '…'}</span>` : g.phase === 'lobby' ? lobbyBadge(p) : `<span class="pts">${p.score}</span>`}
    </li>`).join('')}</ul>`;
}

function vLobby() {
  const g = S.game;
  const link = inviteLink();
  return `
  <section class="screen lobby">
    <div class="top"><button class="back" data-act="leave">‹ Verlassen</button><h2>${g.solo && g.players.length === 1 ? '🎯 Allein spielen' : g.kind === 'auction' ? '🔨 Lobby' : g.kind === 'quiz' ? '🎧 Lobby' : g.kind === 'tiles' ? '🎹 Lobby' : 'Lobby'}</h2><span></span></div>
    ${g.solo && g.players.length === 1 ? `<div class="card center solo-card"><p>🎯 <b>Solo-Modus</b>: du spielst allein${g.kind === 'tiles' ? ' und jagst deinen Rekord pro Lied' : ''}.</p><button class="btn" data-act="unsolo">👥 Doch mit Freunden spielen</button></div>` : `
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
    </div>`}
    ${isHost() && g.kind === 'tiles' ? `
    <div class="card">${TL.lobbySettings(g)}</div>
    <button class="btn primary big" data-act="start">${g.players.length < 2 ? '🎯 Allein spielen' : '🎹 Duell starten'}</button>
    ${g.players.length < 2 && !g.solo ? '<p class="hint center">Allein spielen oder warten, bis jemand beitritt.</p>' : ''}
    ` : g.kind === 'tiles' ? `
    <div class="card center wait"><div class="dots"><i></i><i></i><i></i></div><p>Warte, bis der Host startet…</p><p class="hint">${TL.lobbyHint(g)}</p></div>
    ` : isHost() && g.kind === 'quiz' ? `
    <div class="card">${QZ.lobbySettings(g)}</div>
    <button class="btn primary big" data-act="start" ${g.players.length < 2 && !soloOk(g) ? 'disabled' : ''}>${g.players.length >= 2 ? '🎧 Raten starten' : soloOk(g) ? '🎯 Allein raten' : 'Warte auf Mitspieler…'}</button>
    ${g.players.length < 2 && !soloOk(g) ? '<p class="hint center">Allein geht es mit 🏆 Klassiker oder 🎲 Zufalls-Hits.</p>' : ''}
    ` : g.kind === 'quiz' ? `
    <div class="card center wait"><div class="dots"><i></i><i></i><i></i></div><p>Warte, bis der Host startet…</p><p class="hint">${QZ.lobbyHint(g)}</p></div>
    ` : isHost() && g.kind === 'auction' ? `
    <div class="card">${AU.lobbySettings(g)}</div>
    <button class="btn primary big" data-act="start" ${g.players.length < 2 ? 'disabled' : ''}>${g.players.length < 2 ? 'Warte auf Mitspieler…' : '🔨 Bieterduell starten'}</button>
    ` : g.kind === 'auction' ? `
    <div class="card center wait"><div class="dots"><i></i><i></i><i></i></div><p>Warte, bis der Host startet…</p><p class="hint">${AU.lobbyHint(g)}</p></div>
    ` : isHost() ? `
    <div class="card">
      <p class="lbl">Themen</p>
      <div class="seg" data-set="pack">${PACKS.map(([v, l]) => `<button data-v="${v}" class="${(g.settings.pack || 'rap') === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      <p class="hint pack-hint">${packText(g.settings.pack)}</p>
      <div class="seg" data-set="themeMode">${[['choose', '🎰 Host wählt aus 3'], ['random', '🎲 Komplett zufällig']].map(([v, l]) => `<button data-v="${v}" class="${g.settings.themeMode === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      <p class="lbl">Spielmodus</p>
      <div class="seg" data-set="mode">${[['rounds', '🔢 Feste Runden'], ['wins', '🏆 Wer zuerst …']].map(([v, l]) => `<button data-v="${v}" class="${g.settings.mode === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      ${g.settings.mode === 'wins' ? `
      <p class="lbl">Rundensiege zum Gewinnen</p>
      <div class="seg" data-set="target">${[3, 5, 7, 10].map(n => `<button data-v="${n}" class="${g.settings.target === n ? 'on' : ''}">${n}</button>`).join('')}</div>` : `
      <p class="lbl">Runden</p>
      <div class="seg" data-set="rounds">${[3, 5, 7, 10].map(n => `<button data-v="${n}" class="${g.settings.rounds === n ? 'on' : ''}">${n}</button>`).join('')}</div>`}
      <p class="lbl">Zeit pro Song-Wahl</p>
      <div class="seg" data-set="time">${[45, 60, 90, 120, 180].map(n => `<button data-v="${n}" class="${g.settings.time === n ? 'on' : ''}">${n < 120 ? n + 's' : n / 60 + 'm'}</button>`).join('')}</div>
      <p class="hint">Jury: ${g.jury === 'ki' ? '🤖 KI-Jury (Claude)' : '🎛️ App-Jury'} ${g.jury === 'ki' ? '' : '· KI-Jury in den Einstellungen aktivieren'}</p>
    </div>
    <div class="card">
      <p class="lbl">Extras</p>
      ${g.players.length > 3 ? toggleRow('vote', '👥', 'Publikumsvoting', 'Nach der Hörrunde stimmen alle ab. Jury und Publikum zählen je 50 %.', g.settings.vote !== false) : `<p class="hint locked">👥 Publikumsvoting: ab 4 Spielern</p>`}
      ${toggleRow('jokers', '🃏', 'Joker & Power-ups', 'Jeder hat einmal pro Spiel: ✖️2 Doppelte Punkte, ⏱️ Zeitdieb, 🕵️ Spion, 🎰 Neues Thema.', !!g.settings.jokers)}
      ${g.players.length === 4 ? toggleRow('teams', '🤝', 'Teams 2 gegen 2', 'Die Teams werden beim Start ausgelost. Die Punkte beider Spieler zählen zusammen.', !!g.settings.teams) : `<p class="hint locked">🤝 Teams 2 gegen 2: nur mit genau 4 Spielern</p>`}
    </div>
    <button class="btn primary big" data-act="start" ${g.players.length < 2 ? 'disabled' : ''}>${g.players.length < 2 ? 'Warte auf Mitspieler…' : '▶ Spiel starten'}</button>
    ` : `
    <div class="card center wait"><div class="dots"><i></i><i></i><i></i></div><p>Warte, bis der Host startet…</p>
      <p class="hint">${modeText(g)} · ${g.settings.time}s pro Wahl · ${(PACKS.find(x => x[0] === (g.settings.pack || 'rap')) || PACKS[0])[1]} · ${g.settings.themeMode === 'random' ? '🎲 Zufallsthemen' : '🎰 Host wählt Thema'} · ${g.jury === 'ki' ? '🤖 KI-Jury' : '🎛️ App-Jury'}${voteOn(g) ? ' · 👥 Publikumsvoting' : ''}${g.settings.jokers ? ' · 🃏 Joker' : ''}${g.settings.teams && g.players.length === 4 ? ' · 🤝 Teams 2 gegen 2' : ''}</p></div>`}
  </section>`;
}

const toggleRow = (k, e, t, d, on) => `<button class="srow" data-act="toggle" data-k="${k}"><span>${e}</span><div><b>${t}</b><small>${d}</small></div><i class="sw ${on ? 'on' : ''}"></i></button>`;
const packText = p => p === 'pop' ? 'Englischer Pop, TikTok-Trends & Mainstream-R&B: Drake, Bieber, Ariana & Co.' : p === 'mix' ? 'Alle Themen gemischt: Rap und Pop.' : 'Rap, Deutschrap, FR, NL, Drill & Co.';
const winsMode = g => (g.kind || 'song') === 'song' && g.settings.mode === 'wins';
const modeText = g => winsMode(g) ? `Wer zuerst ${g.settings.target} Runden gewinnt` : `${g.settings.rounds} Runden`;
function roundBadge(g) { return `<span class="rbadge">${winsMode(g) ? `Runde ${g.round} · Ziel ${g.settings.target} 🏆` : `Runde ${g.round}/${g.settings.rounds}`}</span>`; }

// Spielautomat mit drei Walzen. Jede Walze dreht durch zufällige Themen-Emojis und bleibt auf ihrem Thema stehen.
function slotElapsed(g) { return Date.now() - (S.role === 'guest' ? S.clock : 0) - g.slot.at; }
function slotHtml(g) {
  const jp = g.slot.jackpot;
  const el = slotElapsed(g);
  const reels = [0, 1, 2].map(r => {
    const final = g.suggestions[jp ? 0 : r];
    const n = 16 + r * 5;
    const items = [];
    for (let i = 0; i < n; i++) { const pool = themesFor(g.settings.pack); items.push(pool[Math.floor(Math.random() * pool.length)].e); }
    items.push(final.e);
    return `<div class="reel"><div class="strip" data-n="${n}" data-stop="${SLOT_STOPS[r]}">${items.map(e => `<span>${esc(e)}</span>`).join('')}</div></div>`;
  });
  const d = r => Math.max(0, SLOT_STOPS[r] - el) + 120;
  const done = Math.max(0, SLOT_STOPS[2] - el);
  const host = isHost();
  return `
  <div class="slot ${jp ? 'jp' : ''}" style="--done:${done + 150}ms">
    <div class="slot-head"><i></i><b>${jp ? 'JACKPOT-THEMA' : 'THEMEN-SLOT'}</b><i></i></div>
    <div class="reels">${reels.join('')}<div class="payline"></div></div>
    <div class="slot-lights">${'<i></i>'.repeat(9)}</div>
  </div>
  ${jp ? `
  <div class="jackpot" style="--d:${done + 150}ms">
    <div class="jp-flash">🎰 JACKPOT! 🎰</div>
    <div class="jp-theme"><span>${esc(g.suggestions[0].e)}</span>${esc(g.suggestions[0].t)}${g.suggestions[0].d ? `<small>${esc(g.suggestions[0].d)}</small>` : ''}</div>
    <div class="jp-bar"><i style="animation-duration:${Math.max(0, SLOT_STOPS[2] + JP_WAIT - el)}ms;animation-delay:0ms"></i></div>
    <p class="hint center">Gleich geht's los…${g.settings.jokers && !(me()?.jk || []).includes('reroll') ? '<br><small>Thema gefällt dir nicht? Jetzt noch den 🎰 Neues-Thema-Joker nehmen!</small>' : ''}</p>
    ${host ? `<button class="btn primary" data-act="jackpotgo">▶ Sofort starten</button>` : ''}
  </div>` : `
  <div class="themes">
    ${g.suggestions.map((x, r) => host
      ? `<button class="theme-opt slot-opt" style="--d:${d(r)}ms" data-theme="${esc(x.t)}"><span>${esc(x.e)}</span><div>${esc(x.t)}${x.d ? `<small>${esc(x.d)}</small>` : ''}</div></button>`
      : `<div class="theme-opt slot-opt" style="--d:${d(r)}ms"><span>${esc(x.e)}</span><div>${esc(x.t)}${x.d ? `<small>${esc(x.d)}</small>` : ''}</div></div>`).join('')}
  </div>
  <div class="slot-after" style="--d:${done + 300}ms">
  ${host ? `
    <button class="btn" data-act="reroll">🎰 Nochmal drehen</button>
    <div class="card">
      <label class="lbl" for="custom">Oder eigenes Thema</label>
      <div class="joinrow"><input id="custom" maxlength="80" placeholder="z. B. Song für den Abschlussball"><button class="btn primary" data-act="customtheme">OK</button></div>
    </div>` : `<p class="hint center">Der Host wählt eins der drei Themen…</p>`}
  </div>`}`;
}

// Walzen in Bewegung setzen (nach dem Rendern)
function spinReels() {
  const g = S.game;
  if (!g?.slot) return;
  const el = slotElapsed(g);
  document.querySelectorAll('.strip').forEach((s, r) => {
    const h = s.firstElementChild?.offsetHeight || 84; // offsetHeight: unabhängig von laufenden Einblend-Animationen
    const end = `translateY(${-s.dataset.n * h}px)`;
    const left = +s.dataset.stop - el;
    if (left <= 0) { s.style.transform = end; return; }
    s.style.transform = 'translateY(0)';
    s.getBoundingClientRect();
    s.style.transition = `transform ${left}ms cubic-bezier(.15,.7,.22,1.04)`;
    s.style.transform = end;
    setTimeout(() => buzz(r === 2 && g.slot.jackpot ? [40, 60, 40, 60, 80] : 18), left);
  });
}

function vTheme() {
  const g = S.game;
  if (!g.slot) g.slot = { id: 'x', at: 0, jackpot: false };
  return `
  <section class="screen theme-screen">
    <div class="top"><span></span>${roundBadge(g)}<span></span></div>
    ${slotHtml(g)}
    ${jokerBar(g, 'theme')}
    ${scoreStrip(g)}
  </section>`;
}

// Hörrunde: jeder Song 10 Sekunden, bevor die Jury ihr Urteil verrät
function vListen() {
  const g = S.game;
  const L = g.listen;
  const it = L.list[L.idx];
  const p = g.players.find(x => x.id === it.playerId) || { name: '?', avatar: '❓' };
  const last = L.idx >= L.list.length - 1;
  return `
  <section class="screen listen ${cfg.transition ? 'fx' : ''}">
    <div class="themehead small"><div class="th-top">${roundBadge(g)}<span class="jbadge">🎧 Hörrunde</span></div>
      <div class="th-title"><span>${esc(g.theme.e)}</span>${esc(g.theme.t)}</div>${g.theme.d ? `<p class="tdesc">${esc(g.theme.d)}</p>` : ''}</div>
    <div class="ldots">${L.list.map((_, i) => `<i class="${i < L.idx ? 'done' : i === L.idx ? 'on' : ''}"></i>`).join('')}</div>
    <div class="lcard" key="${L.idx}">
      <div class="lwho">${avatarEl(p)}<span>Song von <b>${esc(p.name)}</b>${p.id === cfg.id ? ' (du)' : ''}</span></div>
      <div class="lcover">${cover(it.song, 'xl')}<div class="eqbars ${it.song.preview ? '' : 'off'}"><i></i><i></i><i></i><i></i><i></i></div></div>
      <h3>${esc(it.song.title)}</h3>
      <p class="hint">${it.song.explicit ? '<em class="e">E</em>' : ''}${esc(it.song.artist)}${it.song.year ? ' · ' + it.song.year : ''}</p>
      ${it.song.preview ? '' : '<p class="hint">Keine Hörprobe verfügbar 🤷</p>'}
      <div class="lbar"><i id="lbar"></i></div><span class="ltime" id="ltime"></span>
    </div>
    <p class="hint center">🤔 Diskutiert: Wer holt sich die Runde?</p>
    <div class="row2">
      <button class="btn" data-act="mute">${cfg.mute ? '🔇 Ton aus' : '🔊 Ton an'}</button>
      <button class="btn" data-act="transition">${cfg.transition ? '🔀 Übergang an' : '⏹ Übergang aus'}</button>
      ${it.song.preview ? `<button class="btn" data-act="replay">↺ Nochmal</button>` : ''}
    </div>
    ${isHost() ? `<div class="sticky"><button class="btn primary big" data-act="listennext">${last ? '🏆 Zum Urteil der Jury' : '⏭ Nächster Song'}</button></div>` : ''}
  </section>`;
}

function vPick() {
  const g = S.game;
  const mine = me();
  if (S.myPick && mine?.picked) {
    return `
    <section class="screen pick">
      ${themeHeader(g)}
      ${g.theme.d ? `<p class="tdesc">ℹ️ ${esc(g.theme.d)}</p>` : ''}
      <div id="pstat">${pickStatus(g)}</div>
      ${spyCard(g)}${jokerBar(g, 'pick')}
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
    ${g.theme.d ? `<p class="tdesc">ℹ️ ${esc(g.theme.d)}</p>` : ''}
    <div id="pstat">${pickStatus(g)}</div>
    <div class="search">
      <input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Song oder Artist suchen…" value="${esc(S.query)}">
    </div>
    <div id="results" class="results">${resultsHtml()}</div>
    ${spyCard(g)}${jokerBar(g, 'pick')}
    <div class="donebar" id="donebar">${doneBar(g)}</div>
  </section>`;
}
function spyCard(g) {
  const s = g.spy?.[cfg.id];
  if (!s || s.round !== g.round) return '';
  return `<div class="card spy"><p class="lbl">🕵️ Spion: ${esc(s.of)} hat gewählt</p><div class="song">${cover(s.song)}<div class="meta"><b>${esc(s.song.title)}</b><span>${esc(s.song.artist)}</span></div></div></div>`;
}

function vVote() {
  const g = S.game;
  const my = g.vote.v[cfg.id];
  const canVote = voters(g).some(p => p.id === cfg.id);
  const done = voters(g).filter(p => g.vote.v[p.id]);
  return `
  <section class="screen vote">
    <div class="themehead small"><div class="th-top">${roundBadge(g)}<span class="jbadge">👥 Publikumsvoting</span></div>
      <div class="th-title"><span>${esc(g.theme.e)}</span>${esc(g.theme.t)}</div></div>
    <div class="lbar"><i id="vbar"></i></div><span class="ltime" id="vtime"></span>
    <p class="hint center">${canVote ? (my ? '✅ Abgestimmt! Du kannst noch wechseln.' : 'Welcher Song passt am besten zum Thema? Nicht den eigenen!') : 'Du schaust zu.'}<br><small>Jury und Publikum zählen je 50 %.</small></p>
    <div class="vlist">${g.listen.list.map(it => {
      const p = g.players.find(x => x.id === it.playerId) || { name: '?', avatar: '❓' };
      const own = it.playerId === cfg.id;
      return `<button class="vsong ${my === it.playerId ? 'on' : ''} ${own ? 'own' : ''}" data-act="vote" data-p="${esc(it.playerId)}" ${own || !canVote ? 'disabled' : ''}>
        ${cover(it.song)}<div class="meta"><b>${esc(it.song.title)}</b><span>${esc(it.song.artist)}</span><small>${own ? 'Dein Song' : 'von ' + esc(p.name)}</small></div>${my === it.playerId ? '<i>✓</i>' : ''}</button>`;
    }).join('')}</div>
    <div class="donebar"><span>${voters(g).map(p => `<i class="${g.vote.v[p.id] ? 'on' : ''}">${esc(p.avatar)}</i>`).join('')}</span><small>${done.length}/${voters(g).length} abgestimmt</small></div>
  </section>`;
}

function themeHeader(g) {
  return `<div class="themehead">
    <div class="th-top">${roundBadge(g)}<span class="timer" id="timer"></span></div>
    <div class="th-title"><span>${esc(g.theme.e)}</span>${esc(g.theme.t)}</div>
    <div class="tbar"><i id="tbar"></i></div>
  </div>`;
}

// Wer hat schon abgegeben? (wie bei „Errate den Song“)
function pickStatus(g) {
  const act = g.players.filter(p => !p.left);
  return `<div class="qstatus pstatus">${act.map(p => `<span class="qs ${p.picked ? 'ok' : ''}" title="${esc(p.name)}">${esc(p.avatar)}<i>${p.picked ? '✓' : '…'}</i></span>`).join('')}</div>
    <p class="hint center tiny pst-hint">${act.filter(p => p.picked).length}/${act.length} abgegeben${act.some(p => p.picked && p.id !== cfg.id) && g.settings.jokers && !(me()?.jk || []).includes('spy') ? ' · 🕵️ Spion-Joker möglich' : ''}</p>`;
}
function doneBar(g) {
  const n = g.players.filter(p => p.picked).length;
  const act = g.players.filter(p => !p.left);
  return `<span>${act.map(p => `<i class="${p.picked ? 'on' : ''}">${esc(p.avatar)}</i>`).join('')}</span><small>${n}/${act.length} fertig</small>`;
}

function resultsHtml() {
  if (S.searchErr) return `<p class="empty">${esc(S.searchErr)}</p>`;
  if (S.searching && !S.results.length) return `<p class="empty"><span class="dots"><i></i><i></i><i></i></span></p>`;
  const guessing = S.game?.phase === 'qguess';
  if (!S.results.length) return S.query.length >= 2 ? `<p class="empty">Nichts gefunden.</p>` : guessing ? `<p class="empty">Tipp Titel oder Artist ein und wähl den richtigen Song.<br><small>Ganzer Apple-Music-Katalog.</small></p>` : `<p class="empty">Tipp einen Song oder Artist ein.<br><small>Alle Songs aus Apple Music, mit 30-Sekunden-Hörprobe.</small></p>`;
  return S.results.map((s, i) => `
    <div class="song ${guessing ? 'guess' : ''}" data-i="${i}">
      ${cover(s)}
      <div class="meta"><b>${esc(s.title)}</b><span>${s.explicit ? '<em class="e">E</em>' : ''}${esc(s.artist)}${s.year ? ' · ' + s.year : ''}</span></div>
      ${guessing ? '<span class="gpick">Das ist er!</span>' : playBtn(s)}
    </div>`).join('');
}

function vJudging() {
  const g = S.game;
  return `
  <section class="screen center-screen">
    ${roundBadge(g)}
    <div class="bigicon pulse">${g.jury === 'ki' ? '🤖' : '🎛️'}</div>
    <h2>Die Jury berät…</h2>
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
    <div class="score"><div class="sbar"><i style="--w:${r.score}%"></i></div><strong>${r.score}</strong>${r.x2 ? '<em class="x2">✖️2</em>' : ''}</div>
    ${r.jury != null ? `<p class="vsplit">${g.jury === 'ki' ? '🤖' : '🎛️'} Jury <b>${r.jury}</b> · 👥 Publikum <b>${r.aud}</b> <small>(${r.votes} ${r.votes === 1 ? 'Stimme' : 'Stimmen'})</small></p>` : ''}
    ${teamOf(g, r.playerId) ? `<p class="tbadge ${teamOf(g, r.playerId).c}">${teamOf(g, r.playerId).e} ${teamOf(g, r.playerId).n}</p>` : ''}
    <p class="comment">„${esc(r.comment)}“</p>
    ${r.win && g.revealIdx >= g.results.length ? whyBox(r, g) : ''}
    ${r.song.url ? `<a class="am" href="${esc(r.song.url)}" target="_blank" rel="noopener">${/apple\.com/.test(r.song.url) ? 'In Apple Music öffnen' : 'Ganzen Song anhören'} ↗</a>` : ''}
  </div>`;
}

// Genaue Sieger-Begründung: Text, Vorsprung, Punkte-Tabelle (Sieger vs. Zweiter), warum die anderen verloren haben
function whyBox(r, g) {
  const name = id => esc(g.players.find(x => x.id === id)?.name || '?');
  const second = g.results.filter(x => !x.win).sort((a, b) => b.score - a.score)[0];
  const table = r.parts?.length ? `
    <table class="parts"><thead><tr><th></th><th>${name(r.playerId)}</th>${second?.parts ? `<th>${name(second.playerId)}</th>` : ''}</tr></thead><tbody>
    ${r.parts.map(([label, v, max], i) => {
      const o = second?.parts?.[i]?.[1];
      return `<tr><td>${esc(label)}</td><td class="${o != null && v > o ? 'up' : ''}"><i style="--w:${Math.round(v / max * 100)}%"></i><b>${v}</b><small>/${max}</small></td>${o != null ? `<td class="${o > v ? 'up' : ''}"><i style="--w:${Math.round(o / max * 100)}%"></i><b>${o}</b><small>/${max}</small></td>` : ''}</tr>`;
    }).join('')}</tbody></table>` : '';
  const losers = g.results.filter(x => !x.win && x.lost).sort((a, b) => b.score - a.score);
  return `<div class="why">
    <p class="lbl">🏆 Warum dieser Song gewinnt</p>
    ${r.why ? `<p>${esc(r.why)}</p>` : ''}
    ${marginText(r, g)}
    ${table}
    ${losers.length ? `<p class="lbl lost-h">Warum die anderen verloren haben</p><ul class="lost">${losers.map(x => `<li><b>${name(x.playerId)}</b> · „${esc(x.song.title)}“ (${x.score}): ${esc(x.lost)}</li>`).join('')}</ul>` : ''}
  </div>`;
}

function marginText(r, g) {
  const second = g.results.filter(x => !x.win).sort((a, b) => b.score - a.score)[0];
  if (!second) return '';
  const p = g.players.find(x => x.id === second.playerId);
  const diff = r.score - second.score;
  return `<p class="margin">${diff} ${diff === 1 ? 'Punkt' : 'Punkte'} Vorsprung vor ${p ? esc(p.name) + 's ' : ''}„${esc(second.song.title)}“ (${second.score}).</p>`;
}

function vReveal() {
  const g = S.game;
  const done = g.revealIdx >= g.results.length;
  const missing = g.players.filter(p => !g.results.some(r => r.playerId === p.id));
  return `
  <section class="screen reveal">
    <div class="themehead small"><div class="th-top">${roundBadge(g)}<span class="jbadge">${g.jury === 'ki' ? '🤖 KI-Jury' : '🎛️ App-Jury'}</span></div>
      <div class="th-title"><span>${esc(g.theme.e)}</span>${esc(g.theme.t)}</div>${g.theme.d ? `<p class="tdesc">${esc(g.theme.d)}</p>` : ''}</div>
    ${!g.results.length ? `<div class="card center"><p>Niemand hat rechtzeitig gewählt. 🤷</p></div>` : ''}
    <div class="rlist">${g.results.map((r, i) => resultCard(r, g, i, i < g.revealIdx)).reverse().join('')}</div>
    ${done && missing.length ? `<p class="hint center">Kein Song: ${missing.map(p => esc(p.name)).join(', ')} (0 Punkte)</p>` : ''}
    ${done && g.teams && g.teamRound ? `<div class="card center tround">${g.teams.map((t, i) => `<span class="${t.c}">${t.e} ${t.n}: <b>${g.teamRound[i]}</b></span>`).join(' · ')}<br><b>${g.history[g.history.length - 1]?.winners.join(' & ') || 'Unentschieden'}</b> ${g.history[g.history.length - 1]?.winners.length ? 'holt die Runde!' : ''}</div>` : ''}
    ${done ? `<div class="card"><p class="lbl">Zwischenstand</p>${scoreTable(g)}</div>` : ''}
    ${done ? g.results.filter(r => r.win).map(r => `<a class="btn amusic" href="${esc(appleLink(r.song))}" target="_blank" rel="noopener">🍎 Zu Apple Music${g.results.filter(x => x.win).length > 1 ? ': ' + esc(r.song.title) : ''} ↗</a>`).join('') : ''}
    <div class="sticky">
      ${isHost()
        ? `<button class="btn primary big" data-act="next">${!done ? (g.revealIdx === g.results.length - 1 ? '🏆 Sieger aufdecken' : 'Nächsten Song aufdecken') : isOver(g) ? '🏁 Endergebnis' : 'Nächste Runde ▶'}</button>`
        : `<p class="hint center">${done ? 'Warte auf den Host…' : 'Der Host deckt auf…'}</p>`}
    </div>
  </section>`;
}

const ranked = g => [...g.players].sort((a, b) => (g.forfeit ? (a.left ? 1 : 0) - (b.left ? 1 : 0) : 0) || (winsMode(g) || g.kind === 'tiles' ? (b.wins || 0) - (a.wins || 0) || b.score - a.score : b.score - a.score));
function scoreTable(g) {
  const w = winsMode(g);
  if (g.kind === 'tiles') return `<ol class="table">${ranked(g).map((p, i) => `<li class="${p.id === cfg.id ? 'me' : ''}"><span class="rk">${i + 1}</span>${avatarEl(p)}<span class="pn">${esc(p.name)}</span><small class="pts2">${p.score.toLocaleString('de-AT')} P.</small><b>${p.wins || 0} 🏆</b></li>`).join('')}</ol>`;
  return `${teamCard(g)}<ol class="table">${ranked(g).map((p, i) => `<li class="${p.id === cfg.id ? 'me' : ''}"><span class="rk">${i + 1}</span>${avatarEl(p)}<span class="pn">${esc(p.name)}</span>${w
    ? `<small class="pts2">${p.score} P.</small><b>${p.wins || 0}<em>/${g.settings.target} 🏆</em></b>`
    : `${p.last ? `<small>+${p.last}</small>` : ''}<b>${p.score}</b>`}</li>`).join('')}</ol>`;
}

function scoreStrip(g) {
  if (!g.round || g.round === 1) return '';
  return `<div class="card">${scoreTable(g)}</div>`;
}

/* ================= Ewige Bilanz ================= */
// Gewinner des ganzen Spiels: Konto-Name, '_' (jemand ohne Konto / ein Dritter) oder '=' (Gleichstand)
function gameWinner(g) {
  const list = ranked(g);
  if (!list.length) return '=';
  const a = list[0], b = list[1];
  if (g.forfeit) return a.left ? '=' : (a.acc || '_');
  const tie = b && (winsMode(g) ? (a.wins || 0) === (b.wins || 0) && a.score === b.score : a.score === b.score);
  return tie ? '=' : (a.acc || '_');
}
// Am Ende einmal pro Spiel: eintragen, eigene Bilanz an alle schicken, Bilanz der Gegner übernehmen
function settleFinal(g) {
  const me = myAcc();
  if (!me || !g.gid || g.teams) return; // Teamspiele zählen nicht in die ewige Bilanz zwischen zwei Spielern
  const mine = g.players.find(p => p.id === cfg.id);
  if (!mine || mine.acc !== me.u) return;
  const opps = g.players.filter(p => p.acc && p.acc !== me.u);
  if (!opps.length) return;
  if (S.settled !== g.gid) {
    S.settled = g.gid;
    // erst die Sicht der anderen übernehmen (falls schon da), dann das eigene Spiel eintragen und teilen
    const table = ACC.exportFor(me.u, opps.map(p => p.acc));
    ACC.recordGame(me.u, g.gid, opps.map(p => ({ acc: p.acc, name: p.name })), gameWinner(g));
    for (const o of opps) (table[o.acc] = table[o.acc] || {})[g.gid] = gameWinner(g);
    if (isHost()) { g.h2h = g.h2h || {}; g.h2h[me.u] = table; sync(true); }
    else S.net?.send({ t: 'h2h', table });
  }
  for (const o of opps) if (g.h2h?.[o.acc]) ACC.mergeFrom(me.u, o.acc, o.name, g.h2h[o.acc]);
}
/* ================= Saison & Erfolge ================= */
// Habe ich (bzw. mein Team) das Spiel gewonnen?
function myWin(g) {
  if (g.teams) return !!teamWinner(g)?.ids.includes(cfg.id);
  const list = ranked(g), a = list[0], b = list[1];
  if (!a || a.id !== cfg.id || a.left) return false;
  if (g.forfeit) return true;
  return !(b && (winsMode(g) ? (a.wins || 0) === (b.wins || 0) && a.score === b.score : a.score === b.score));
}
function badgeToasts(list) {
  list.forEach((b, i) => setTimeout(() => { toast(`🏅 Erfolg freigeschaltet: ${b[1]} ${b[2]}`); if (!cfg.mute) beep([[784, 0, .08], [988, .09, .08], [1175, .18, .2]], .12); }, 900 + i * 2600));
}
// Wird bei jedem Zeichnen aufgerufen; zählt jedes Ereignis nur einmal
function seasonTrack(g) {
  if (!g?.gid || g.solo) return; // Solo zählt nicht für die Saison
  const mine = g.players.find(p => p.id === cfg.id);
  if (!mine) return;
  const u = myAcc()?.u || '';
  if (g.kind === 'song' && g.phase === 'reveal' && g.results.length && g.revealIdx >= g.results.length) {
    const r = g.results.find(x => x.playerId === cfg.id);
    const win = g.teams ? !!teamOf(g, cfg.id) && (g.history[g.history.length - 1]?.winners || []).includes(`${teamOf(g, cfg.id).e} ${teamOf(g, cfg.id).n}`) : !!r?.win;
    badgeToasts(SEASON.recordRound(u, { id: g.gid + ':' + g.round, roundWin: win, score: r ? (r.jury ?? r.score) : 0, crowd: !!r?.crowd }));
  }
  if (g.kind === 'quiz' && g.phase === 'qreveal') {
    const st = g.q.g[cfg.id];
    badgeToasts(SEASON.recordRound(u, { id: g.gid + ':q' + g.round + ':' + g.q.idx, guessed: !!st?.ok, fastMs: st?.ok ? st.t : null }));
  }
  if (g.phase === 'final' && !mine.left) {
    badgeToasts(SEASON.recordGame(u, { gid: g.gid, kind: g.kind || 'song', win: myWin(g), team: !!g.teams, jokers: (mine.jk || []).length }));
    // Saisonstand mit den anderen austauschen (nur mit Konto, damit Namen eindeutig sind)
    if (u && S.seasonSent !== g.gid) {
      S.seasonSent = g.gid;
      const e = SEASON.myEntry(u, myAcc().name);
      if (isHost()) { g.season = { ...(g.season || {}), [u]: e }; sync(true); }
      else S.net?.send({ t: 'season', e });
    }
    if (g.season) SEASON.mergeBoard(Object.values(g.season));
  }
}
function seasonCard(g) {
  const u = myAcc()?.u || '';
  const st = SEASON.stats(u);
  const se = st.season[SEASON.month()] || { pts: 0 };
  const b = SEASON.board(SEASON.month(), myAcc() ? { u, name: myAcc().name } : null);
  const place = u ? b.findIndex(x => x.u === u) + 1 : 0;
  return `<div class="card season-card"><p class="lbl">🏅 Saison ${esc(SEASON.monthName(SEASON.month()))}</p>
    <p><b>${se.pts}</b> Saisonpunkte${place ? ` · Platz <b>${place}</b> von ${b.length}` : ''} · ${Object.keys(st.badges).length}/${SEASON.BADGES.length} Erfolge</p>
    <button class="btn" data-act="season">🏆 Rangliste & Erfolge ansehen</button></div>`;
}
function showSeason() {
  const acc = myAcc();
  const u = acc?.u || '';
  const st = SEASON.stats(u);
  const m = SEASON.month();
  const se = st.season[m] || { pts: 0, games: 0, wins: 0, rounds: 0 };
  const list = SEASON.board(m, acc ? { u, name: acc.name } : null);
  const root = document.createElement('div');
  root.className = 'sheet-wrap';
  root.innerHTML = `<div class="sheet season">
    <div class="grab"></div>
    <h3>🏅 Saison ${esc(SEASON.monthName(m))}</h3>
    <p class="hint">Jeden Monat beginnt eine neue Saison. Punkte: Spiel ${SEASON.PTS.game} · Sieg ${SEASON.PTS.win} · Rundensieg ${SEASON.PTS.round} · Song erraten ${SEASON.PTS.guess}</p>
    ${acc ? (list.length ? `<ol class="board">${list.map((e, i) => `<li class="${e.u === u ? 'me' : ''}"><span class="rk">${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</span><span class="pn">${esc(e.name)}<small>@${esc(e.u)}</small></span><small>${e.wins} S / ${e.games} Sp</small><b>${e.pts}</b></li>`).join('')}</ol>` : '')
      : `<p class="card hint">Mit einem Konto erscheinst du in der Rangliste deiner Freunde. Ohne Konto zählt nur dein eigener Stand.</p>`}
    <div class="stats"><div><b>${se.pts}</b><small>Saisonpunkte</small></div><div><b>${st.games}</b><small>Spiele</small></div><div><b>${st.wins}</b><small>Siege</small></div><div><b>${st.bestStreak}</b><small>Beste Serie</small></div></div>
    <p class="lbl">Erfolge (${Object.keys(st.badges).length}/${SEASON.BADGES.length})</p>
    <div class="badges">${SEASON.BADGES.map(([id, e, t, d]) => `<div class="badge ${st.badges[id] ? 'on' : ''}"><span>${e}</span><b>${esc(t)}</b><small>${esc(d)}</small></div>`).join('')}</div>
    <button class="btn primary" data-close>Schließen</button>
  </div>`;
  document.body.appendChild(root);
  requestAnimationFrame(() => root.classList.add('open'));
  root.addEventListener('click', e => {
    if (e.target === root || e.target.closest('[data-close]')) { root.classList.remove('open'); setTimeout(() => root.remove(), 250); }
  });
}

function rivalCard(g) {
  const me = myAcc();
  const others = g.players.filter(p => p.id !== cfg.id);
  if (!me) return `<div class="card rival"><p class="lbl">🤝 Ewige Bilanz</p><p class="hint">Mit einem Konto speichert Song Battle, wie oft ihr gegeneinander gewonnen habt.</p><button class="btn" data-act="account">👤 Konto erstellen oder anmelden</button></div>`;
  const rows = others.map(p => {
    if (!p.acc) return `<li class="na">${avatarEl(p)}<span>${esc(p.name)}</span><small>hat kein Konto</small></li>`;
    const r = ACC.h2h(me.u, p.acc);
    return `<li>${avatarEl(p)}<div class="rv"><div class="rv-score"><b class="${r.me > r.them ? 'lead' : ''}">${r.me}</b><i>:</i><b class="${r.them > r.me ? 'lead' : ''}">${r.them}</b></div>
      <div class="rv-names"><span>${esc(me.name)}</span><span>${esc(p.name)}</span></div>
      <small>${r.games} ${r.games === 1 ? 'Spiel' : 'Spiele'} zusammen${r.games - r.me - r.them > 0 ? ` · ${r.games - r.me - r.them} ohne Sieger zwischen euch` : ''}</small></div></li>`;
  }).join('');
  return `<div class="card rival"><p class="lbl">🤝 Ewige Bilanz · Siege insgesamt</p><ul>${rows}</ul></div>`;
}

function vFinal() {
  const g = S.game;
  const list = ranked(g);
  const pod = [list[1], list[0], list[2]];
  return `
  <section class="screen final">
    <h2 class="h-center">🏆 Endergebnis</h2>
    ${g.forfeit ? `<div class="card center forfeit">🏳️ <b>${esc(g.forfeit.by)}</b> hat aufgegeben${ranked(g)[0] && !ranked(g)[0].left ? ` – <b>${esc(ranked(g)[0].name)}</b> gewinnt automatisch!` : '.'}</div>` : ''}
    <div class="podium">${pod.map((p, i) => p ? `<div class="pd p${[2, 1, 3][i]}">${avatarEl(p, 'big')}<b>${esc(p.name)}</b><span>${winsMode(g) ? (p.wins || 0) + ' 🏆' : p.score}</span><div class="block">${[2, 1, 3][i]}</div></div>` : '<div class="pd"></div>').join('')}</div>
    ${g.teams ? `<div class="card center tfinal">${teamWinner(g) ? `${teamWinner(g).e} <b>${teamWinner(g).n}</b> gewinnt!` : '🤝 Unentschieden zwischen den Teams!'}</div>` : ''}
    <div class="card">${scoreTable(g)}</div>
    ${rivalCard(g)}
    ${seasonCard(g)}
    <div class="card"><p class="lbl">Rundensieger</p><ul class="hist">${g.history.map(h => `<li>${h.songs?.length ? `<i class="hcov">${cover(h.songs[0])}<em>${esc(h.theme.e)}</em></i>` : `<span>${esc(h.theme.e)}</span>`}<div><b>${esc(h.theme.t)}</b>${h.songs?.length ? `<small class="hsong">${h.songs.map(s => `${esc(s.title)} – ${esc(s.artist)}`).join(' / ')}</small>` : ''}<small>${h.winners.map(esc).join(' & ') || '–'} · ${h.top} Pkt.</small></div>${h.songs?.length ? `<a class="am-mini" href="${esc(appleLink(h.songs[0]))}" target="_blank" rel="noopener" aria-label="In Apple Music öffnen">🍎</a>` : ''}</li>`).join('')}</ul></div>
    ${isHost() ? `<button class="btn primary big" data-act="restart">🔁 Nochmal spielen</button>` : `<p class="hint center">Der Host kann eine neue Partie starten.</p>`}
    <button class="btn" data-act="leave">Beenden</button>
  </section>`;
}

/* ================= Musik in Hörrunde & Aufdecken ================= */
// Spielt einen Song ab der besten Stelle: mit Übergang über das DJ-Deck (Überblendung), sonst normal
async function playSong(song, fade, at = song?.hook || 0) {
  if (!song?.preview || cfg.mute) return;
  const ok = await deck.play(song, { at, fade: cfg.transition ? fade : 0 });
  if (!ok) player.start(song, at);
}
// Zurück in der App (oder Ton wieder freigegeben): laufenden Song an der richtigen Stelle fortsetzen
function resumeMusic() {
  const g = S.game;
  if (!g || cfg.mute) return;
  if (g.kind === 'quiz') return QZ.resume();
  if (g.kind === 'tiles') return TL.resume();
  if (g.phase === 'reveal' && g.revealIdx > 0) { const r = g.results[g.revealIdx - 1]; if (r?.song.preview) playSong(r.song, 400); return; }
  if (g.phase !== 'listen' || !g.listen) return;
  const it = g.listen.list[g.listen.idx];
  const left = g.listen.endsAt + (S.role === 'guest' ? S.clock : 0) - Date.now();
  if (!it?.song.preview || left < 800) return;
  playSong(it.song, 400, (it.song.hook || 0) + (LISTEN_MS - left) / 1000);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(resumeMusic, 350); });
// Hinweis, wenn iOS den Ton blockiert: einmal antippen genügt
const soundPill = document.createElement('button');
soundPill.className = 'soundpill';
soundPill.textContent = '🔊 Tippen für Ton';
document.body.appendChild(soundPill);
sound.on(b => { soundPill.classList.toggle('on', b); if (!b) setTimeout(resumeMusic, 50); });
soundPill.addEventListener('click', () => soundPill.classList.remove('on'));
function playListen(it, fade, withFx) {
  if (cfg.mute) { player.stop(); return; }
  if (cfg.transition && withFx) whoosh(1.2);
  if (!it?.song.preview) { if (cfg.transition) deck.fadeOut(800); else player.stop(); return; }
  playSong(it.song, fade);
}

/* ================= Rendern ================= */
const AU = initAuction({ S, cfg, sync, toast, buzz, beep, esc, avatarEl, isHost });
const QZ = initQuiz({ S, H, cfg, sync, toast, buzz, beep, esc, avatarEl, isHost, cover, searchSongs, findHook, preload, playSong, player, scoreTable,
  rivalCard: g => rivalCard(g) + seasonCard(g), appleLink, cleanSong, confetti, render: () => render(), resultsHtml: () => resultsHtml(), doneBar: g => doneBar(g), playersList: (g, b) => playersList(g, b) });
const TL = initTiles({ S, cfg, sync, toast, buzz, beep, esc, avatarEl, isHost, cover, decodeMono, searchSongs, preload, playSong, player, deck, appleLink, cleanSong, confetti,
  rivalCard: g => rivalCard(g) + seasonCard(g), render: () => render(), resultsHtml: () => resultsHtml(), scoreTable: g => scoreTable(g), playBtn: s => playBtn(s) });
let lastKey = '';
let presStop = null;
const GNAME = { song: ['🎤', 'Song Battle'], quiz: ['🎧', 'Errate den Song'], tiles: ['🎹', 'Tasten-Duell'], auction: ['🔨', 'Bieterduell'] };
function presenceUi() {
  const el = document.getElementById('online');
  if (S.screen === 'settings' && !S.game && el) {
    if (!presStop) presStop = watchPresence(st => {
      const box = document.getElementById('online');
      if (!box) return;
      if (!st.ready && !st.total) { box.innerHTML = '<p class="hint">Verbinde…</p>'; return; }
      const rows = Object.entries(GNAME).map(([k, [e, n]]) => `<li><span>${e} ${n}</span><b>${st.by[k] || 0}</b></li>`).join('');
      box.innerHTML = `<div class="onl-big"><div><strong>${st.total}</strong><small>in der App</small></div><div><strong>${st.playing}</strong><small>spielen gerade</small></div><div><strong>${st.lobby}</strong><small>in einer Lobby</small></div></div>
        <ul class="onl-list">${rows}</ul><p class="hint tiny">Live, zählt alle offenen Apps (auch dich). Anonym: Es werden keine Namen übertragen.</p>`;
    });
  } else if (presStop) { presStop(); presStop = null; }
  const g = S.game;
  setPresence(g?.kind || cfg.game || 'song', !g ? 'menu' : g.phase === 'lobby' ? 'lobby' : g.phase === 'final' ? 'lobby' : 'game');
}
function render() {
  let html, key;
  if (busyMsg && !S.game) { key = 'busy'; html = `<section class="screen center-screen"><div class="dots"><i></i><i></i><i></i></div><p>${esc(busyMsg)}</p></section>`; }
  else if (!S.game) { busyMsg = null; key = S.screen + (S.screen === 'account' ? (myAcc()?.u || '') + (S.accTab || '') : ''); html = S.screen === 'settings' ? vSettings() : S.screen === 'account' ? vAccount() : vHome(); }
  else {
    busyMsg = null;
    const g = S.game;
    const mine = me();
    seasonTrack(g);
    if (g.jflash && S.lastJoker !== g.jflash.at) {
      // Joker wurde eingesetzt → alle sehen es
      const fresh = S.lastJoker !== undefined || Date.now() - (g.jflash.at + (S.role === 'guest' ? S.clock : 0)) < 8000;
      S.lastJoker = g.jflash.at;
      const j = JOKERS.find(x => x[0] === g.jflash.k);
      if (fresh && j) { toast(`${j[1]} ${g.jflash.by} setzt „${j[2]}“ ein!`); if (!cfg.mute) beep([[523, 0, .08], [784, .1, .14]], .12); }
    }
    if (g.kind === 'auction' && g.phase !== 'lobby') {
      key = 'a:' + AU.key(g);
      if (g.phase === 'final' && myAcc()) settleFinal(g);
      html = AU.view(gg => rivalCard(gg) + seasonCard(gg));
      player.stop();
    } else if (g.kind === 'tiles' && g.phase !== 'lobby') {
      key = 'tl:' + TL.key(g);
      if (g.phase === 'final' && myAcc()) settleFinal(g);
      if (key === lastKey && TL.patch()) return;
      html = TL.view();
    } else if (g.kind === 'quiz' && g.phase !== 'lobby') {
      key = 'q:' + QZ.key(g);
      if (g.phase === 'final' && myAcc()) settleFinal(g);
      if (key === lastKey && QZ.patch()) return;
      html = QZ.view();
    } else {
    key = g.phase + g.round + (g.phase === 'pick' ? (S.myPick && mine?.picked ? 'chosen' : 'search') : '')
      + (g.phase === 'theme' ? g.slot?.id : '') + (g.phase === 'listen' ? ':' + g.listen?.idx : '')
      + (g.phase === 'vote' ? ':' + Object.keys(g.vote.v).length + (g.vote.v[cfg.id] || '') : '')
      + (['pick', 'theme'].includes(g.phase) ? ':j' + (mine?.jk || []).length + (g.spy?.[cfg.id]?.round === g.round ? 's' : '') : '');
    if (g.phase === 'final' && myAcc()) settleFinal(g); // Bilanz der Gegner kann nach dem ersten Anzeigen ankommen
    // Slotmaschine und Hörrunde nicht neu aufbauen, sonst springen Walzen/Eingaben zurück
    if (key === lastKey && (g.phase === 'theme' || g.phase === 'listen')) return;
    // Suche nicht neu aufbauen, sonst verliert das Eingabefeld den Fokus
    if (key === lastKey && g.phase === 'pick' && key.endsWith('search')) {
      $('#donebar').innerHTML = doneBar(g);
      const ps = $('#pstat'); if (ps) ps.innerHTML = pickStatus(g);
      return;
    }
    html = ({ lobby: vLobby, theme: vTheme, pick: vPick, listen: vListen, vote: vVote, judging: vJudging, reveal: vReveal, final: vFinal })[g.phase]?.() || vJudging();
    if (g.phase === 'listen' && S.lastListened !== key) {
      const first = !S.lastListened || !S.lastListened.startsWith('listen' + g.round + ':');
      S.lastListened = key;
      if (first) g.listen.list.forEach(x => preload(x.song.preview)); // alle Songs vorladen für die Überblendung
      const it = g.listen.list[g.listen.idx];
      // Läuft dieser Song durch die Überblendung schon? Dann nicht neu starten.
      if (S.xfadeTo !== key) playListen(it, first ? 600 : 900, !first);
      S.xfadeTo = null;
    }
    // Aufdecken: Hörprobe des neuen Songs automatisch abspielen
    if (g.phase === 'reveal' && g.revealIdx > 0 && S.lastRevealed !== g.round + ':' + g.revealIdx) {
      S.lastRevealed = g.round + ':' + g.revealIdx;
      const r = g.results[g.revealIdx - 1];
      if (r?.song.preview && !cfg.mute) setTimeout(() => playSong(r.song, cfg.transition ? 500 : 0), 300);
      buzz(r?.win ? [30, 60, 30] : 15);
    }
    if (g.phase === 'judging' && player.current) { deck.fadeOut(cfg.transition ? 1500 : 100); player.fadeOut(800); }
    else if (!['reveal', 'pick', 'listen', 'judging', 'vote'].includes(g.phase)) player.stop();
    }
  }
  if (S.game && !S.game.solo && ['listen', 'vote', 'reveal', 'qguess', 'qreveal', 'bid', 'sold', 'tresult', 'final'].includes(S.game.phase)) html = html.replace(/<\/section>\s*$/, `${reactBar()}</section>`);
  if (S.game && !['lobby', 'final', 'tplay'].includes(S.game.phase)) html = html.replace(/<\/section>\s*$/, `<button class="quit" data-act="forfeit">🏳️ Runde verlassen</button></section>`);
  const scroll = key === lastKey ? window.scrollY : 0;
  app.innerHTML = html;
  const changed = key !== lastKey;
  if (changed) app.firstElementChild?.classList.add('enter');
  lastKey = key;
  window.scrollTo(0, scroll);
  afterRender(changed);
  if (S.game?.phase === 'theme') spinReels();
  if (S.game?.kind === 'tiles') TL.after();
  tick();
}

// Effekte nach dem Zeichnen: Punkte hochzählen, Konfetti beim Sieg, Bildschirm wach halten
function afterRender(changed) {
  const g = S.game;
  fixAppleLinks();
  presenceUi();
  keepAwake(!!g && g.phase !== 'lobby');
  $$('.rcard.fresh .score strong').forEach(el => countUp(el));
  if (!g || !changed) return;
  if (g.phase === 'reveal' && g.results.length && g.revealIdx >= g.results.length && S.lastConfetti !== 'r' + g.round) {
    S.lastConfetti = 'r' + g.round;
    setTimeout(() => confetti(g.results.find(r => r.win && r.playerId === cfg.id) ? 200 : 110, true), 250);
  }
  if (g.phase === 'final' && S.lastConfetti !== 'final' + g.gid) {
    S.lastConfetti = 'final' + g.gid;
    setTimeout(() => confetti(240), 500);
    setTimeout(() => confetti(140, true), 1600);
  }
}

function tick() {
  updateConnBanner();
  AU.tick();
  QZ.tick();
  TL.tick();
  if (S.game?.phase === 'vote' && S.game.vote) {
    const left = Math.max(0, S.game.vote.endsAt + (S.role === 'guest' ? S.clock : 0) - Date.now());
    const vb = $('#vbar'); if (vb) vb.style.width = (left / VOTE_MS * 100) + '%';
    const vt = $('#vtime'); if (vt) vt.textContent = Math.ceil(left / 1000) + ' s';
    if (S.role === 'host' && Date.now() > S.game.vote.endsAt + 800) hostVerdict();
  }
  // Host-Seite: Zeit abgelaufen, aber setTimeout wurde im Hintergrund verschluckt
  if (S.role === 'host' && S.game?.phase === 'pick' && S.game.endsAt && Date.now() > S.game.endsAt + 800) hostJudge();
  if (S.role === 'host' && S.game?.phase === 'listen' && Date.now() > S.game.listen.endsAt + 1500) hostListenNext();
  const lb = $('#lbar');
  if (lb && S.game?.listen) {
    const left = Math.max(0, S.game.listen.endsAt + (S.role === 'guest' ? S.clock : 0) - Date.now());
    lb.style.width = (100 - left / LISTEN_MS * 100) + '%';
    const L = S.game.listen, nextKey = 'listen' + S.game.round + ':' + (L.idx + 1);
    const card = $('.lcard');
    if (card) card.classList.toggle('ending', cfg.transition && left < XFADE_MS && left > 0);
    if (cfg.transition && !cfg.mute && left < XFADE_MS && left > 0 && S.xfadeFrom !== lastKey) {
      // Übergang: der nächste Song blendet schon ein, während der aktuelle ausblendet
      S.xfadeFrom = lastKey;
      const next = L.list[L.idx + 1];
      if (next) { S.xfadeTo = nextKey; whoosh(XFADE_MS / 1000); if (next.song.preview) playSong(next.song, XFADE_MS); else deck.fadeOut(XFADE_MS); }
      else deck.fadeOut(XFADE_MS);
    }
    if (!cfg.transition && left < 300 && left > 0) player.fadeOut(200);
    $('#ltime').textContent = Math.ceil(left / 1000) + ' s';
  }
  const el = $('#timer');
  if (!el || S.game?.phase !== 'pick') return;
  const endsAt = S.game.endsAt + (S.role === 'guest' ? S.clock : 0);
  const left = Math.max(0, endsAt - Date.now());
  const s = Math.ceil(left / 1000);
  el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  el.classList.toggle('hurry', s <= 10);
  if (s <= 5 && s > 0 && S.lastBuzzSec !== s) { S.lastBuzzSec = s; if (!S.myPick) buzz(s === 1 ? 40 : 12); }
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
  else if (S.role === 'guest' && S.game?.phase !== 'final' && S.game?.ts && Date.now() - S.clock - S.game.ts > 25000) msg = '⏳ Host ist gerade nicht erreichbar – warte…';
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
    if (e.target.closest('[data-ok]')) { close(); if (S.game?.phase === 'pick') sendPick(s); if (S.game?.phase === 'qpick') { player.stop(); QZ.pick(s); } if (S.game?.phase === 'tpick') { player.stop(); TL.propose(s); } }
  });
}

/* ================= Einladen ================= */
function appLink() { return location.origin + location.pathname.replace(/index\.html$/, ''); }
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
  if (t.closest('button, [data-act]')) buzz(8); // jedes Antippen spürbar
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
  if (row) {
    const s = S.results[+row.dataset.i];
    if (S.game?.phase === 'qguess') { row.classList.add('sent'); QZ.guess(s); return; }
    confirmSong(s); return;
  }
  const rb = t.closest('[data-react]');
  if (rb) { react(rb.dataset.react); rb.classList.remove('pop'); void rb.offsetWidth; rb.classList.add('pop'); return; }
  const tab = t.closest('[data-tab]');
  if (tab) { S.accUser = $('#au')?.value || ''; S.accTab = tab.dataset.tab; render(); return; }
  const th = t.closest('[data-theme]');
  if (th && isHost()) { buzz(); hostStartRound(th.dataset.theme); return; }
  const seg = t.closest('.seg button');
  if (seg && isHost()) {
    const k = seg.parentElement.dataset.set; const raw = seg.dataset.v; const v = /^\d+$/.test(raw) ? +raw : raw;
    S.game.settings[k] = v; cfg[k] = v; save(); sync(); return;
  }
  const a = t.closest('[data-act]');
  if (!a) return;
  const act = a.dataset.act;
  buzz(8);
  ({
    create: createGame,
    resume: () => { const r = S.resume; S.resume = null; render(); if (r) resumeSaved(r.saved, r.fromLocal); },
    noresume: () => { S.resume = null; try { localStorage.removeItem(LKEY); sessionStorage.removeItem(SKEY); } catch {} render(); },
    solo: async () => {
      await createGame();
      const g = S.game;
      if (!g || S.role !== 'host' || g.phase !== 'lobby') return;
      g.solo = true;
      if (g.kind === 'quiz' && (g.settings.qSource || 'players') === 'players') g.settings.qSource = 'classics';
      sync(); render();
    },
    unsolo: () => { if (S.game?.phase === 'lobby') { S.game.solo = false; sync(); render(); } },
    join: () => join(a.dataset.code),
    joincode: () => join($('#code').value),
    account: () => { S.menu = false; if (S.game && S.game.phase !== 'final') return; if (S.game) leave(); S.accTab = Object.keys(ACC.accounts()).length ? 'login' : 'register'; S.screen = 'account'; render(); },
    login: async () => {
      try { const a = await ACC.login($('#au').value, $('#ap').value); cfg.account = a.u; cfg.name = a.name; save(); toast('Willkommen zurück, ' + a.name + '!'); S.screen = 'home'; render(); }
      catch (e) { toast(e.message); }
    },
    register: async () => {
      if ($('#ap').value !== $('#ap2').value) { toast('Die Passwörter sind nicht gleich.'); return; }
      try { const a = await ACC.register($('#au').value, $('#ap').value); cfg.account = a.u; cfg.name = a.name; save(); toast('Konto erstellt, willkommen ' + a.name + '!'); S.screen = 'home'; render(); }
      catch (e) { toast(e.message); }
    },
    logout: () => { cfg.account = ''; save(); toast('Abgemeldet'); S.screen = 'home'; render(); },
    delacc: () => { const me = myAcc(); if (me && confirm(`Konto @${me.u} und seine Bilanz von diesem Handy löschen?`)) { ACC.removeAccount(me.u); cfg.account = ''; save(); S.screen = 'home'; render(); } },
    settings: () => { S.menu = false; cfg.name = $('#name')?.value.trim().slice(0, 16) || cfg.name; save(); S.screen = 'settings'; render(); },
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
    abid: () => AU.act('bid', +a.dataset.v),
    apass: () => AU.act('pass'),
    menu: () => { S.menu = !S.menu; render(); },
    pickgame: () => { cfg.game = GAMES.includes(a.dataset.g) ? a.dataset.g : 'song'; save(); S.menu = false; buzz(); render(); },
    season: () => { S.menu = false; if (!S.game) render(); showSeason(); },
    toggle: () => { if (!isHost() || S.game?.phase !== 'lobby') return; const k = a.dataset.k; const v = k === 'vote' ? S.game.settings.vote === false : !S.game.settings[k]; S.game.settings[k] = v; cfg[k] = v; save(); sync(); },
    joker: () => useJoker(a.dataset.k),
    vote: () => { if (S.game?.phase !== 'vote') return; buzz(20); if (S.role === 'host') hostVote(me(), a.dataset.p); else { S.game.vote.v[cfg.id] = a.dataset.p; S.net?.send({ t: 'vote', p: a.dataset.p }); render(); } },
    qnext: () => QZ.next(),
    tok: () => TL.accept(),
    tnext: () => TL.next(!!a.dataset.same),
    tend: () => TL.end(),
    qunpick: () => QZ.pick(null),
    forfeit: () => {
      const g = S.game;
      if (!g || g.phase === 'lobby' || g.phase === 'final') return;
      const rest = g.players.filter(p => p.id !== cfg.id && !p.left);
      const msg = g.solo ? 'Solo-Spiel beenden?' : S.role === 'host' ? 'Runde verlassen? Das Spiel endet für alle und die anderen gewinnen.'
        : rest.length === 1 ? `Runde verlassen? ${rest[0].name} gewinnt dann automatisch.` : 'Runde verlassen? Die anderen spielen ohne dich weiter.';
      if (confirm(msg)) forfeit();
    },
    shareapp: async () => {
      const url = appLink();
      if (navigator.share) { try { await navigator.share({ title: 'Song Battle', text: 'Spiel Song Battle mit mir! 🎤 Thema, Song, Jury: wer hat den besseren Musikgeschmack?', url }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
      copy(url, 'Link kopiert – jetzt einfach teilen');
    },
    copyapp: () => copy(appLink(), 'Link kopiert – jetzt einfach teilen'),
    copycode: () => copy(S.game.code, 'Code kopiert'),
    start: () => {
      if (S.game.players.length < 2 && !soloOk(S.game)) return;
      S.game.solo = S.game.players.length < 2;
      S.game.gid = S.game.code + Date.now().toString(36);
      S.game.players.forEach(p => { p.jk = []; p.hits = 0; });
      if (S.game.kind === 'auction') AU.start();
      else if (S.game.kind === 'quiz') QZ.start();
      else if (S.game.kind === 'tiles') TL.start();
      else { makeTeams(S.game); hostThemePhase(); }
    },
    reroll: () => { if (S.game.phase === 'theme') hostSpin(); },
    jackpotgo: () => { if (S.game.phase === 'theme') hostStartRound(S.game.suggestions[0].t); },
    listennext: hostListenNext,
    mute: () => { cfg.mute = !cfg.mute; save(); if (cfg.mute) player.stop(); else { const it = S.game?.listen?.list[S.game.listen.idx]; if (it) playSong(it.song, 300); } a.textContent = cfg.mute ? '🔇 Ton aus' : '🔊 Ton an'; },
    transition: () => { cfg.transition = !cfg.transition; save(); a.textContent = cfg.transition ? '🔀 Übergang an' : '⏹ Übergang aus'; a.closest('.listen')?.classList.toggle('fx', cfg.transition); toast(cfg.transition ? 'Übergang zwischen den Songs: an' : 'Übergang zwischen den Songs: aus'); },
    settransition: () => { cfg.transition = !cfg.transition; save(); render(); },
    replay: () => { const it = S.game?.listen?.list[S.game.listen.idx]; if (it) { cfg.mute = false; save(); playSong(it.song, 300); } },
    customtheme: () => { const v = $('#custom').value.trim(); if (v.length >= 3) hostStartRound(v); else toast('Thema ist zu kurz.'); },
    unpick: () => sendPick(null),
    next: hostNext,
    restart: hostRestart,
  })[act]?.();
});

app.addEventListener('change', e => {
  if (e.target.id === 'atheme' && isHost() && S.game?.phase === 'lobby') { S.game.settings.aTheme = cfg.aTheme = e.target.value; save(); sync(); }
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
  if (e.target.id === 'ap' || e.target.id === 'ap2') $('[data-act="login"], [data-act="register"]')?.click();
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
  try { sessionStorage.setItem(KEY + '.reload', Date.now()); } catch {}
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
  setTimeout(() => { try { sessionStorage.setItem(KEY + '.reload', Date.now()); } catch {} location.reload(); }, 700);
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
    groups = news.map(c => ({ head: news.length > 1 || force ? `<div class="news-head"><b>Update ${c.version}</b><span>${esc(c.title)}</span><small>${esc(fmt(c.date))}</small></div>` : '', items: c.items, app: c.app }));
  }
  // Neue App vorstellen: Karte + Knopf, der direkt zur App führt
  const app = (groups.find(g => g.app) || {}).app;
  const appCard = a => `<a class="news-app" href="${esc(a.url)}" target="_blank" rel="noopener"><img src="${esc(a.icon)}" alt=""><div><b>${esc(a.name)}</b><small>${esc(a.tagline)}</small></div><span>Öffnen</span></a>`;
  let n = 0; const st = () => Math.min(n++, 10);
  const root = document.createElement('div');
  root.className = 'news-root';
  root.innerHTML = `<div class="news" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="news-badge">✨</div>
      <h2>${esc(title)}</h2><p class="hint">${esc(sub)}</p>
      <div class="news-list">${groups.map(g => (g.head ? g.head.replace('class="news-head"', `class="news-head" style="--i:${st()}"`) : '') +
        (g.app ? appCard(g.app).replace('class="news-app"', `class="news-app" style="--i:${st()}"`) : '') +
        g.items.map(([ic, h, txt]) => `<div class="news-item" style="--i:${st()}"><span>${ic}</span><div><b>${esc(h)}</b><p>${esc(txt)}</p></div></div>`).join('')).join('')}</div>
      ${app ? `<a class="btn big news-go" href="${esc(app.url)}" target="_blank" rel="noopener">${esc(app.button)}</a>` : ''}
      <button class="btn ${app ? '' : 'primary'} big" data-ok>${app ? 'Später' : 'Los geht’s'}</button>
    </div>`;
  document.body.appendChild(root);
  requestAnimationFrame(() => root.classList.add('open'));
  const close = e => {
    if (e.target.closest('a[target]')) { markSeen(); return; } // Link zur neuen App: gilt als gesehen
    if (e.target !== root && !e.target.closest('[data-ok]')) return;
    markSeen(); buzz();
    root.classList.remove('open'); setTimeout(() => root.remove(), 300);
  };
  root.addEventListener('click', close);
}
setTimeout(() => { if (!S.role) showWhatsNew(); }, 500);

render();

// Anonym mitzählen, wie viele gerade online sind (Einstellungen → Gerade online)
if (window.mqtt) startPresence(); else window.addEventListener('load', startPresence, { once: true });

// Nur nach einem Neuladen (z. B. Update) automatisch ins laufende Spiel zurück.
// Wurde die App ganz geschlossen, startet sie auf der Startseite; dort gibt es „Letztes Spiel fortsetzen“.
async function resumeSaved(saved, fromLocal) {
  if (fromLocal) {
    if (!saved?.id || await idInUse(saved.id)) { toast('Das Spiel läuft schon in einem anderen Tab.'); return; }
    cfg.id = saved.id;
    sessionStorage.setItem(KEY + '.id', saved.id);
  }
  await new Promise(r => window.mqtt ? r() : window.addEventListener('load', r, { once: true }));
  if (saved.role === 'host' && saved.game?.code) {
    setBusy('Spiel wird wiederhergestellt…');
    try { await startHosting(saved); }
    catch (e) { S.role = null; S.net = null; setBusy(null); toast('Wiederherstellen fehlgeschlagen: ' + e.message); }
  } else if (saved.role === 'guest' && saved.code) {
    join(saved.code, saved);
  }
}
(async () => {
  let saved = null, fromLocal = false;
  try { saved = JSON.parse(sessionStorage.getItem(SKEY) || 'null'); } catch {}
  if (!saved) { try { saved = JSON.parse(localStorage.getItem(LKEY) || 'null'); fromLocal = !!saved; } catch {} }
  if (!saved || Date.now() - saved.at > 6 * 3600e3) return;
  const nav = performance.getEntriesByType?.('navigation')?.[0]?.type;
  const flag = +sessionStorage.getItem(KEY + '.reload') || 0;
  sessionStorage.removeItem(KEY + '.reload');
  if (!fromLocal && (nav === 'reload' || Date.now() - flag < 60000)) return resumeSaved(saved, false);
  // App wurde neu geöffnet: nicht automatisch rein, nur anbieten (30 Min.)
  const ph = saved.role === 'host' ? saved.game?.phase : saved.game?.phase || saved.phase;
  if (Date.now() - saved.at < 30 * 60e3 && ph !== 'final') { S.resume = { saved, fromLocal: true }; render(); }
  try { sessionStorage.removeItem(SKEY); } catch {}
})();
// Fragt andere offene Tabs, ob sie diese Spieler-ID gerade benutzen (dann nicht übernehmen)
function idInUse(id) {
  if (!window.BroadcastChannel) return Promise.resolve(false);
  return new Promise(res => {
    const ch = new BroadcastChannel('songbattle-ids');
    const done = v => { ch.close(); res(v); };
    ch.onmessage = e => { if (e.data?.have === id) done(true); };
    ch.postMessage({ who: id });
    setTimeout(() => done(false), 300);
  });
}
if (window.BroadcastChannel) {
  const ch = new BroadcastChannel('songbattle-ids');
  ch.onmessage = e => { if (e.data?.who && e.data.who === cfg.id && S.role) ch.postMessage({ have: cfg.id }); };
}

// Für Tests/Fehlersuche
window.__sb = { S, cfg, THEMES, player, deck, TL };
