// Online-Verbindung zwischen den Handys über WebRTC (PeerJS).
// Der Host ist die "Spielleitung": Alle verbinden sich direkt mit seinem Handy über den Raum-Code.
// Es braucht keinen eigenen Server; zum Finden der Geräte wird der freie PeerJS-Vermittlungsdienst genutzt.
const PREFIX = 'song-battle-game-';
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function peerOptions() {
  // Für Tests/Eigenbetrieb: ?peer=localhost:9000 nutzt einen eigenen PeerJS-Server
  const p = new URLSearchParams(location.search).get('peer');
  if (!p) return { debug: 0 };
  const [host, port] = p.split(':');
  return { host, port: +port || 443, path: '/', secure: location.protocol === 'https:' && host !== 'localhost', debug: 0 };
}

export function makeCode() {
  let c = '';
  for (let i = 0; i < 5; i++) c += ALPHA[Math.floor(Math.random() * ALPHA.length)];
  return c;
}
export const cleanCode = s => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

function openPeer(id) {
  return new Promise((resolve, reject) => {
    const peer = id ? new window.Peer(id, peerOptions()) : new window.Peer(peerOptions());
    const t = setTimeout(() => { peer.destroy(); reject(new Error('Keine Verbindung zum Vermittlungsdienst.')); }, 12000);
    peer.on('open', () => { clearTimeout(t); resolve(peer); });
    peer.on('error', e => { clearTimeout(t); reject(e); });
  });
}

/** Host: öffnet einen Raum. handlers: { message(connId, msg), leave(connId) } */
export async function hostRoom(handlers) {
  let peer, code;
  for (let i = 0; i < 5 && !peer; i++) {
    code = makeCode();
    try { peer = await openPeer(PREFIX + code); }
    catch (e) { if (e.type !== 'unavailable-id') throw e; }
  }
  if (!peer) throw new Error('Kein freier Raum-Code gefunden.');
  const conns = new Map();
  peer.on('connection', conn => {
    conn.on('open', () => conns.set(conn.connectionId, conn));
    conn.on('data', msg => handlers.message(conn.connectionId, msg));
    const gone = () => { if (conns.delete(conn.connectionId)) handlers.leave(conn.connectionId); };
    conn.on('close', gone);
    conn.on('error', gone);
  });
  // Verbindung zum Vermittler verloren (z. B. Handy kurz gesperrt) → still neu verbinden
  peer.on('disconnected', () => { try { peer.reconnect(); } catch {} });
  peer.on('error', e => console.warn('peer', e.type, e));
  return {
    code,
    send(connId, msg) { const c = conns.get(connId); if (c?.open) c.send(msg); },
    broadcast(fn) { for (const [id, c] of conns) if (c.open) c.send(typeof fn === 'function' ? fn(id) : fn); },
    close() { for (const c of conns.values()) c.close(); peer.destroy(); },
  };
}

/** Mitspieler: verbindet sich mit dem Raum. handlers: { message(msg), close() } */
export async function joinRoom(code, handlers) {
  const peer = await openPeer();
  const conn = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' });
  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('Raum nicht gefunden. Code richtig?')), 12000);
    conn.on('open', () => { clearTimeout(t); resolve(); });
    peer.on('error', e => {
      clearTimeout(t);
      reject(e.type === 'peer-unavailable' ? new Error('Raum nicht gefunden. Code richtig?') : e);
    });
  });
  let closed = false;
  const end = () => { if (!closed) { closed = true; handlers.close(); } };
  conn.on('data', msg => handlers.message(msg));
  conn.on('close', end);
  conn.on('error', end);
  peer.on('disconnected', () => { try { peer.reconnect(); } catch {} });
  return {
    send(msg) { if (conn.open) conn.send(msg); },
    close() { closed = true; conn.close(); peer.destroy(); },
  };
}
