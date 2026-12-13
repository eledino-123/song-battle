// Online-Verbindung über öffentliche MQTT-Relay-Server (WebSocket über TLS).
// Kein direkter Handy-zu-Handy-Kanal: Das klappt auch im Mobilfunknetz und übersteht
// kurze Unterbrechungen (App-Wechsel, Tab-Wechsel, Bildschirm aus). Alle verbinden automatisch neu.
//
// Pro Raum gibt es zwei Kanäle:
//   <BASE>/<CODE>/state  – Spielstand vom Host, "retained": wer (neu) verbindet, bekommt sofort den letzten Stand
//   <BASE>/<CODE>/up     – Nachrichten der Mitspieler an den Host (hello, pick, unpick, bye)
const BASE = 'songbattle-eledino/v1';
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// Mehrere freie Server: Der Host nimmt den ersten, der antwortet. Mitspieler suchen den Raum auf allen.
const DEFAULT_BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://test.mosquitto.org:8081/mqtt',
];
export function brokers() {
  // Für Tests/Eigenbetrieb: ?broker=ws://localhost:9001 (mehrere mit Komma getrennt)
  const b = new URLSearchParams(location.search).get('broker');
  return b ? b.split(',') : DEFAULT_BROKERS;
}

export function makeCode() {
  let c = '';
  for (let i = 0; i < 5; i++) c += ALPHA[Math.floor(Math.random() * ALPHA.length)];
  return c;
}
export const cleanCode = s => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
const topic = (code, t) => `${BASE}/${code}/${t}`;

function connect(url, opts = {}) {
  return window.mqtt.connect(url, {
    protocolVersion: 4,
    clean: true,
    keepalive: 10,
    reconnectPeriod: 1500,
    connectTimeout: 8000,
    clientId: 'sb_' + Math.random().toString(16).slice(2, 14),
    ...opts,
  });
}

function watch(client, onStatus) {
  client.on('connect', () => onStatus?.('online'));
  let lastTry = Date.now();
  client.on('reconnect', () => { lastTry = Date.now(); onStatus?.('reconnecting'); });
  // Wachhund: hängt das Neuverbinden (z. B. nach Funkloch), selbst einen neuen Versuch anstoßen
  const dog = setInterval(() => {
    if (client.connected) return;
    if (client.disconnecting || document.visibilityState !== 'visible' || navigator.onLine === false) return;
    if (Date.now() - lastTry < 6000) return;
    lastTry = Date.now();
    try { client.stream?.destroy?.(); } catch {}
    try { client.reconnect(); } catch {}
  }, 3000);
  client.on('end', () => clearInterval(dog));
  client.on('offline', () => onStatus?.('offline'));
  client.on('error', e => console.warn('mqtt', e?.message || e));
  // Handy kommt aus dem Hintergrund zurück → sofort neu verbinden statt auf den Timer zu warten
  // Nach längerer Zeit im Hintergrund ist die Verbindung auf iOS oft tot, obwohl sie noch als verbunden gilt:
  // dann sofort hart neu verbinden, statt auf das Keepalive-Timeout zu warten.
  let hiddenAt = 0;
  const vis = () => {
    if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
    const away = hiddenAt ? Date.now() - hiddenAt : 0;
    hiddenAt = 0;
    if (client.disconnecting || client.disconnected) return;
    if (client.connected && away > 4000) {
      onStatus?.('reconnecting');
      try { client.stream?.destroy?.(); } catch {}
      return;
    }
    if (client.connected) onStatus?.('online');
    else { try { client.reconnect(); } catch {} }
  };
  const off = () => onStatus?.('offline');
  document.addEventListener('visibilitychange', vis);
  window.addEventListener('online', vis);
  window.addEventListener('offline', off);
  return () => {
    clearInterval(dog);
    document.removeEventListener('visibilitychange', vis);
    window.removeEventListener('online', vis);
    window.removeEventListener('offline', off);
  };
}

/** Host: öffnet einen Raum (oder übernimmt ihn nach einem Neuladen wieder, wenn `code` gesetzt ist). */
export async function hostRoom({ code, message, status, react }) {
  code = code || makeCode();
  const clients = brokers().map(u => connect(u));
  const client = await new Promise((resolve, reject) => {
    let done = false;
    const t = setTimeout(() => { if (done) return; done = true; clients.forEach(c => c.end(true)); reject(new Error('Keine Verbindung zum Spielserver. Ist Internet da?')); }, 12000);
    clients.forEach(c => c.once('connect', () => {
      if (done) return;
      done = true; clearTimeout(t);
      clients.forEach(o => { if (o !== c) o.end(true); });
      resolve(c);
    }));
  });
  const unwatch = watch(client, status);
  client.subscribe(topic(code, 'up'), { qos: 1 });
  client.on('message', (t, buf) => {
    if (t !== topic(code, 'up')) return;
    let msg; try { msg = JSON.parse(buf.toString()); } catch { return; }
    message(msg);
  });
  return {
    code,
    publish(game) {
      client.publish(topic(code, 'state'), JSON.stringify(game), { qos: 1, retain: true });
    },
    // Live-Reaktionen: kurz, nicht gespeichert (wer später kommt, sieht sie nicht)
    fx(msg) { client.publish(topic(code, 'fx'), JSON.stringify(msg), { qos: 0 }); },
    close(keep = false) {
      unwatch();
      // keep: Endstand liegen lassen (z. B. Host gibt auf → Mitspieler sieht noch seinen Sieg)
      if (keep) { setTimeout(() => client.end(), 300); return; }
      // Raum als beendet markieren (bleibt als kleine Nachricht liegen, damit Nachzügler es sehen)
      client.publish(topic(code, 'state'), JSON.stringify({ closed: true, ts: Date.now() }), { qos: 1, retain: true }, () => client.end());
      setTimeout(() => client.end(true), 1500);
    },
  };
}

/** Mitspieler: sucht den Raum auf allen Servern und bleibt mit dem verbunden, auf dem er liegt. */
export async function joinRoom(code, { id, state, status, react }) {
  const will = { topic: topic(code, 'up'), payload: JSON.stringify({ t: 'bye', id, will: true }), qos: 1, retain: false };
  const clients = brokers().map(u => connect(u, { will }));
  const client = await new Promise((resolve, reject) => {
    let done = false;
    const finish = (c, err, g) => {
      if (done) return;
      done = true; clearTimeout(t);
      clients.forEach(o => { if (o !== c) o.end(true); });
      if (err) { c?.end(true); reject(err); } else { resolve(c); state(g); }
    };
    const t = setTimeout(() => finish(null, new Error('Raum nicht gefunden. Code richtig, und hat der Host das Spiel offen?')), 10000);
    clients.forEach(c => {
      c.on('connect', () => c.subscribe(topic(code, 'state'), { qos: 1 }));
      c.on('message', (tp, buf) => {
        if (tp !== topic(code, 'state') || done) return;
        let g; try { g = JSON.parse(buf.toString()); } catch { return; }
        if (g.closed) return finish(c, new Error('Dieses Spiel wurde vom Host beendet.'));
        finish(c, null, g);
      });
    });
  });
  const unwatch = watch(client, status);
  client.removeAllListeners('message');
  client.subscribe(topic(code, 'fx'), { qos: 0 });
  client.on('connect', () => client.subscribe(topic(code, 'fx'), { qos: 0 }));
  client.on('message', (tp, buf) => {
    let g; try { g = JSON.parse(buf.toString()); } catch { return; }
    if (tp === topic(code, 'fx')) { react?.(g); return; }
    if (tp !== topic(code, 'state')) return;
    state(g);
  });
  return {
    send(msg) { client.publish(topic(code, 'up'), JSON.stringify({ ...msg, id }), { qos: 1 }); },
    close() {
      unwatch();
      client.publish(topic(code, 'up'), JSON.stringify({ t: 'bye', id }), { qos: 1 }, () => client.end());
      setTimeout(() => client.end(true), 1500);
    },
  };
}
