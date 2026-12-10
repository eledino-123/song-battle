// Konten (Username + Passwort) und die ewige Bilanz zwischen zwei Konten.
// Läuft ohne Server: Konten liegen auf dem Gerät. Die Bilanz wird als Liste von Spielen gespeichert
// (Spiel-ID → Gewinner) und am Ende jedes Spiels mit dem Gegner ausgetauscht und zusammengeführt.
// Dadurch zählt nichts doppelt, und wer die App neu installiert, bekommt seine Bilanz vom Gegner zurück.

const AKEY = 'songbattle.v1.accounts';
const HKEY = u => 'songbattle.v1.h2h.' + u;
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch { return d; } };
const store = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export const cleanUser = s => String(s || '').trim().toLowerCase().replace(/[^a-z0-9_.äöüß-]/g, '').slice(0, 16);

/* ---------- Passwort-Hash ---------- */
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
async function hashPw(pw, salt) {
  if (crypto.subtle) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 150000, hash: 'SHA-256' }, key, 256);
    return 'p2:' + hex(bits);
  }
  // Fallback ohne sichere Verbindung (nur lokale Tests): einfacher iterierter Hash
  let h = 2166136261 ^ salt.length;
  const s = salt + '|' + pw;
  for (let r = 0; r < 20000; r++) for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i) + r; h = Math.imul(h, 16777619) >>> 0; }
  return 'f1:' + h.toString(16);
}
const randSalt = () => hex(crypto.getRandomValues(new Uint8Array(12)));

/* ---------- Konten ---------- */
export function accounts() { return load(AKEY, {}); }

export async function register(name, pw) {
  const u = cleanUser(name);
  if (u.length < 3) throw new Error('Username braucht mindestens 3 Zeichen (Buchstaben, Zahlen, _ . -).');
  if (String(pw).length < 4) throw new Error('Passwort braucht mindestens 4 Zeichen.');
  const all = accounts();
  if (all[u]) throw new Error('Diesen Username gibt es auf diesem Handy schon. Melde dich an.');
  const salt = randSalt();
  all[u] = { u, name: String(name).trim().slice(0, 16), salt, hash: await hashPw(pw, salt), created: Date.now() };
  store(AKEY, all);
  return all[u];
}

export async function login(name, pw) {
  const u = cleanUser(name);
  const a = accounts()[u];
  if (!a) throw new Error('Kein Konto mit diesem Username auf diesem Handy. Registriere dich zuerst.');
  if (await hashPw(pw, a.salt) !== a.hash) throw new Error('Falsches Passwort.');
  return a;
}

export function removeAccount(u) {
  const all = accounts();
  delete all[u];
  store(AKEY, all);
  localStorage.removeItem(HKEY(u));
}

/* ---------- Ewige Bilanz ---------- */
// Format: { [gegnerUser]: { name, games: { [spielId]: gewinnerUser | '_' (jemand anderes) | '=' (unentschieden) } } }
export function h2hAll(u) { return load(HKEY(u), {}); }

export function h2h(u, opp) {
  const r = h2hAll(u)[opp];
  const games = Object.values(r?.games || {});
  return { name: r?.name || opp, games: games.length, me: games.filter(w => w === u).length, them: games.filter(w => w === opp).length };
}

// Ein Spiel eintragen (idempotent: gleiche Spiel-ID zählt nur einmal)
export function recordGame(u, gid, opps, winner) {
  const all = h2hAll(u);
  for (const { acc, name } of opps) {
    if (!acc || acc === u) continue;
    const r = all[acc] || (all[acc] = { name, games: {} });
    r.name = name || r.name;
    r.games[gid] = winner;
  }
  store(HKEY(u), all);
}

// Was ich über meine Gegner weiß, zum Austausch (nur Gegner aus diesem Spiel, max. 400 Spiele je Gegner)
export function exportFor(u, opps) {
  const all = h2hAll(u), out = {};
  for (const o of opps) {
    const g = all[o]?.games;
    if (g) out[o] = Object.fromEntries(Object.entries(g).slice(-400));
  }
  return out;
}

// Die Sicht des Gegners übernehmen: seine Spiele gegen mich sind auch meine Spiele gegen ihn
export function mergeFrom(u, opp, oppName, theirTable) {
  const games = theirTable?.[u];
  if (!games || typeof games !== 'object') return false;
  const all = h2hAll(u);
  const r = all[opp] || (all[opp] = { name: oppName, games: {} });
  let changed = false;
  for (const [gid, w] of Object.entries(games)) {
    if (typeof w !== 'string' || gid.length > 40) continue;
    if (!(gid in r.games)) { r.games[gid] = w; changed = true; }
  }
  if (changed) store(HKEY(u), all);
  return changed;
}

export function totals(u) {
  const all = h2hAll(u);
  const gids = new Map();
  for (const r of Object.values(all)) for (const [gid, w] of Object.entries(r.games || {})) gids.set(gid, w);
  const list = [...gids.values()];
  return { games: list.length, wins: list.filter(w => w === u).length };
}
