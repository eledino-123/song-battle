// Tasten-Duell: Ein Lied aus Apple Music, Tasten fallen in 4 Spuren im Takt der Musik.
// Wer mehr Punkte schafft, gewinnt das Lied. Die Tasten berechnet der Host aus der Hörprobe
// (Lautstärke-Anstiege = Schläge), damit alle genau dieselben Tasten spielen.

const COUNTDOWN_MS = 4000;
// travel = Sekunden, die eine Taste von oben bis unten braucht (wird im Lauf des Liedes schneller)
const DIFF = {
  easy: { travel: 1.9, label: '🙂 Leicht' },
  normal: { travel: 1.4, label: '😎 Normal' },
  hard: { travel: 1.05, label: '🔥 Schwer' },
};
const HIT = 100; // Punkte pro getroffener Taste (+ Combo-Bonus)
const PERFECT = 50; // Bonus, wenn die Taste genau im Takt (unten) getippt wird
const HOLD_PPS = 220; // Punkte pro Sekunde beim Halten einer langen Taste
// Tempo zieht im Lauf an (wie bei echten Piano-Spielen): bis zu 30 % schneller
export const travelAt = (diff, t) => (DIFF[diff] || DIFF.normal).travel * Math.max(0.7, 1 - t / 400);

// kleiner, wiederholbarer Zufall (gleicher Song → gleiche Spuren)
function rng(seed) {
  let a = 0;
  for (const c of String(seed)) a = (a * 31 + c.charCodeAt(0)) | 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Hörprobe analysieren: Anschläge (Onsets), Tempo (BPM) und das Raster der Schläge.
// So liegen die Tasten genau auf dem Takt des Liedes statt irgendwo dazwischen.
export function analyze(audio) {
  const sr = audio.sampleRate, hop = 256, fps = sr / hop, data = audio.getChannelData(0);
  const n = Math.floor(data.length / hop);
  if (n < fps * 4) return null;
  // Energie gesamt + Bass (Kick) je Fenster
  const eAll = new Float32Array(n), eLow = new Float32Array(n);
  const aLow = 1 - Math.exp(-2 * Math.PI * 150 / sr);
  let low = 0;
  for (let i = 0; i < n; i++) {
    let s = 0, l = 0;
    for (let j = i * hop, k = j + hop; j < k; j++) { const v = data[j]; low += aLow * (v - low); s += v * v; l += low * low; }
    eAll[i] = Math.log10(1e-8 + s / hop) * 10; eLow[i] = Math.log10(1e-8 + l / hop) * 10;
  }
  // Onset-Kurve: positive Anstiege, leicht geglättet
  const raw = new Float32Array(n);
  for (let i = 1; i < n; i++) raw[i] = Math.max(0, eAll[i] - eAll[i - 1]) + 1.4 * Math.max(0, eLow[i] - eLow[i - 1]);
  const env = new Float32Array(n);
  for (let i = 1; i < n - 1; i++) env[i] = (raw[i - 1] + 2 * raw[i] + raw[i + 1]) / 4;
  // gleitender Mittelwert abziehen (nur echte Spitzen zählen)
  const W = Math.round(fps * 0.5), on = new Float32Array(n);
  let acc = 0;
  for (let i = 0; i < Math.min(n, W); i++) acc += env[i];
  for (let i = 0; i < n; i++) {
    const lo = i - W - 1, hi = i + W;
    if (hi < n) acc += env[hi];
    if (lo >= 0) acc -= env[lo];
    const m = acc / (Math.min(n - 1, hi) - Math.max(0, lo + 1) + 1);
    on[i] = Math.max(0, env[i] - m);
  }
  // Tempo per Autokorrelation (60–190 BPM, bevorzugt um 120)
  const minL = Math.floor(fps * 60 / 190), maxL = Math.ceil(fps * 60 / 60);
  const ac = new Float32Array(maxL + 2);
  for (let L = minL - 1; L <= maxL + 1; L++) { let s = 0; for (let i = 0; i + L < n; i++) s += on[i] * on[i + L]; ac[L] = s / (n - L); }
  let best = 0, bestL = Math.round(fps / 2);
  for (let L = minL; L <= maxL; L++) {
    const bpm = 60 * fps / L;
    // Treffer auch bei doppeltem Abstand belohnen (echter Takt statt Zufall)
    const sc = (ac[L] + 0.5 * (ac[2 * L] || 0)) * Math.exp(-0.5 * (Math.log2(bpm / 120) / 0.9) ** 2);
    if (sc > best) { best = sc; bestL = L; }
  }
  // Feinjustierung (Parabel)
  const y0 = ac[bestL - 1], y1 = ac[bestL], y2 = ac[bestL + 1], den = y0 - 2 * y1 + y2;
  const Lf = bestL + (den ? Math.max(-0.5, Math.min(0.5, 0.5 * (y0 - y2) / den)) : 0);
  const P = Lf / fps; // Sekunden pro Schlag
  // Phase: wo liegt der erste Schlag?
  const val = t => { const f = t * fps; const i = Math.floor(f); return i >= 0 && i < n - 1 ? on[i] + (on[i + 1] - on[i]) * (f - i) : 0; };
  let bestPh = 0, bestS = -1;
  for (let k = 0; k < 64; k++) {
    const ph = P * k / 64;
    let s = 0;
    for (let t = ph; t < n / fps; t += P) s += val(t);
    if (s > bestS) { bestS = s; bestPh = ph; }
  }
  // Schläge verfolgen und an echte Anschläge in der Nähe andocken (kleine Tempo-Schwankungen)
  const peakNear = (t, w) => { let bi = -1, bv = 0; for (let i = Math.max(1, Math.round((t - w) * fps)); i <= Math.min(n - 2, Math.round((t + w) * fps)); i++) if (on[i] > bv && on[i] >= on[i - 1] && on[i] >= on[i + 1]) { bv = on[i]; bi = i; } return bi < 0 ? null : { t: bi / fps, v: bv }; };
  let mean = 0; for (let i = 0; i < n; i++) mean += on[i]; mean /= n;
  const beats = [];
  for (let t = bestPh; t < n / fps - 0.05; ) {
    const pk = peakNear(t, 0.06);
    const b = pk && pk.v > mean * 2 ? t + 0.5 * (pk.t - t) : t;
    beats.push(b);
    t = b + P;
  }
  // Stärke an einem Zeitpunkt (relativ zum Durchschnitt) und Lautstärke (für lange Tasten)
  const strength = t => { let v = 0; for (let i = Math.max(0, Math.round((t - 0.035) * fps)); i <= Math.min(n - 1, Math.round((t + 0.035) * fps)); i++) v = Math.max(v, on[i]); return v / (mean * 3 + 1e-6); };
  let eMax = -200; for (let i = 0; i < n; i++) eMax = Math.max(eMax, eAll[i]);
  const loud = (a, b) => { let s = 0, c = 0; for (let i = Math.max(0, Math.round(a * fps)); i < Math.min(n, Math.round(b * fps)); i++) { s += eAll[i]; c++; } return c ? s / c - eMax : -99; };
  return { bpm: Math.round(600 * fps / Lf) / 10, P, beats, strength, loud };
}

// Aus der Analyse eine Tastenfolge bauen: [Zeit ms, Spur 0–3, Haltedauer ms (lange Taste)]
// Leicht: jeder Schlag · Normal: + Achtel bei Anschlägen · Schwer: Achtel, Sechzehntel, Doppeltasten
export function makeChart(an, diff, seed, dur = 30, from = 1.6) {
  const r = rng(seed);
  const end = dur - 0.8;
  let P, beats, strength, loud;
  if (an && an.beats.length >= 8) ({ P, beats, strength, loud } = an);
  else {
    // keine Analyse möglich: festes 120-BPM-Raster
    P = 0.5; beats = []; for (let t = 0; t < dur; t += P) beats.push(t);
    strength = t => (Math.round(t / P * 2) % 2 ? 0.8 : 1.2) + 0.3 * Math.sin(t * 1.7); loud = () => -6;
  }
  // Raster: Schlag (0), Achtel (1), Sechzehntel (2)
  const slots = [];
  beats.forEach((b, i) => {
    const nb = beats[i + 1] ?? b + P, d = nb - b;
    slots.push({ t: b, lv: 0, bi: i });
    slots.push({ t: b + d / 4, lv: 2, bi: i }, { t: b + d / 2, lv: 1, bi: i }, { t: b + 3 * d / 4, lv: 2, bi: i });
  });
  const use = slots.filter(s => s.t >= from && s.t <= end).filter(s => {
    const st = strength(s.t);
    if (diff === 'easy') return s.lv === 0 ? st > 0.15 || s.bi % 2 === 0 : false;
    if (diff === 'hard') return s.lv === 0 || (s.lv === 1 && st > 0.35) || (s.lv === 2 && st > 1.1);
    return s.lv === 0 || (s.lv === 1 && st > 0.55); // normal
  });
  // Lange Tasten: dort, wo der Klang weiterklingt, aber kaum neue Anschläge kommen
  const beatsIn = use.filter(s => s.lv === 0);
  const holdLen = { easy: [2, 3], normal: [1.5, 2], hard: [1, 1.5] }[diff] || [1.5, 2];
  const cands = beatsIn.map(s => {
    const h = holdLen[r() < 0.5 ? 0 : 1], e = s.t + h * P;
    if (e > end) return null;
    const inside = use.filter(o => o.t > s.t + 0.01 && o.t < e - 0.01);
    const att = inside.length ? inside.reduce((m, o) => m + strength(o.t), 0) / inside.length : 0;
    return { s, h, e, sc: loud(s.t, e) * 0.08 - att + strength(s.t) * 0.3 + r() * 0.25 };
  }).filter(Boolean).sort((a, b) => b.sc - a.sc);
  const want = Math.max(2, Math.round(beatsIn.length / (diff === 'easy' ? 7 : 9)));
  const holds = [];
  for (const c of cands) {
    if (holds.length >= want) break;
    if (holds.some(h => c.s.t < h.e + 3 * P && h.s.t < c.e + 3 * P)) continue;
    holds.push(c);
  }
  const notes = [];
  const busy = [0, 0, 0, 0]; // Spur belegt bis (Finger hält eine lange Taste)
  let last = Math.floor(r() * 4), lastT = -9;
  const pick = (t, not = -1) => {
    const free = [0, 1, 2, 3].filter(l => busy[l] <= t + 0.05 && l !== not && l !== last);
    const opts = free.length ? free : [0, 1, 2, 3].filter(l => l !== not && l !== last);
    return opts[Math.floor(r() * opts.length)];
  };
  for (const s of use) {
    const hd = holds.find(h => h.s === s);
    if (!hd && holds.some(h => s.t > h.s.t + 0.01 && s.t < h.e - 0.01)) {
      // während einer langen Taste nur in anderen Spuren weiterspielen (ab Normal)
      if (diff === 'easy' || s.lv !== 0) continue;
    }
    const lane = pick(s.t);
    if (hd) {
      const ms = Math.round((hd.e - s.t) * 1000 - Math.min(120, P * 250));
      notes.push([Math.round(s.t * 1000), lane, ms]);
      busy[lane] = hd.e + 0.1;
    } else notes.push([Math.round(s.t * 1000), lane]);
    // Doppeltaste auf betonten Schlägen (nur Schwer)
    if (diff === 'hard' && s.lv === 0 && !hd && strength(s.t) > 1.4 && s.t - lastT > 2 * P && r() < 0.6) {
      const l2 = pick(s.t, lane);
      if (l2 !== undefined) { notes.push([Math.round(s.t * 1000), l2]); lastT = s.t; }
    }
    last = lane;
  }
  return notes;
}

// Solo-Rekorde pro Lied + Schwierigkeit + Länge (nur auf diesem Gerät)
const BEST_KEY = 'sb-tbest';
const bestKey = (g, song) => `${song.id || song.title}|${g.settings.tDiff || 'normal'}|${g.settings.tLen || 3}|${(g.settings.tLen || 3) > 1 ? g.settings.tMode || 'medley' : ''}`;
function readBest() { try { return JSON.parse(localStorage.getItem(BEST_KEY) || '{}'); } catch { return {}; } }
const stars = acc => acc >= 97 ? 3 : acc >= 85 ? 2 : acc >= 65 ? 1 : 0;

const norm = t => String(t || '').toLowerCase().replace(/\s*[([].*?[)\]]/g, '').replace(/\s+-\s+.*$/, '').replace(/[^\p{L}\p{N}]+/gu, '');
const sameArtistLoose = (a, b) => { const x = norm(a), y = norm(b); return x === y || (y.length >= 3 && x.includes(y)); };

export function initTiles(x) {
  const { S, cfg, sync, toast, buzz, beep, esc, avatarEl, isHost, cover, decodeMono, searchSongs, preload, playSong, player, deck, rivalCard, appleLink, cleanSong, confetti } = x;
  const active = g => g.players.filter(p => !p.left);
  const off = () => S.role === 'guest' ? S.clock : 0;
  const pname = (g, id) => esc(g.players.find(p => p.id === id)?.name || '?');
  const fmt = n => Math.round(n).toLocaleString('de-AT');

  /* ---------- Host ---------- */
  function start() {
    const g = S.game;
    g.players.forEach(p => { p.score = 0; p.wins = 0; p.last = 0; });
    g.th = [];
    g.round = 0;
    pickPhase();
  }
  function pickPhase() {
    const g = S.game;
    g.round += 1;
    const keep = g.t?.keep || null;
    // Revanche: gleiches Lied, alle sind automatisch dabei
    g.t = { prop: keep, ok: keep ? active(g).map(p => p.id) : [], live: {} };
    g.phase = 'tpick';
    S.results = []; S.query = '';
    sync();
    if (keep) check();
  }
  function propose(p, song) {
    const g = S.game;
    if (g.phase !== 'tpick' || !p) return;
    song = cleanSong(song);
    if (!song?.preview) return;
    g.t.prop = { song, by: p.id };
    g.t.ok = [p.id];
    sync();
    check();
  }
  function accept(p) {
    const g = S.game;
    if (g.phase !== 'tpick' || !p || !g.t.prop || g.t.ok.includes(p.id)) return;
    g.t.ok = [...g.t.ok, p.id];
    sync();
    check();
  }
  function check() {
    const g = S.game;
    if (g.phase === 'tpick' && g.t.prop && active(g).every(p => g.t.ok.includes(p.id))) load();
  }
  // Medley: weitere Lieder vom selben Artist (verschiedene Titel, mit Hörprobe)
  async function medleySongs(song, n) {
    if (n <= 0) return [];
    const list = await searchSongs(song.artist, cfg.store).catch(() => []);
    const seen = new Set([norm(song.title)]), out = [];
    for (const s of list) {
      if (out.length >= n) break;
      if (!s.preview || !sameArtistLoose(s.artist, song.artist) || seen.has(norm(s.title))) continue;
      seen.add(norm(s.title));
      const c = cleanSong(s);
      if (c) out.push(c);
    }
    return out;
  }
  async function load() {
    const g = S.game;
    g.phase = 'tload';
    sync();
    const song = g.t.prop.song;
    const diff = g.settings.tDiff || 'normal';
    const L = Math.max(1, Math.min(5, g.settings.tLen || 3));
    const medley = (g.settings.tMode || 'medley') === 'medley';
    const order = ['easy', 'normal', 'hard'];
    // Liste der Abschnitte (je eine 30-s-Hörprobe)
    let parts;
    if (medley) {
      const more = await Promise.race([medleySongs(song, L - 1), new Promise(r => setTimeout(() => r([]), 7000))]);
      parts = [song, ...more];
      while (parts.length < L) parts.push(song); // zu wenige Lieder gefunden → Hauptlied wiederholen
      parts = parts.map((s, k) => ({ song: s, diff: s === song && k ? order[Math.min(2, order.indexOf(diff) + 1)] : diff }));
    } else parts = Array.from({ length: L }, (_, k) => ({ song, diff: order[Math.min(2, order.indexOf(diff) + k)] }));
    const audios = await Promise.all(parts.map(pt => Promise.race([decodeMono(pt.song.preview), new Promise(r => setTimeout(() => r(null), 9000))])));
    if (S.game !== g || g.phase !== 'tload') return;
    const notes = [], segs = [];
    let at = 0;
    parts.forEach((pt, k) => {
      const audio = audios[k];
      const d = Math.min(31, audio?.duration || 30);
      // ab dem 2. Abschnitt geht es ohne Pause weiter
      let an = null;
      try { an = audio ? analyze(audio) : null; } catch { an = null; }
      makeChart(an, pt.diff, pt.song.id + pt.diff + k, d, k ? 0.4 : 1.6)
        .forEach(([ms, lane, hold]) => notes.push(hold ? [ms + Math.round(at * 1000), lane, hold] : [ms + Math.round(at * 1000), lane]));
      segs.push({ song: { id: pt.song.id, title: pt.song.title, artist: pt.song.artist, art: pt.song.art, url: pt.song.url, preview: pt.song.preview }, start: at, dur: d, bpm: an?.bpm || 0 });
      at += d;
    });
    const now = Date.now();
    g.t.chart = { notes, dur: at, segs, medley, diff, real: audios.some(Boolean) };
    g.t.startsAt = now + COUNTDOWN_MS;
    g.t.endsAt = now + COUNTDOWN_MS + at * 1000;
    g.t.live = {};
    g.phase = 'tplay';
    sync();
  }
  // Live-Punkte: { t:'tscore', s, c, fin, acc, max, hits }
  function score(p, m) {
    const g = S.game;
    if (g.phase !== 'tplay' || !p) return;
    const prev = g.t.live[p.id];
    if (prev?.fin) return;
    g.t.live[p.id] = { s: Math.max(0, Math.min(1e6, +m.s || 0)), c: +m.c || 0, fin: !!m.fin, acc: Math.max(0, Math.min(100, +m.acc || 0)), max: +m.max || 0, hits: +m.hits || 0, miss: +m.miss || 0 };
    dirty = true;
    if (m.fin) finishCheck();
  }
  let dirty = false, lastSync = 0;
  function finishCheck() {
    const g = S.game;
    if (g.phase !== 'tplay') return;
    if (active(g).every(p => g.t.live[p.id]?.fin) || Date.now() > g.t.endsAt + 6000) result();
  }
  function result() {
    const g = S.game, t = g.t;
    const rows = g.players.filter(p => !p.left || t.live[p.id]).map(p => ({ id: p.id, ...(t.live[p.id] || { s: 0, acc: 0, max: 0, hits: 0, miss: 0 }) }))
      .sort((a, b) => b.s - a.s || b.acc - a.acc);
    const top = rows[0];
    rows.forEach(r => { r.win = !g.solo && !!top && r.s === top.s && r.acc === top.acc && top.s > 0; });
    if (g.solo && top) {
      // persönlicher Rekord
      const all = readBest(), k = bestKey(g, t.prop.song), prev = all[k] || null;
      t.rec = { prev: prev?.s || 0, isNew: top.s > (prev?.s || 0) && top.s > 0 };
      if (t.rec.isNew) { all[k] = { s: top.s, acc: top.acc, at: Date.now() }; try { localStorage.setItem(BEST_KEY, JSON.stringify(all)); } catch {} }
    }
    for (const r of rows) { const p = g.players.find(q => q.id === r.id); if (p) { p.score += r.s; p.last = r.s; if (r.win) p.wins = (p.wins || 0) + 1; } }
    t.rows = rows;
    g.th = [...(g.th || []), { song: { title: t.prop.song.title, artist: t.prop.song.artist, art: t.prop.song.art, url: t.prop.song.url }, rows: rows.map(r => ({ id: r.id, s: r.s, win: r.win })) }];
    g.phase = 'tresult';
    sync();
  }
  function next(same) {
    const g = S.game;
    if (g.phase !== 'tresult') return;
    g.t.keep = same ? g.t.prop : null;
    pickPhase();
  }
  function end() { const g = S.game; if (g.phase === 'tresult') { g.phase = 'final'; sync(); } }

  function message(p, msg) {
    if (S.game?.kind !== 'tiles') return;
    if (msg.t === 'tprop') propose(p, msg.song);
    if (msg.t === 'tok') accept(p);
    if (msg.t === 'tscore') score(p, msg);
  }

  /* ---------- eigene Aktionen ---------- */
  const mePl = () => S.game.players.find(p => p.id === cfg.id);
  function myPropose(song) { buzz(20); if (isHost()) propose(mePl(), song); else S.net?.send({ t: 'tprop', song }); }
  function myAccept() { buzz(20); if (isHost()) accept(mePl()); else { S.net?.send({ t: 'tok' }); S.game.t.ok = [...S.game.t.ok, cfg.id]; x.render(); } }
  function sendScore(fin) {
    const st = play;
    if (!st) return;
    const m = { t: 'tscore', s: Math.round(st.s), c: st.combo, fin, acc: st.acc(), max: st.max, hits: st.hits, miss: st.miss };
    if (isHost()) score(mePl(), m); else S.net?.send(m);
  }

  /* ---------- Spiel (Zeichnen, Tippen) ---------- */
  let play = null; // lokaler Zustand des laufenden Liedes
  function songTime() {
    const g = S.game;
    const wall = (Date.now() - (g.t.startsAt + off())) / 1000;
    const seg = segAt(g, wall);
    const raw = seg && deck.url === seg.song.preview ? deck.pos() : -1;
    const pos = raw >= 0 ? raw + seg.start : -1;
    // Audio-Position ist genauer; nur nehmen, wenn sie plausibel zur Uhr passt
    return pos >= 0 && Math.abs(pos - wall) < 0.6 ? pos : wall;
  }
  const segs = g => g.t.chart.segs || [{ song: g.t.prop.song, start: 0, dur: g.t.chart.dur }];
  const segAt = (g, t) => { const l = segs(g); let i = 0; while (i < l.length - 1 && t >= l[i + 1].start) i++; return l[i]; };
  function begin(g) {
    const notes = g.t.chart.notes.map(([ms, lane, hold]) => ({ t: ms / 1000, lane, hit: null, h: (hold || 0) / 1000 }));
    play = {
      key: g.code + g.round, notes, holds: new Map(), s: 0, combo: 0, max: 0, hits: 0, miss: 0, wrong: 0, pts: 0, perf: 0, holdOk: 0, fx: [], lane: [0, 0, 0, 0], sent: 0, fin: false, music: false,
      acc() { return notes.length ? Math.round(this.hits / notes.length * 1000) / 10 : 0; },
    };
    segs(g).forEach(sg => preload(sg.song.preview));
    player.stop();
  }
  function judge(text, cls) { play.fx.push({ text, cls, at: performance.now() }); if (play.fx.length > 4) play.fx.shift(); }
  // Getippt wird direkt auf die Taste, egal wo sie gerade ist (keine Linie)
  let geo = null; // aktuelle Maße der Leinwand
  const trv = (g, t) => travelAt(g.t.chart.diff, t);
  const yAt = (g, nt, t) => geo.H * (1 - (nt - t) / trv(g, nt)); // Unterkante einer Taste zur Zeit nt
  function tap(lane, y, pid) {
    const g = S.game;
    if (!play || g.phase !== 'tplay' || !geo) return;
    const t = songTime();
    if (t < -0.2) return;
    play.lane[lane] = performance.now();
    const tol = Math.max(14, geo.th * 0.18);
    let best = null, bestD = 1e9;
    for (const n of play.notes) {
      const dt = n.t - t;
      if (dt > trv(g, n.t) * 1.2) break;
      if (n.hit || n.lane !== lane) continue;
      const bottom = yAt(g, n.t, t), top = n.h ? yAt(g, n.t + n.h, t) - geo.th : bottom - geo.th;
      if (y < top - tol || y > bottom + tol) continue;
      // die unterste Taste zuerst
      const d = geo.H - bottom;
      if (d < bestD) { best = n; bestD = d; }
    }
    if (!best) {
      play.wrong++; play.combo = 0; play.s = Math.max(0, play.s - 30);
      judge('DANEBEN −30', 'bad');
      if (!cfg.mute) beep([[180, 0, .08]], .1);
      return;
    }
    best.hit = best.h ? 'hold' : 'ok';
    best.at = t;
    play.combo++; play.max = Math.max(play.max, play.combo); play.hits++;
    // im Takt = Taste erreicht gerade den unteren Rand
    const perfect = Math.abs(best.t - t) <= 0.13;
    const pts = HIT + 2 * Math.min(play.combo, 50) + (perfect ? PERFECT : 0);
    play.s += pts;
    if (perfect) play.perf++;
    judge(perfect ? `PERFEKT +${pts}` : '+' + pts, perfect ? 'perfect' : 'great');
    if (best.h) { best.last = Math.max(t, best.t - 0.3); best.pid = pid; play.holds.set(pid ?? 'k' + lane, best); }
    if (play.combo % 25 === 0) { judge(`${play.combo} COMBO! 🔥`, 'combo'); buzz([20, 30, 20]); }
  }
  // Finger losgelassen: lange Taste fertig?
  function release(pid) {
    const n = play?.holds.get(pid);
    if (!n) return;
    play.holds.delete(pid);
    if (n.hit !== 'hold') return;
    const t = songTime();
    holdPts(n, t);
    // kurz antippen reicht: kein Abzug, keine Combo weg; nur der Halte-Bonus fehlt
    if (n.t + n.h - t > 0.18) n.hit = 'rel';
    else holdDone(n);
  }
  function holdPts(n, t) {
    const to = Math.min(t, n.t + n.h);
    if (to > n.last) { play.s += (to - n.last) * HOLD_PPS; n.last = to; }
  }
  function holdDone(n) {
    n.hit = 'held';
    play.s += PERFECT;
    play.holdOk++;
    judge(`GEHALTEN +${PERFECT}`, 'perfect');
    buzz(15);
  }

  let raf = 0, cv = null, ctx2 = null;
  function loop() {
    raf = 0;
    const g = S.game;
    if (!play || !g || g.phase !== 'tplay' || !cv?.isConnected) return;
    const t = songTime();
    // Musik genau zum Start (bei Verspätung an der richtigen Stelle einsteigen)
    const l = segs(g), seg = segAt(g, Math.max(0, t)), k = l.indexOf(seg);
    if (t >= -0.05 && t < g.t.chart.dur && play.pass !== k) {
      const first = play.pass === undefined;
      play.pass = k; play.music = true;
      playSong(seg.song, first ? 0 : 250, Math.max(0, t - seg.start));
      if (k > 0) {
        judge(g.t.chart.medley && seg.song.preview !== l[k - 1].song.preview ? `🎵 ${seg.song.title}` : `⚡ DURCHGANG ${k + 1}/${l.length}`, 'combo');
        if (!cfg.mute) beep([[523, 0, .08], [784, .1, .12]], .1);
        const hs = document.querySelector('.tsong');
        if (hs) hs.innerHTML = `${cover(seg.song)}<div><b>${esc(seg.song.title)}</b><small>${esc(seg.song.artist)} · ${k + 1}/${l.length}</small></div>`;
      }
    }
    // verpasste Tasten: unten aus dem Bild gerutscht
    for (const n of play.notes) {
      const gone = geo ? trv(g, n.t) * (geo.th / geo.H) + 0.05 : 0.3;
      if (n.t > t - gone) break;
      if (!n.hit) { n.hit = 'miss'; play.miss++; play.combo = 0; judge('VERPASST', 'bad'); }
    }
    // lange Tasten, die gerade gehalten werden
    for (const [pid, n] of play.holds) {
      if (n.hit !== 'hold') { play.holds.delete(pid); continue; }
      holdPts(n, t);
      if (t >= n.t + n.h - 0.04) { play.holds.delete(pid); holdDone(n); }
    }
    draw(g, t);
    const now = Date.now();
    if (now - play.sent > 700) { play.sent = now; sendScore(false); hud(g); }
    if (!play.fin && t > g.t.chart.dur + 0.3) {
      play.fin = true;
      sendScore(true);
      judge('FERTIG!', 'combo');
      if (!cfg.mute) beep([[660, 0, .1], [880, .12, .1], [1320, .24, .25]]);
      hud(g);
    }
    raf = requestAnimationFrame(loop);
  }
  function draw(g, t) {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = cv.clientWidth, H = cv.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const c = ctx2;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    const lw = W / 4, th = Math.min(H * 0.15, lw * 1.3);
    geo = { W, H, th };
    const nowP = performance.now();
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.065)';
      c.fillRect(i * lw, 0, lw, H);
      const fl = Math.max(0, 1 - (nowP - play.lane[i]) / 220);
      if (fl > 0) { c.fillStyle = `rgba(34,211,238,${0.12 * fl})`; c.fillRect(i * lw, 0, lw, H); }
    }
    // Tasten
    for (const n of play.notes) {
      const tr = trv(g, n.t), dt = n.t - t;
      if (dt > tr * 1.2) break;
      if (dt + n.h < -tr * 0.5) continue;
      const y = yAt(g, n.t, t); // Unterkante der Taste
      const x0 = n.lane * lw + 4, w = lw - 8;
      if (n.h) { drawHold(c, g, n, t, x0, w, y, th, H); continue; }
      if (n.hit && n.hit !== 'miss') {
        // getroffen: kurz aufleuchten und verschwinden (an der Stelle, wo sie getippt wurde)
        const k = Math.min(1, (t - n.at) / 0.25);
        if (k >= 1) continue;
        const yh = yAt(g, n.t, n.at);
        c.globalAlpha = 1 - k;
        c.fillStyle = '#ffc53d';
        rr(c, x0 - k * 8, yh - th - k * 8, w + k * 16, th + k * 16, 12); c.fill();
        c.globalAlpha = 1;
        continue;
      }
      const gr = c.createLinearGradient(0, y - th, 0, y);
      if (n.hit === 'miss') { gr.addColorStop(0, '#7f1d1d'); gr.addColorStop(1, '#ef4444'); }
      else { gr.addColorStop(0, '#7c3aed'); gr.addColorStop(1, '#ff2d78'); }
      c.fillStyle = gr;
      rr(c, x0, y - th, w, th, 12); c.fill();
      c.fillStyle = 'rgba(255,255,255,.25)';
      rr(c, x0 + 6, y - th + 6, w - 12, 6, 3); c.fill();
    }
    // Countdown
    if (t < 0) {
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `900 ${Math.round(W * 0.28)}px ui-rounded, -apple-system, sans-serif`;
      c.fillText(String(Math.ceil(-t)), W / 2, H * 0.42);
      c.font = `800 18px -apple-system, sans-serif`;
      c.fillText('Tippen, wenn die Taste unten ankommt', W / 2, H * 0.58);
      c.fillText('Lange Tasten: antippen reicht, halten gibt Bonus ✋', W / 2, H * 0.58 + 26);
    }
    // Bewertung + Combo
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const f = play.fx[play.fx.length - 1];
    if (f) {
      const k = (nowP - f.at) / 600;
      if (k < 1) {
        c.globalAlpha = 1 - k * k;
        c.fillStyle = { perfect: '#ffc53d', great: '#22d3ee', bad: '#f87171', combo: '#fff' }[f.cls] || '#fff';
        c.font = `900 ${Math.round(Math.min(22, W * 0.058) * (1.1 - k * 0.1))}px ui-rounded, -apple-system, sans-serif`;
        c.fillText(f.text, W / 2, 22);
        c.globalAlpha = 1;
      }
    }
    if (play.combo >= 5) { c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '800 13px ui-rounded, -apple-system, sans-serif'; c.fillText(`${play.combo}× Combo`, W / 2, 44); }
    const bar = document.getElementById('tprog');
    if (bar) bar.style.width = Math.max(0, Math.min(100, t / g.t.chart.dur * 100)) + '%';
    const me = document.getElementById('tme');
    if (me) me.textContent = fmt(play.s);
  }
  // lange Taste: hoher Balken; beim Halten füllt er sich von unten golden
  function drawHold(c, g, n, t, x0, w, y, th, H) {
    if (n.hit === 'held' && t - (n.t + n.h) > 0.3) return;
    let top = yAt(g, n.t + n.h, t) - th, bot = y;
    const holding = n.hit === 'hold' || n.hit === 'held';
    if (holding) bot = Math.min(bot, H); // gehaltene Taste bleibt am unteren Rand
    if (bot - top < 12) top = bot - 12;
    const gr = c.createLinearGradient(0, top, 0, bot);
    if (n.hit === 'rel') c.globalAlpha = 0.3;
    if (n.hit === 'miss') { gr.addColorStop(0, '#450a0a'); gr.addColorStop(1, '#b91c1c'); }
    else { gr.addColorStop(0, '#0e7490'); gr.addColorStop(1, '#6d28d9'); }
    c.fillStyle = gr;
    rr(c, x0, top, w, bot - top, 12); c.fill();
    // Mittellinie (zeigt: halten!)
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.fillRect(x0 + w / 2 - 2, top + 10, 4, Math.max(0, bot - top - th * 0.6 - 10));
    // Kopf
    c.fillStyle = n.hit === 'miss' ? '#ef4444' : '#22d3ee';
    rr(c, x0, Math.max(top, bot - th * 0.6), w, Math.min(th * 0.6, bot - top), 12); c.fill();
    if (holding) {
      const k = n.hit === 'held' ? 1 : Math.max(0, Math.min(1, (t - n.at) / Math.max(0.05, n.t + n.h - n.at)));
      const fh = (bot - top) * k;
      c.fillStyle = 'rgba(255,197,61,.9)';
      rr(c, x0, bot - fh, w, fh, 12); c.fill();
      if (n.hit === 'hold') { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(x0, bot - fh - 3, w, 3); }
    }
    c.globalAlpha = 1;
  }
  function rr(c, x0, y0, w, h, r) { c.beginPath(); c.moveTo(x0 + r, y0); c.arcTo(x0 + w, y0, x0 + w, y0 + h, r); c.arcTo(x0 + w, y0 + h, x0, y0 + h, r); c.arcTo(x0, y0 + h, x0, y0, r); c.arcTo(x0, y0, x0 + w, y0, r); c.closePath(); }
  function hud(g) {
    const el = document.getElementById('topp');
    if (!el || !g.t) return;
    if (g.solo) { const b = readBest()[bestKey(g, g.t.prop.song)]; el.innerHTML = `<span>🏅 Rekord <b>${b ? fmt(b.s) : '–'}</b></span>`; return; }
    el.innerHTML = g.players.filter(p => p.id !== cfg.id && !p.left).map(p => { const l = g.t.live[p.id]; return `<span>${esc(p.avatar)} ${esc(p.name)} <b>${fmt(l?.s || 0)}</b>${l?.fin ? ' ✓' : ''}</span>`; }).join('');
  }
  function mount() {
    const g = S.game;
    cv = document.getElementById('tcv');
    if (!cv) return;
    ctx2 = cv.getContext('2d');
    if (!play || play.key !== g.code + g.round) begin(g);
    cv.addEventListener('pointerdown', e => {
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch {}
      const r = cv.getBoundingClientRect();
      tap(Math.max(0, Math.min(3, Math.floor((e.clientX - r.left) / r.width * 4))), e.clientY - r.top, e.pointerId);
    });
    const up = e => release(e.pointerId);
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    hud(g);
    if (!raf) raf = requestAnimationFrame(loop);
  }

  /* ---------- tick ---------- */
  function tick() {
    const g = S.game;
    if (!g || g.kind !== 'tiles') return;
    if (isHost() && g.phase === 'tplay') {
      if (dirty && Date.now() - lastSync > 800) { dirty = false; lastSync = Date.now(); sync(true); }
      finishCheck();
    }
    if (g.phase === 'tplay') hud(g);
    document.body.classList.toggle('tiles-on', g.phase === 'tplay');
  }
  function resume() {
    const g = S.game;
    if (g?.kind === 'tiles' && g.phase === 'tplay' && play && !cfg.mute) { const t = songTime(); if (t > 0 && t < g.t.chart.dur) { const sg = segAt(g, t); playSong(sg.song, 200, t - sg.start); } }
  }

  /* ---------- Ansichten ---------- */
  function vPick() {
    const g = S.game, t = g.t;
    const prop = t.prop;
    const mineOk = t.ok.includes(cfg.id);
    const waiting = active(g).filter(p => !t.ok.includes(p.id));
    return `<section class="screen pick tpick">
      <div class="themehead small"><div class="th-top"><span class="rbadge">Lied ${g.round}</span><span class="jbadge">${(DIFF[g.settings.tDiff] || DIFF.normal).label}</span></div>
        <div class="th-title"><span>🎹</span>${g.solo ? 'Welches Lied spielst du?' : 'Welches Lied spielt ihr?'}</div></div>
      ${prop ? `<div class="card tprop ${mineOk ? 'ok' : ''}">
        <p class="lbl">${prop.by === cfg.id ? 'Dein Vorschlag' : `${pname(g, prop.by)} schlägt vor`}</p>
        <div class="song big">${cover(prop.song, 'lg')}<div class="meta"><b>${esc(prop.song.title)}</b><span>${esc(prop.song.artist)}</span></div>${x.playBtn(prop.song)}</div>
        ${mineOk ? `<p class="hint center">${waiting.length ? `Warte auf ${waiting.map(p => esc(p.name)).join(', ')}…` : 'Los geht’s…'}</p>` : `<button class="btn primary big" data-act="tok">✅ Mit diesem Lied spielen</button>`}
      </div>` : ''}
      <p class="lbl">${prop ? (mineOk ? 'Doch ein anderes Lied?' : 'Oder anderes Lied vorschlagen') : 'Such ein Lied aus Apple Music'}</p>
      <div class="search"><input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="z. B. Flashing Lights" value="${esc(S.query)}"></div>
      <div id="results" class="results">${x.resultsHtml()}</div>
    </section>`;
  }
  function vLoad() {
    const g = S.game;
    return `<section class="screen center-screen"><div class="bigicon pulse">🎹</div><h2>Tasten werden gebaut…</h2><p class="hint">${esc(g.t?.prop?.song.title || '')} – die App hört das Lied ab und setzt die Tasten auf die Schläge.</p></section>`;
  }
  function vPlay() {
    const g = S.game, s = g.t.prop.song;
    return `<section class="screen tplay">
      <div class="thud"><div class="trow"><div class="tsong">${cover(s)}<div><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></div></div><button class="tquit" data-act="forfeit" aria-label="Spiel verlassen">✕ Verlassen</button></div>
        <div class="tscores"><span class="me">${esc(cfg.avatar)} Du <b id="tme">0</b></span><span id="topp"></span></div>
        <div class="tprog"><i id="tprog"></i></div></div>
      <canvas id="tcv" class="tcv"></canvas>
    </section>`;
  }
  function vSoloResult() {
    const g = S.game, t = g.t, s = t.prop.song, r = t.rows[0] || { s: 0, acc: 0, max: 0, hits: 0, miss: 0 };
    const st = stars(r.acc), rec = t.rec || { prev: 0, isNew: false };
    return `<section class="screen reveal tresult tsolo">
      <div class="themehead small"><div class="th-top"><span class="rbadge">Lied ${g.round}</span><span class="jbadge">🎯 Solo · ${(DIFF[g.settings.tDiff] || DIFF.normal).label}</span></div>
        <div class="th-title"><span>${rec.isNew ? '🎉' : '🎹'}</span>${rec.isNew ? (rec.prev ? 'Neuer Rekord!' : 'Erster Rekord!') : 'Geschafft!'}</div></div>
      <div class="card"><div class="song big">${cover(s, 'lg')}<div class="meta"><b>${esc(s.title)}</b><span>${esc(s.artist)}</span></div></div>
        ${t.chart?.medley && new Set(t.chart.segs.map(sg => sg.song.preview)).size > 1 ? `<p class="hint tmed">🎶 Medley: ${t.chart.segs.map(sg => esc(sg.song.title)).join(' → ')}</p>` : ''}</div>
      <div class="card center solo-score">
        <div class="stars">${[0, 1, 2].map(i => `<i class="${i < st ? 'on' : ''}" style="--i:${i}">★</i>`).join('')}</div>
        <strong class="count">${r.s}</strong>
        <p class="hint">${rec.isNew ? (rec.prev ? `Alter Rekord: ${fmt(rec.prev)} · +${fmt(r.s - rec.prev)}` : 'Dein erster Rekord für dieses Lied') : `Rekord: ${fmt(rec.prev)} · noch ${fmt(Math.max(0, rec.prev - r.s))} bis dahin`}</p>
        <p class="tstats"><span>🎯 ${r.acc}%</span><span>🔥 ${r.max}× Combo</span><span>✅ ${r.hits}</span><span>❌ ${r.miss}</span></p>
        <p class="hint tiny">★ ab 65 % · ★★ ab 85 % · ★★★ ab 97 % Treffer</p>
      </div>
      <a class="btn amusic" href="${esc(appleLink(s))}" target="_blank" rel="noopener">🍎 Zu Apple Music ↗</a>
      <div class="row2"><button class="btn primary" data-act="tnext" data-same="1">🔁 Nochmal</button><button class="btn primary" data-act="tnext">🎵 Neues Lied</button></div>
      <button class="btn" data-act="tend">🏁 Beenden</button>
    </section>`;
  }
  function vResult() {
    const g = S.game, t = g.t, s = t.prop.song;
    if (g.solo) return vSoloResult();
    const win = t.rows.filter(r => r.win);
    const iWon = win.some(r => r.id === cfg.id);
    return `<section class="screen reveal tresult">
      <div class="themehead small"><div class="th-top"><span class="rbadge">Lied ${g.round}</span><span class="jbadge">🎹 Tasten-Duell</span></div>
        <div class="th-title"><span>${win.length === 1 ? '🏆' : '🤝'}</span>${win.length === 1 ? `${pname(g, win[0].id)} gewinnt!` : win.length ? 'Unentschieden!' : 'Keiner hat getroffen'}</div></div>
      <div class="card"><div class="song big">${cover(s, 'lg')}<div class="meta"><b>${esc(s.title)}</b><span>${esc(s.artist)}</span></div></div>
        ${t.chart?.medley && new Set(t.chart.segs.map(sg => sg.song.preview)).size > 1 ? `<p class="hint tmed">🎶 Medley: ${t.chart.segs.map(sg => esc(sg.song.title)).join(' → ')}</p>` : ''}</div>
      <div class="tvs">${t.rows.map((r, i) => { const p = g.players.find(q => q.id === r.id) || { avatar: '❓', name: '?' }; return `<div class="tv ${r.win ? 'win' : ''}" style="--i:${i}">
        <div class="tvh">${avatarEl(p)}<b>${esc(p.name)}</b>${r.win ? '<span>🏆</span>' : ''}</div>
        <strong class="count">${r.s}</strong>
        <p><span>🎯 ${r.acc}%</span><span>🔥 ${r.max}× Combo</span><span>✅ ${r.hits}</span><span>❌ ${r.miss}</span></p></div>`; }).join('')}</div>
      <div class="card"><p class="lbl">Gewonnene Lieder</p>${x.scoreTable(g)}</div>
      <a class="btn amusic" href="${esc(appleLink(s))}" target="_blank" rel="noopener">🍎 Zu Apple Music ↗</a>
      ${isHost() ? `<div class="row2"><button class="btn primary" data-act="tnext" data-same="1">🔁 Revanche</button><button class="btn primary" data-act="tnext">🎵 Neues Lied</button></div>
        <button class="btn" data-act="tend">🏁 Spiel beenden</button>` : `<p class="hint center">${iWon ? 'Stark gespielt! ' : ''}Der Host wählt: Revanche, neues Lied oder Ende.</p>`}
    </section>`;
  }
  function vFinal() {
    const g = S.game;
    const list = [...g.players].sort((a, b) => (a.left ? 1 : 0) - (b.left ? 1 : 0) || (b.wins || 0) - (a.wins || 0) || b.score - a.score);
    const pod = [list[1], list[0], list[2]];
    return `<section class="screen final tfinal2">
      <h2 class="h-center">${g.solo ? '🎯 Deine Runde' : '🏆 Endergebnis'}</h2><p class="hint center">🎹 Tasten-Duell${g.solo ? ' · Solo' : ''}</p>
      ${g.forfeit ? `<div class="card center forfeit">🏳️ <b>${esc(g.forfeit.by)}</b> hat aufgegeben${list[0] && !list[0].left ? ` – <b>${esc(list[0].name)}</b> gewinnt automatisch!` : '.'}</div>` : ''}
      ${g.solo ? '' : `<div class="podium">${pod.map((p, i) => p ? `<div class="pd p${[2, 1, 3][i]}">${avatarEl(p, 'big')}<b>${esc(p.name)}</b><span>${p.wins || 0} 🏆</span><div class="block">${[2, 1, 3][i]}</div></div>` : '<div class="pd"></div>').join('')}</div>
      <div class="card">${x.scoreTable(g)}</div>
      ${rivalCard(g)}`}
      <div class="card"><p class="lbl">Alle Lieder</p><ul class="hist">${(g.th || []).map(h => `<li><i class="hcov">${cover(h.song)}</i><div><b>${esc(h.song.title)}</b><small class="hsong">${esc(h.song.artist)}</small><small>${g.solo ? `${fmt(h.rows[0]?.s || 0)} Punkte` : h.rows.map(r => `${pname(g, r.id)} ${fmt(r.s)}${r.win ? ' 🏆' : ''}`).join(' · ')}</small></div><a class="am-mini" href="${esc(appleLink(h.song))}" target="_blank" rel="noopener" aria-label="In Apple Music öffnen">🍎</a></li>`).join('')}</ul></div>
      ${isHost() ? `<button class="btn primary big" data-act="restart">🔁 Nochmal spielen</button>` : `<p class="hint center">Der Host kann eine neue Partie starten.</p>`}
      <button class="btn" data-act="leave">Beenden</button>
    </section>`;
  }
  function view() {
    const g = S.game;
    if (g.phase !== 'tplay' && raf) { cancelAnimationFrame(raf); raf = 0; }
    if (g.phase === 'tresult' || g.phase === 'final') { if (play?.music) { play.music = false; deck.fadeOut(800); player.fadeOut(600); } }
    if (g.phase === 'tpick') return vPick();
    if (g.phase === 'tload') return vLoad();
    if (g.phase === 'tplay') return vPlay();
    if (g.phase === 'tresult') return vResult();
    return vFinal();
  }
  const key = g => g.phase + ':' + g.round + (g.phase === 'tpick' ? ':' + (g.t?.prop ? g.t.prop.song.id + g.t.prop.by : '') + ':' + (g.t?.ok.length || 0) + (g.t?.ok.includes(cfg.id) ? 'm' : '') : '');
  // gleicher Schlüssel: nichts neu bauen (Leinwand und Suchfeld bleiben)
  function patch() { const g = S.game; if (g.phase === 'tplay') { hud(g); return true; } return g.phase === 'tpick'; }
  function after() { if (S.game?.phase === 'tplay') mount(); }

  function lobbySettings(g) {
    const s = g.settings;
    const len = s.tLen || 3, mode = s.tMode || 'medley';
    return `<p class="lbl">Länge</p>
      <div class="seg" data-set="tLen">${[[1, '30 s'], [2, '1 Min.'], [3, '1,5 Min.'], [5, '2,5 Min.']].map(([v, l]) => `<button data-v="${v}" class="${len === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      ${len > 1 ? `<div class="seg" data-set="tMode">${[['medley', '🎶 Medley'], ['loop', '🔁 Gleiches Lied']].map(([v, l]) => `<button data-v="${v}" class="${mode === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      <p class="hint">${mode === 'medley' ? 'Medley: Nach eurem Lied kommen weitere Hits vom selben Artist, alle 30 Sekunden ein neues Lied.' : 'Euer Lied läuft mehrmals hintereinander, jeder Durchgang mit mehr Tasten.'} Apple gibt pro Lied nur 30 Sekunden frei, so wird das Duell trotzdem länger.</p>` : ''}
      <p class="lbl">Schwierigkeit</p>
      <div class="seg" data-set="tDiff">${Object.entries(DIFF).map(([k, d]) => `<button data-v="${k}" class="${(s.tDiff || 'normal') === k ? 'on' : ''}">${d.label}</button>`).join('')}</div>
      <p class="hint">${g.solo && g.players.length === 1 ? 'Such dir ein Lied aus Apple Music und spiel es so oft du willst. Für jedes Lied (und jede Schwierigkeit/Länge) wird dein Rekord gespeichert.' : `Ihr wählt zusammen ein Lied aus Apple Music. Einer schlägt vor, der andere spielt mit oder schlägt ein anderes vor. Dann spielt ihr gleichzeitig dieselben Tasten: wer mehr Punkte holt, gewinnt das Lied.`}</p>`;
  }
  const lobbyHint = g => `🎹 Tasten-Duell · ${(DIFF[g.settings.tDiff] || DIFF.normal).label} · ${({ 1: '30 s', 2: '1 Min.', 3: '1,5 Min.', 5: '2,5 Min.' })[g.settings.tLen || 3] || ''}${(g.settings.tLen || 3) > 1 ? ((g.settings.tMode || 'medley') === 'medley' ? ' Medley' : ' (Wiederholung)') : ''} · Lied selbst wählen`;

  return { start, message, tick, view, key, patch, after, propose: myPropose, accept: myAccept, next, end, resume, lobbySettings, lobbyHint, reset: () => { play = null; }, debug: () => play && Object.assign(play, { now: songTime(), geo }) };
}
