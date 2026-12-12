// Saison-Rangliste & Erfolge. Alles liegt auf dem Gerät (pro Konto, ohne Konto unter „_local“).
// Saison = Kalendermonat. Am Ende jedes Spiels schicken angemeldete Spieler ihren Saisonstand über den Host
// an alle (wie die ewige Bilanz). So baut sich jedes Handy die Rangliste aller Mitspieler auf.

const SKEY = u => 'songbattle.v1.stats.' + (u || '_local');
const BKEY = m => 'songbattle.v1.board.' + m;
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch { return d; } };
const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export const month = (d = new Date()) => d.toISOString().slice(0, 7);
export const monthName = m => new Date(m + '-15T12:00').toLocaleDateString('de-AT', { month: 'long', year: 'numeric' });

// Punkte für die Saison
export const PTS = { game: 10, win: 30, round: 5, guess: 2 };

export const BADGES = [
  ['first', '🎤', 'Erstes Spiel', 'Ein Spiel zu Ende gespielt'],
  ['win1', '🏆', 'Erster Sieg', 'Ein Spiel gewonnen'],
  ['streak3', '🔥', 'Siegesserie', '3 Spiele hintereinander gewonnen'],
  ['games10', '📅', 'Stammgast', '10 Spiele gespielt'],
  ['wins10', '👑', 'Champion', '10 Spiele gewonnen'],
  ['rounds10', '🎯', 'Rundenkönig', '10 Runden in Song Battle gewonnen'],
  ['perfect', '💯', 'Volltreffer', 'Ein Song mit 95 oder mehr Punkten'],
  ['crowd', '👥', 'Publikumsliebling', 'Alle Stimmen beim Publikumsvoting bekommen'],
  ['team', '🤝', 'Teamplayer', 'Ein Teamspiel 2 gegen 2 gewonnen'],
  ['joker', '🃏', 'Joker-Profi', 'Alle 4 Joker in einem Spiel benutzt'],
  ['fast', '⚡', 'Blitzohr', 'Einen Song in unter 5 Sekunden erkannt'],
  ['guess25', '🧠', 'Musik-Lexikon', '25 Songs richtig erraten'],
  ['quizwin', '🎧', 'Quizmaster', '„Errate den Song“ gewonnen'],
  ['auction', '🔨', 'Schnäppchenjäger', 'Ein Bieterduell gewonnen'],
];

const blank = () => ({ games: 0, wins: 0, streak: 0, bestStreak: 0, rounds: 0, guessed: 0, best: 0, badges: {}, seen: [], season: {} });
export function stats(u) { return { ...blank(), ...load(SKEY(u), {}) }; }

function season(st, m = month()) { return (st.season[m] = st.season[m] || { pts: 0, games: 0, wins: 0, rounds: 0 }); }
// Gleiches Ereignis nicht doppelt zählen (z. B. nach einem Neuladen)
function once(st, id) {
  if (st.seen.includes(id)) return false;
  st.seen = [...st.seen, id].slice(-300);
  return true;
}
function unlock(st, ids) {
  const now = new Date().toISOString().slice(0, 10);
  const got = [];
  for (const id of ids) if (!st.badges[id]) { st.badges[id] = now; got.push(BADGES.find(b => b[0] === id)); }
  return got.filter(Boolean);
}

// Runde vorbei. ev: { id, roundWin, score, guessed, fastMs, crowd }
export function recordRound(u, ev) {
  const st = stats(u);
  if (!once(st, 'r:' + ev.id)) return [];
  const se = season(st);
  const want = [];
  if (ev.roundWin) { st.rounds += 1; se.rounds += 1; se.pts += PTS.round; }
  if (ev.score) st.best = Math.max(st.best, ev.score);
  if (ev.guessed) { st.guessed += 1; se.pts += PTS.guess; }
  if (ev.score >= 95) want.push('perfect');
  if (ev.crowd) want.push('crowd');
  if (ev.fastMs != null && ev.fastMs < 5000) want.push('fast');
  if (st.rounds >= 10) want.push('rounds10');
  if (st.guessed >= 25) want.push('guess25');
  const got = unlock(st, want);
  store(SKEY(u), st);
  return got;
}

// Spiel vorbei. ev: { gid, kind, win, team, jokers }
export function recordGame(u, ev) {
  const st = stats(u);
  if (!once(st, 'g:' + ev.gid)) return [];
  const se = season(st);
  st.games += 1; se.games += 1; se.pts += PTS.game;
  if (ev.win) { st.wins += 1; se.wins += 1; se.pts += PTS.win; st.streak += 1; st.bestStreak = Math.max(st.bestStreak, st.streak); }
  else st.streak = 0;
  const want = ['first'];
  if (ev.win) want.push('win1');
  if (st.streak >= 3) want.push('streak3');
  if (st.games >= 10) want.push('games10');
  if (st.wins >= 10) want.push('wins10');
  if (ev.win && ev.team) want.push('team');
  if (ev.win && ev.kind === 'quiz') want.push('quizwin');
  if (ev.win && ev.kind === 'auction') want.push('auction');
  if (ev.jokers >= 4) want.push('joker');
  const got = unlock(st, want);
  store(SKEY(u), st);
  return got;
}

/* ---------- Rangliste ---------- */
export function myEntry(u, name) {
  const se = stats(u).season[month()] || { pts: 0, games: 0, wins: 0, rounds: 0 };
  return { u, name, m: month(), pts: se.pts, games: se.games, wins: se.wins, rounds: se.rounds };
}
const clean = e => e && typeof e === 'object' && typeof e.u === 'string' && /^\d{4}-\d{2}$/.test(e.m)
  ? { u: e.u.slice(0, 16), name: String(e.name || e.u).slice(0, 16), m: e.m, pts: Math.max(0, +e.pts || 0), games: Math.max(0, +e.games || 0), wins: Math.max(0, +e.wins || 0), rounds: Math.max(0, +e.rounds || 0) } : null;
export { clean as cleanEntry };
export function mergeBoard(entries) {
  for (const raw of entries || []) {
    const e = clean(raw);
    if (!e) continue;
    const b = load(BKEY(e.m), {});
    const old = b[e.u];
    // Jeder Spieler zählt seine Punkte selbst: der höhere (= neuere) Stand gewinnt
    if (!old || e.games > old.games || (e.games === old.games && e.pts > old.pts)) b[e.u] = e;
    store(BKEY(e.m), b);
  }
}
export function board(m = month(), me) {
  const b = load(BKEY(m), {});
  if (me) b[me.u] = myEntry(me.u, me.name);
  return Object.values(b).sort((a, c) => c.pts - a.pts || c.wins - a.wins);
}
