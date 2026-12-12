// Bieterduell: Alle starten mit dem gleichen Geld. Gegenstände kommen nacheinander,
// wer am meisten bietet, bekommt sie. Am Ende bewertet die Jury, wer das beste Loadout hat,
// und wer Geld übrig hat, bekommt einen Spar-Bonus.
import { AUCTION_THEMES, auctionTheme } from './auction-themes.js';
import { judgeLoadouts, saveBonus } from './judge.js';

export { AUCTION_THEMES };
const SOLD_MS = 2800;    // so lange bleibt „Verkauft!“ stehen

export function initAuction(x) {
  const { S, cfg, sync, toast, buzz, beep, esc, avatarEl, isHost } = x;

  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const active = g => g.players.filter(p => !p.left);
  const free = (g, p) => (p.inv?.length || 0) < g.settings.slots;
  const minBid = a => a.high ? a.high.amount + 1 : 0;
  // darf dieser Spieler bei diesem Gegenstand noch bieten?
  const canBid = (g, p) => !p.left && free(g, p) && !g.a.passed.includes(p.id) && g.a.high?.id !== p.id && p.money >= minBid(g.a);
  const stillIn = g => active(g).filter(p => canBid(g, p));

  /* ---------- Host ---------- */
  function start() {
    const g = S.game;
    const set = g.settings;
    const th = set.aTheme && set.aTheme !== 'random' ? auctionTheme(set.aTheme) : null;
    const theme = th || AUCTION_THEMES[Math.floor(Math.random() * AUCTION_THEMES.length)];
    g.players.forEach(p => { p.money = set.budget; p.inv = []; p.score = 0; p.wins = 0; p.last = 0; p.picked = false; });
    g.round = 1;
    g.a = {
      theme: { id: theme.id, e: theme.e, t: theme.t, d: theme.d },
      deck: shuffle(theme.items.map(([e, n, v]) => ({ e, n, v }))),
      idx: -1, item: null, high: null, passed: [], endsAt: 0, sold: null, verdict: null, bids: [],
    };
    nextItem();
  }

  function nextItem() {
    const g = S.game, a = g.a;
    const need = active(g).filter(p => free(g, p));
    a.idx += 1;
    if (!need.length || a.idx >= a.deck.length) return finish();
    Object.assign(a, { item: a.deck[a.idx], high: null, passed: [], sold: null, bids: [], endsAt: Date.now() + g.settings.bidTime * 1000 });
    g.phase = 'bid';
    sync();
  }

  function bid(p, amount) {
    const g = S.game, a = g.a;
    if (g.phase !== 'bid' || !p) return;
    amount = Math.floor(+amount);
    if (!canBid(g, p) || !(amount >= minBid(a)) || amount > p.money) return;
    a.high = { id: p.id, amount };
    a.bids = [...a.bids, { id: p.id, amount }].slice(-6);
    a.endsAt = Date.now() + g.settings.bidTime * 1000; // jedes Gebot startet die volle Bietzeit neu
    sync();
    if (!stillIn(g).length) resolve(); // keiner kann mehr überbieten
  }

  function pass(p) {
    const g = S.game, a = g.a;
    if (g.phase !== 'bid' || !p || a.passed.includes(p.id) || a.high?.id === p.id) return;
    a.passed = [...a.passed, p.id];
    sync();
    if (!stillIn(g).length) resolve();
  }

  function resolve() {
    const g = S.game, a = g.a;
    if (g.phase !== 'bid') return;
    const w = a.high && g.players.find(p => p.id === a.high.id && !p.left);
    if (w && free(g, w) && w.money >= a.high.amount) {
      w.money -= a.high.amount;
      w.inv = [...w.inv, { ...a.item, price: a.high.amount }];
      a.sold = { to: w.id, amount: a.high.amount, at: Date.now() };
    } else a.sold = { to: null, amount: 0, at: Date.now() };
    g.phase = 'sold';
    sync();
  }

  async function finish() {
    const g = S.game, a = g.a;
    g.phase = 'ajudge';
    a.item = null;
    sync();
    const players = g.players.filter(p => !p.left || p.inv?.length).map(p => ({ playerId: p.id, name: p.name, money: p.money, items: p.inv || [] }));
    const res = await judgeLoadouts({ apiKey: cfg.apiKey, theme: a.theme.t, budget: g.settings.budget, slots: g.settings.slots, players });
    if (S.game !== g || g.phase !== 'ajudge') return;
    for (const r of res.results) {
      const p = g.players.find(x => x.id === r.playerId);
      r.saved = p?.money || 0;
      r.bonus = saveBonus(r.saved, g.settings.budget);
      r.total = r.loadout + r.bonus;
      if (p) { p.score = r.total; p.last = r.total; }
    }
    res.results.sort((x, y) => y.total - x.total);
    a.verdict = res;
    g.jury = res.jury;
    g.phase = 'final';
    sync();
  }

  // Vom Gast: { t: 'bid', amount } / { t: 'pass' }
  function message(p, msg) {
    if (S.game?.kind !== 'auction') return;
    if (msg.t === 'bid') bid(p, msg.amount);
    if (msg.t === 'pass') pass(p);
  }

  let lastHigh = '', lastSec = '', lastLeader = null;
  // Wird alle 250 ms aufgerufen (auch beim Gast, für Countdown-Anzeige)
  function tick() {
    const g = S.game;
    if (!g || g.kind !== 'auction' || !g.a) return;
    const off = S.role === 'guest' ? S.clock : 0;
    if (g.phase === 'bid') {
      const left = Math.max(0, g.a.endsAt + off - Date.now());
      // Jemand anders hat überboten → kurzes Vibrieren
      const hk = g.a.idx + ':' + (g.a.high ? g.a.high.id + g.a.high.amount : '');
      if (hk !== lastHigh) {
        if (g.a.high && g.a.high.id !== cfg.id && lastHigh.startsWith(g.a.idx + ':')) {
          // Ich war vorne und wurde überboten → deutlicher Hinweis, sonst nur ein kurzes Klicken
          if (lastLeader === cfg.id) { toast('⚠️ Du wurdest überboten!'); if (!cfg.mute) beep([[660, 0, .12], [440, .13, .22]]); buzz([40, 50, 40]); }
          else if (!cfg.mute) beep([[520, 0, .07]], .12);
          const it = document.querySelector('.aitem'); if (it) { it.classList.remove('flash'); void it.offsetWidth; it.classList.add('flash'); }
        }
        lastHigh = hk; lastLeader = g.a.high?.id || null;
      }
      const card = document.querySelector('.aitem');
      if (card) card.classList.toggle('last3', left > 0 && left <= 3000);
      // Letzte 3 Sekunden: jede Sekunde 3× kurz vibrieren
      const sec = Math.ceil(left / 1000);
      if (sec >= 1 && sec <= 3 && lastSec !== g.a.idx + ':' + sec) { lastSec = g.a.idx + ':' + sec; buzz([35, 60, 35, 60, 35]); if (!cfg.mute) beep(sec === 1 ? [[1046, 0, .09], [1046, .15, .09], [1046, .3, .09]] : [[880, 0, .08]]); }
      const el = document.getElementById('atime');
      if (el) {
        el.textContent = Math.ceil(left / 1000) + ' s';
        el.classList.toggle('hurry', left < 3500);
        const bar = document.getElementById('abar');
        if (bar) bar.style.width = Math.min(100, left / (g.settings.bidTime * 1000) * 100) + '%';
      }
      if (S.role === 'host' && left <= 0) resolve();
    }
    if (g.phase === 'sold' && S.role === 'host' && Date.now() > g.a.sold.at + SOLD_MS) nextItem();
  }

  // Eigene Aktion (Host direkt, Gast über das Netz)
  function act(kind, amount) {
    const g = S.game;
    if (!g || g.phase !== 'bid') return;
    if (!cfg.mute) beep(kind === 'bid' ? [[700, 0, .06], [990, .06, .1]] : [[300, 0, .1]], .14);
    if (S.role === 'host') { const p = g.players.find(q => q.id === cfg.id); return kind === 'bid' ? bid(p, amount) : pass(p); }
    S.net?.send(kind === 'bid' ? { t: 'bid', amount } : { t: 'pass' });
  }

  /* ---------- Ansichten ---------- */
  const name = (g, id) => esc(g.players.find(p => p.id === id)?.name || '?');
  const euro = n => `${n} €`;

  function inventories(g, fresh) {
    const slots = g.settings.slots;
    const list = g.players.filter(p => !p.left || p.inv?.length);
    return `<div class="ainv n${Math.min(list.length, 4)}">${list.map(p => {
      const lead = g.phase === 'bid' && g.a.high?.id === p.id;
      return `<div class="aplayer ${p.id === cfg.id ? 'me' : ''} ${lead ? 'lead' : ''} ${p.left ? 'off' : ''}">
        <div class="aph">${avatarEl(p)}<b>${esc(p.name)}</b></div>
        <div class="amoney">💶 ${euro(p.money ?? g.settings.budget)}</div>
        <div class="aslots">${Array.from({ length: slots }, (_, i) => {
          const it = p.inv?.[i];
          const isNew = it && fresh && fresh.to === p.id && i === p.inv.length - 1;
          return it ? `<span class="aslot full ${isNew ? 'new' : ''}" title="${esc(it.n)} · ${it.price} €">${esc(it.e)}<small>${it.price}€</small></span>` : '<span class="aslot"></span>';
        }).join('')}</div>
      </div>`;
    }).join('')}</div>`;
  }

  function head(g) {
    const a = g.a;
    return `<div class="ahead"><span class="abadge">🔨 Bieterduell</span><div class="atitle"><span>${esc(a.theme.e)}</span>${esc(a.theme.t)}</div><p class="tdesc">${esc(a.theme.d)}</p></div>`;
  }

  function vBid() {
    const g = S.game, a = g.a, it = a.item;
    const me = g.players.find(p => p.id === cfg.id);
    const min = minBid(a);
    const can = me && canBid(g, me);
    let status = '';
    if (!me || me.left) status = 'Du schaust zu.';
    else if (!free(g, me)) status = '✅ Dein Inventar ist voll. Lehn dich zurück!';
    else if (a.high?.id === me.id) status = '👑 Du bietest am meisten!';
    else if (a.passed.includes(me.id)) status = '🙅 Du hast gepasst.';
    else if (me.money < min) status = `💸 Zu wenig Geld (${euro(me.money)}) für dieses Gebot.`;
    const steps = [...new Set([min, min + 1, min + 4].filter(v => v <= (me?.money ?? 0)))];
    return `
    <section class="screen auction">
      ${head(g)}
      ${inventories(g)}
      <div class="aitem" data-k="${a.idx}">
        <div class="anum">Gegenstand ${a.idx + 1}</div>
        <div class="aemoji">${esc(it.e)}</div>
        <div class="aname">${esc(it.n)}</div>
        <div class="aprice ${a.high ? 'has' : ''}" data-b="${a.high?.amount ?? -1}">${a.high ? `${euro(a.high.amount)}<small>👑 ${name(g, a.high.id)}</small>` : `Noch kein Gebot<small>Start bei ${euro(0)}</small>`}</div>
        <div class="atimer"><i id="abar"></i></div><div class="atime" id="atime"></div>
      </div>
      ${can ? `
      <div class="abids">
        ${steps.map((v, i) => `<button class="btn ${i === 0 ? 'primary' : ''}" data-act="abid" data-v="${v}">${i === 0 ? (a.high ? 'Überbieten: ' : 'Bieten: ') : '+'}${euro(v)}</button>`).join('')}
        ${me.money > (steps[steps.length - 1] ?? -1) ? `<button class="btn allin" data-act="abid" data-v="${me.money}">🔥 All-in ${euro(me.money)}</button>` : ''}
      </div>
      <button class="btn ghost" data-act="apass">🙅 Passen</button>` : `<p class="astatus">${status}</p>`}
      ${a.bids.length ? `<ul class="alog">${a.bids.slice().reverse().slice(0, 4).map(b => `<li><b>${name(g, b.id)}</b> bietet ${euro(b.amount)}</li>`).join('')}</ul>` : ''}
    </section>`;
  }

  function vSold() {
    const g = S.game, a = g.a, it = a.item, s = a.sold;
    return `
    <section class="screen auction">
      ${head(g)}
      ${inventories(g, s)}
      <div class="aitem sold">
        <div class="aemoji">${esc(it.e)}</div>
        <div class="aname">${esc(it.n)}</div>
        ${s.to ? `<div class="stamp">🔨 VERKAUFT!</div><p class="asoldto"><b>${name(g, s.to)}</b> kauft es für <b>${euro(s.amount)}</b>${s.amount === 0 ? ' – geschenkt! 🎁' : ''}</p>`
          : `<div class="stamp gray">🤷 KEINER WILL'S</div><p class="asoldto">Ab in den Müll damit.</p>`}
      </div>
    </section>`;
  }

  function vJudge() {
    const g = S.game;
    return `
    <section class="screen auction">
      ${head(g)}
      ${inventories(g)}
      <div class="card center judging"><div class="dots"><i></i><i></i><i></i></div>
        <p>${g.jury === 'ki' ? '🤖 Die KI-Jury' : '🎛️ Die Jury'} prüft eure Loadouts…</p></div>
    </section>`;
  }

  function vFinal(rivalCard) {
    const g = S.game, a = g.a, v = a?.verdict;
    const top = v?.results[0];
    const bestLoad = v ? [...v.results].sort((x, y) => y.loadout - x.loadout)[0] : null;
    const saver = v ? [...v.results].sort((x, y) => y.saved - x.saved)[0] : null;
    return `
    <section class="screen final afinal">
      <h2 class="h-center">🏆 Endergebnis</h2>
      ${a ? `<p class="hint center">${esc(a.theme.e)} ${esc(a.theme.t)}</p>` : ''}
      ${g.forfeit ? `<div class="card center forfeit">🏳️ <b>${esc(g.forfeit.by)}</b> hat aufgegeben${g.players.filter(p => !p.left).length === 1 ? ` – <b>${esc(g.players.find(p => !p.left).name)}</b> gewinnt automatisch!` : '.'}</div>` : ''}
      ${v ? `
      <div class="awards">
        <div class="award gold"><span>🏆</span><small>Gesamtsieg</small><b>${name(g, top.playerId)}</b></div>
        <div class="award"><span>🛋️</span><small>Bestes Loadout</small><b>${name(g, bestLoad.playerId)}</b></div>
        <div class="award"><span>💰</span><small>Sparfuchs</small><b>${saver.saved > 0 ? name(g, saver.playerId) : '–'}</b></div>
      </div>
      ${v.fazit ? `<p class="afazit">„${esc(v.fazit)}“</p>` : ''}
      <div class="aresults">${v.results.map((r, i) => {
        const p = g.players.find(q => q.id === r.playerId) || { name: '?', avatar: '❓', inv: [] };
        return `<div class="ares ${i === 0 ? 'win' : ''}" style="--i:${i}">
          <div class="arh"><span class="place">${i + 1}.</span>${avatarEl(p)}<b>${esc(p.name)}</b><strong class="count">${r.total}</strong></div>
          <ul class="aitems">${(p.inv || []).map(it => `<li><span>${esc(it.e)}</span>${esc(it.n)}<small>${it.price} €</small></li>`).join('') || '<li class="empty">Nichts gekauft</li>'}</ul>
          <div class="asum"><span>Loadout <b>${r.loadout}</b></span><span>+ Spar-Bonus <b>${r.bonus}</b> <small>(${r.saved} € übrig)</small></span><span>= <b>${r.total}</b></span></div>
          ${r.parts ? `<div class="aparts">${r.parts.map(([l, s, m]) => `<span>${esc(l)} ${s}/${m}</span>`).join('')}</div>` : ''}
          <p class="comment">${esc(r.comment)}</p>
          ${r.why ? `<p class="awhy">${esc(r.why)}</p>` : ''}
        </div>`;
      }).join('')}</div>
      <p class="hint center">Jury: ${v.jury === 'ki' ? '🤖 KI (Claude)' : '🎛️ App-Jury · für die KI-Jury einen Key in den Einstellungen eintragen'} · Spar-Bonus: bis zu 20 Punkte für übriges Geld</p>` : ''}
      ${rivalCard(g)}
      ${isHost() ? `<button class="btn primary big" data-act="restart">🔁 Nochmal spielen</button>` : `<p class="hint center">Der Host kann eine neue Runde starten.</p>`}
      <button class="btn" data-act="leave">Beenden</button>
    </section>`;
  }

  function view(rivalCard) {
    const g = S.game;
    if (g.phase === 'bid') return vBid();
    if (g.phase === 'sold') return vSold();
    if (g.phase === 'ajudge') return vJudge();
    return vFinal(rivalCard);
  }

  // Schlüssel fürs Neuzeichnen: neue Einblend-Animation nur bei neuem Gegenstand / neuer Phase
  const key = g => g.phase + ':' + (g.a?.idx ?? '');

  function lobbySettings(g) {
    const s = g.settings;
    return `
      <p class="lbl">Thema</p>
      <select id="atheme">${[['random', '🎲 Zufälliges Thema'], ...AUCTION_THEMES.map(t => [t.id, `${t.e} ${t.t}`])].map(([v, l]) => `<option value="${v}" ${s.aTheme === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
      <p class="lbl">Startgeld</p>
      <div class="seg" data-set="budget">${[10, 20, 50, 100].map(n => `<button data-v="${n}" class="${s.budget === n ? 'on' : ''}">${n} €</button>`).join('')}</div>
      <p class="lbl">Gegenstände pro Person</p>
      <div class="seg" data-set="slots">${[3, 4, 5].map(n => `<button data-v="${n}" class="${s.slots === n ? 'on' : ''}">${n}</button>`).join('')}</div>
      <p class="lbl">Bietzeit pro Gegenstand</p>
      <div class="seg" data-set="bidTime">${[10, 15, 30, 45].map(n => `<button data-v="${n}" class="${s.bidTime === n ? 'on' : ''}">${n}s</button>`).join('')}</div>
      <p class="hint">Jury: ${g.jury === 'ki' ? '🤖 KI-Jury (Claude)' : '🎛️ App-Jury · KI-Jury in den Einstellungen aktivieren'}</p>`;
  }
  function lobbyHint(g) {
    const s = g.settings;
    const th = s.aTheme && s.aTheme !== 'random' ? auctionTheme(s.aTheme) : null;
    return `🔨 Bieterduell · ${th ? esc(th.e + ' ' + th.t) : '🎲 Zufallsthema'} · ${s.budget} € Startgeld · ${s.slots} Teile pro Person · ${g.jury === 'ki' ? '🤖 KI-Jury' : '🎛️ App-Jury'}`;
  }

  return { start, message, tick, act, view, key, lobbySettings, lobbyHint };
}
