// Tasten-Duell: Ein Lied aus Apple Music, Tasten fallen in 4 Spuren im Takt der Musik.
// Wer mehr Punkte schafft, gewinnt das Lied. Die Tasten berechnet der Host aus der Hörprobe
// (Lautstärke-Anstiege = Schläge), damit alle genau dieselben Tasten spielen.

const COUNTDOWN_MS = 4000;
const DIFF = {
  easy: { gap: 0.42, travel: 1.9, k: 1.6, label: '🙂 Leicht' },
  normal: { gap: 0.28, travel: 1.5, k: 1.2, label: '😎 Normal' },
  hard: { gap: 0.19, travel: 1.15, k: 0.9, label: '🔥 Schwer' },
};
const WIN = { perfect: 0.07, great: 0.13, good: 0.19 }; // Trefferfenster in Sekunden
const PTS = { perfect: 100, great: 70, good: 40 };

// kleiner, wiederholbarer Zufall (gleicher Song → gleiche Spuren)
function rng(seed) {
  let a = 0;
  for (const c of String(seed)) a = (a * 31 + c.charCodeAt(0)) | 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Schläge finden: Anstiege der Lautstärke (in dB) über einer gleitenden Schwelle
export function beatTimes(audio, diff = 'normal') {
  const d = DIFF[diff] || DIFF.normal;
  const sr = audio.sampleRate, hop = 512, data = audio.getChannelData(0);
  const n = Math.floor(data.length / hop);
  const e = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = i * hop, k = j + hop; j < k; j++) s += data[j] * data[j]; e[i] = Math.log10(1e-7 + s / hop) * 10; }
  const flux = new Float32Array(n);
  for (let i = 1; i < n; i++) flux[i] = Math.max(0, e[i] - e[i - 1]);
  const W = 22, out = [];
  let last = -9;
  for (let i = 2; i < n - 2; i++) {
    let m = 0, v = 0, c = 0;
    for (let j = Math.max(0, i - W); j <= Math.min(n - 1, i + W); j++) { m += flux[j]; c++; }
    m /= c;
    for (let j = Math.max(0, i - W); j <= Math.min(n - 1, i + W); j++) v += (flux[j] - m) ** 2;
    const thr = m + d.k * Math.sqrt(v / c) + 0.3;
    const t = i * hop / sr;
    if (flux[i] > thr && flux[i] >= flux[i - 1] && flux[i] >= flux[i + 1] && t - last >= d.gap) { out.push(t); last = t; }
  }
  return out;
}

// Aus Schlägen eine Tastenfolge machen: [Zeit in ms, Spur 0–3]
export function makeChart(times, diff, seed, dur = 30, from = 1.6) {
  const d = DIFF[diff] || DIFF.normal;
  let ts = times.filter(t => t >= from && t <= dur - 0.8);
  // Ohne brauchbare Schläge (Hörprobe nicht ladbar): gleichmäßiger Takt
  if (ts.length < dur / 3) { ts = []; const step = Math.max(d.gap, 0.5); for (let t = from; t <= dur - 0.8; t += step) ts.push(+t.toFixed(3)); }
  // Lange Pausen auffüllen, damit es nie langweilig wird
  const filled = [];
  for (let i = 0; i < ts.length; i++) {
    filled.push(ts[i]);
    const gap = (ts[i + 1] ?? ts[i]) - ts[i];
    if (gap > 1.3) { const k = Math.floor(gap / 0.6); for (let j = 1; j < k; j++) filled.push(ts[i] + gap * j / k); }
  }
  const r = rng(seed);
  let lane = Math.floor(r() * 4);
  return filled.map(t => { lane = (lane + 1 + Math.floor(r() * 3)) % 4; return [Math.round(t * 1000), lane]; });
}

export function initTiles(x) {
  const { S, cfg, sync, toast, buzz, beep, esc, avatarEl, isHost, cover, decodeMono, preload, playSong, player, deck, rivalCard, appleLink, cleanSong, confetti } = x;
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
  async function load() {
    const g = S.game;
    g.phase = 'tload';
    sync();
    const song = g.t.prop.song;
    const diff = g.settings.tDiff || 'normal';
    const audio = await Promise.race([decodeMono(song.preview), new Promise(r => setTimeout(() => r(null), 8000))]);
    if (S.game !== g || g.phase !== 'tload') return;
    const pass = Math.min(31, audio?.duration || 30);
    // Mehrere Durchgänge hintereinander (Apple gibt nur 30 s frei): jeder Durchgang wird dichter
    const L = Math.max(1, Math.min(3, g.settings.tLen || 3));
    const order = ['easy', 'normal', 'hard'];
    const notes = [];
    for (let k = 0; k < L; k++) {
      const dk = order[Math.min(2, order.indexOf(diff) + k)];
      // ab dem 2. Durchgang geht es ohne Pause weiter
      const part = makeChart(audio ? beatTimes(audio, dk) : [], dk, song.id + dk + k, pass, k ? 0.4 : 1.6);
      part.forEach(([ms, lane]) => notes.push([ms + Math.round(k * pass * 1000), lane]));
    }
    const dur = pass * L;
    const now = Date.now();
    g.t.chart = { notes, dur, pass, passes: L, diff, real: !!audio };
    g.t.startsAt = now + COUNTDOWN_MS;
    g.t.endsAt = now + COUNTDOWN_MS + dur * 1000;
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
    rows.forEach(r => { r.win = !!top && r.s === top.s && r.acc === top.acc && top.s > 0; });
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
    const m = { t: 'tscore', s: st.s, c: st.combo, fin, acc: st.acc(), max: st.max, hits: st.hits, miss: st.miss };
    if (isHost()) score(mePl(), m); else S.net?.send(m);
  }

  /* ---------- Spiel (Zeichnen, Tippen) ---------- */
  let play = null; // lokaler Zustand des laufenden Liedes
  function songTime() {
    const g = S.game;
    const wall = (Date.now() - (g.t.startsAt + off())) / 1000;
    const P = g.t.chart.pass || g.t.chart.dur;
    const raw = deck.url === g.t.prop.song.preview ? deck.pos() : -1;
    const pos = raw >= 0 ? raw + Math.max(0, Math.floor(wall / P)) * P : -1;
    // Audio-Position ist genauer; nur nehmen, wenn sie plausibel zur Uhr passt
    return pos >= 0 && Math.abs(pos - wall) < 0.6 ? pos : wall;
  }
  function begin(g) {
    const notes = g.t.chart.notes.map(([ms, lane]) => ({ t: ms / 1000, lane, hit: null }));
    play = {
      key: g.code + g.round, notes, s: 0, combo: 0, max: 0, hits: 0, miss: 0, wrong: 0, pts: 0, fx: [], lane: [0, 0, 0, 0], sent: 0, fin: false, music: false,
      acc() { return notes.length ? Math.round(this.pts / (notes.length * PTS.perfect) * 1000) / 10 : 0; },
    };
    preload(g.t.prop.song.preview);
    player.stop();
  }
  function judge(text, cls) { play.fx.push({ text, cls, at: performance.now() }); if (play.fx.length > 4) play.fx.shift(); }
  function tap(lane) {
    const g = S.game;
    if (!play || g.phase !== 'tplay') return;
    const t = songTime();
    if (t < -0.2) return;
    play.lane[lane] = performance.now();
    let best = null;
    for (const n of play.notes) {
      if (n.hit || n.lane !== lane) continue;
      const dt = n.t - t;
      if (dt > 0.35) break;
      if (Math.abs(dt) <= WIN.good && (!best || Math.abs(dt) < Math.abs(best.t - t))) best = n;
    }
    if (!best) {
      play.wrong++; play.combo = 0; play.s = Math.max(0, play.s - 20);
      judge('DANEBEN', 'bad');
      if (!cfg.mute) beep([[180, 0, .08]], .1);
      return;
    }
    const dt = Math.abs(best.t - t);
    const kind = dt <= WIN.perfect ? 'perfect' : dt <= WIN.great ? 'great' : 'good';
    best.hit = kind;
    play.combo++; play.max = Math.max(play.max, play.combo); play.hits++;
    play.pts += PTS[kind];
    play.s += PTS[kind] + 2 * Math.min(play.combo, 50);
    judge(kind === 'perfect' ? 'PERFEKT' : kind === 'great' ? 'SUPER' : 'GUT', kind);
    if (play.combo && play.combo % 25 === 0) { judge(`${play.combo} COMBO! 🔥`, 'combo'); buzz([20, 30, 20]); }
  }

  let raf = 0, cv = null, ctx2 = null;
  function loop() {
    raf = 0;
    const g = S.game;
    if (!play || !g || g.phase !== 'tplay' || !cv?.isConnected) return;
    const t = songTime();
    // Musik genau zum Start (bei Verspätung an der richtigen Stelle einsteigen)
    const P = g.t.chart.pass || g.t.chart.dur;
    const k = Math.floor(Math.max(0, t) / P);
    if (t >= -0.05 && k < (g.t.chart.passes || 1) && play.pass !== k) {
      const first = play.pass === undefined;
      play.pass = k; play.music = true;
      playSong(g.t.prop.song, first ? 0 : 120, Math.max(0, t - k * P));
      if (k > 0) { judge(`⚡ DURCHGANG ${k + 1}/${g.t.chart.passes}`, 'combo'); if (!cfg.mute) beep([[523, 0, .08], [784, .1, .12]], .1); }
    }
    // verpasste Tasten
    for (const n of play.notes) {
      if (n.t > t - WIN.good) break;
      if (!n.hit) { n.hit = 'miss'; play.miss++; play.combo = 0; judge('VERPASST', 'bad'); }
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
    const lw = W / 4, hitY = H * 0.84, travel = (DIFF[g.t.chart.diff] || DIFF.normal).travel, th = Math.min(H * 0.15, lw * 1.35);
    const nowP = performance.now();
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.065)';
      c.fillRect(i * lw, 0, lw, H);
      const fl = Math.max(0, 1 - (nowP - play.lane[i]) / 220);
      if (fl > 0) { const gr = c.createLinearGradient(0, hitY - H * 0.5, 0, hitY); gr.addColorStop(0, 'rgba(34,211,238,0)'); gr.addColorStop(1, `rgba(34,211,238,${0.35 * fl})`); c.fillStyle = gr; c.fillRect(i * lw, hitY - H * 0.5, lw, H * 0.5); }
    }
    // Trefferlinie
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.fillRect(0, hitY - 1, W, 2);
    c.shadowColor = '#ff2d78'; c.shadowBlur = 16; c.fillRect(0, hitY - 1, W, 2); c.shadowBlur = 0;
    // Tasten
    for (const n of play.notes) {
      const dt = n.t - t;
      if (dt > travel * 1.15) break;
      if (dt < -0.6) continue;
      const y = hitY - (dt / travel) * hitY;
      const x0 = n.lane * lw + 4, w = lw - 8;
      if (n.hit && n.hit !== 'miss') {
        const k = Math.min(1, (t - n.t + 0.05) / 0.3);
        if (k >= 1) continue;
        c.globalAlpha = 1 - k;
        c.fillStyle = n.hit === 'perfect' ? '#ffc53d' : '#22d3ee';
        rr(c, x0 - k * 6, hitY - th / 2 - k * 6, w + k * 12, th * 0.5 + k * 12, 12); c.fill();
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
      c.fillText('Tippe die Tasten, wenn sie die Linie erreichen', W / 2, H * 0.58);
    }
    // Bewertung + Combo
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const f = play.fx[play.fx.length - 1];
    if (f) {
      const k = (nowP - f.at) / 600;
      if (k < 1) {
        c.globalAlpha = 1 - k * k;
        c.fillStyle = { perfect: '#ffc53d', great: '#22d3ee', good: '#a7f3d0', bad: '#f87171', combo: '#fff' }[f.cls] || '#fff';
        c.font = `900 ${Math.round(Math.min(44, W * 0.11) * (1.15 - k * 0.15))}px ui-rounded, -apple-system, sans-serif`;
        c.fillText(f.text, W / 2, H * 0.3);
        c.globalAlpha = 1;
      }
    }
    if (play.combo >= 5) { c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '900 20px ui-rounded, -apple-system, sans-serif'; c.fillText(`${play.combo}× Combo`, W / 2, H * 0.36 + 18); }
    const bar = document.getElementById('tprog');
    if (bar) bar.style.width = Math.max(0, Math.min(100, t / g.t.chart.dur * 100)) + '%';
    const me = document.getElementById('tme');
    if (me) me.textContent = fmt(play.s);
  }
  function rr(c, x0, y0, w, h, r) { c.beginPath(); c.moveTo(x0 + r, y0); c.arcTo(x0 + w, y0, x0 + w, y0 + h, r); c.arcTo(x0 + w, y0 + h, x0, y0 + h, r); c.arcTo(x0, y0 + h, x0, y0, r); c.arcTo(x0, y0, x0 + w, y0, r); c.closePath(); }
  function hud(g) {
    const el = document.getElementById('topp');
    if (!el || !g.t) return;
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
      const r = cv.getBoundingClientRect();
      tap(Math.max(0, Math.min(3, Math.floor((e.clientX - r.left) / r.width * 4))));
    });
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
    if (g?.kind === 'tiles' && g.phase === 'tplay' && play && !cfg.mute) { const t = songTime(), P = g.t.chart.pass || g.t.chart.dur; if (t > 0 && t < g.t.chart.dur) playSong(g.t.prop.song, 200, t % P); }
  }

  /* ---------- Ansichten ---------- */
  function vPick() {
    const g = S.game, t = g.t;
    const prop = t.prop;
    const mineOk = t.ok.includes(cfg.id);
    const waiting = active(g).filter(p => !t.ok.includes(p.id));
    return `<section class="screen pick tpick">
      <div class="themehead small"><div class="th-top"><span class="rbadge">Lied ${g.round}</span><span class="jbadge">${(DIFF[g.settings.tDiff] || DIFF.normal).label}</span></div>
        <div class="th-title"><span>🎹</span>Welches Lied spielt ihr?</div></div>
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
      <div class="thud"><div class="tsong">${cover(s)}<div><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></div></div>
        <div class="tscores"><span class="me">${esc(cfg.avatar)} Du <b id="tme">0</b></span><span id="topp"></span></div>
        <div class="tprog"><i id="tprog"></i></div></div>
      <canvas id="tcv" class="tcv"></canvas>
    </section>`;
  }
  function vResult() {
    const g = S.game, t = g.t, s = t.prop.song;
    const win = t.rows.filter(r => r.win);
    const iWon = win.some(r => r.id === cfg.id);
    return `<section class="screen reveal tresult">
      <div class="themehead small"><div class="th-top"><span class="rbadge">Lied ${g.round}</span><span class="jbadge">🎹 Tasten-Duell</span></div>
        <div class="th-title"><span>${win.length === 1 ? '🏆' : '🤝'}</span>${win.length === 1 ? `${pname(g, win[0].id)} gewinnt!` : win.length ? 'Unentschieden!' : 'Keiner hat getroffen'}</div></div>
      <div class="card"><div class="song big">${cover(s, 'lg')}<div class="meta"><b>${esc(s.title)}</b><span>${esc(s.artist)}</span></div></div></div>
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
      <h2 class="h-center">🏆 Endergebnis</h2><p class="hint center">🎹 Tasten-Duell</p>
      ${g.forfeit ? `<div class="card center forfeit">🏳️ <b>${esc(g.forfeit.by)}</b> hat aufgegeben${list[0] && !list[0].left ? ` – <b>${esc(list[0].name)}</b> gewinnt automatisch!` : '.'}</div>` : ''}
      <div class="podium">${pod.map((p, i) => p ? `<div class="pd p${[2, 1, 3][i]}">${avatarEl(p, 'big')}<b>${esc(p.name)}</b><span>${p.wins || 0} 🏆</span><div class="block">${[2, 1, 3][i]}</div></div>` : '<div class="pd"></div>').join('')}</div>
      <div class="card">${x.scoreTable(g)}</div>
      ${rivalCard(g)}
      <div class="card"><p class="lbl">Alle Lieder</p><ul class="hist">${(g.th || []).map(h => `<li><i class="hcov">${cover(h.song)}</i><div><b>${esc(h.song.title)}</b><small class="hsong">${esc(h.song.artist)}</small><small>${h.rows.map(r => `${pname(g, r.id)} ${fmt(r.s)}${r.win ? ' 🏆' : ''}`).join(' · ')}</small></div><a class="am-mini" href="${esc(appleLink(h.song))}" target="_blank" rel="noopener" aria-label="In Apple Music öffnen">🍎</a></li>`).join('')}</ul></div>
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
    const len = s.tLen || 3;
    return `<p class="lbl">Länge</p>
      <div class="seg" data-set="tLen">${[[1, '30 s'], [2, '1 Min.'], [3, '1,5 Min.']].map(([v, l]) => `<button data-v="${v}" class="${len === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      <p class="hint">Apple gibt pro Lied nur 30 Sekunden frei. Für längere Duelle läuft das Stück mehrmals hintereinander, jeder Durchgang mit mehr Tasten.</p>
      <p class="lbl">Schwierigkeit</p>
      <div class="seg" data-set="tDiff">${Object.entries(DIFF).map(([k, d]) => `<button data-v="${k}" class="${(s.tDiff || 'normal') === k ? 'on' : ''}">${d.label}</button>`).join('')}</div>
      <p class="hint">Ihr wählt zusammen ein Lied aus Apple Music. Einer schlägt vor, der andere spielt mit oder schlägt ein anderes vor. Dann spielt ihr gleichzeitig dieselben Tasten: wer mehr Punkte holt, gewinnt das Lied.</p>`;
  }
  const lobbyHint = g => `🎹 Tasten-Duell · ${(DIFF[g.settings.tDiff] || DIFF.normal).label} · ${['', '30 s', '1 Min.', '1,5 Min.'][g.settings.tLen || 3]} · Lied selbst wählen`;

  return { start, message, tick, view, key, patch, after, propose: myPropose, accept: myAccept, next, end, resume, lobbySettings, lobbyHint, reset: () => { play = null; } };
}
