// Wer ist gerade online? Jede offene App meldet sich anonym (Zufalls-ID, welches Spiel, ob gerade gespielt wird)
// als "retained"-Nachricht auf <BASE>/presence/<id>. Geht die App weg, löscht sie ihren Eintrag
// (beim Schließen selbst, sonst automatisch über das "Testament" der MQTT-Verbindung).
// Keine Namen, keine Codes – nur zum Zählen.
import { brokers } from './net.js';

const BASE = 'songbattle-eledino/v1/presence';
const FRESH_MS = 4 * 60e3;    // Einträge älter als das zählen nicht (falls ein Eintrag hängen bleibt)
const BEAT_MS = 45e3;
const sid = Math.random().toString(36).slice(2, 12);
const me = `${BASE}/${sid}`;
let client = null, info = { g: '', s: 'menu' };
const seen = new Map();
const listeners = new Set();

function pub() {
  if (!client?.connected) return;
  const away = document.visibilityState === 'hidden';
  client.publish(me, away ? '' : JSON.stringify({ t: Date.now(), ...info }), { retain: true, qos: 0 });
}
function stats() {
  const now = Date.now();
  const list = [...seen.entries()].filter(([, x]) => x && Math.abs(now - x.t) < FRESH_MS).map(([, x]) => x);
  const by = {};
  list.forEach(x => { if (x.s === 'game') by[x.g] = (by[x.g] || 0) + 1; });
  return { ready: !!client?.connected, total: list.length, playing: list.filter(x => x.s === 'game').length, lobby: list.filter(x => x.s === 'lobby').length, by };
}
const emit = () => { const st = stats(); listeners.forEach(cb => cb(st)); };

export function startPresence() {
  if (client || !window.mqtt) return;
  client = window.mqtt.connect(brokers()[0], {
    protocolVersion: 4, clean: true, keepalive: 30, reconnectPeriod: 5000, connectTimeout: 8000,
    clientId: 'sbp_' + sid,
    will: { topic: me, payload: '', retain: true, qos: 0 },
  });
  client.on('connect', () => { pub(); if (listeners.size) client.subscribe(`${BASE}/+`); emit(); });
  client.on('message', (t, m) => {
    const id = t.split('/').pop(), s = m.toString();
    if (!s) seen.delete(id);
    else { try { seen.set(id, JSON.parse(s)); } catch {} }
    emit();
  });
  client.on('error', () => {});
  setInterval(pub, BEAT_MS);
  document.addEventListener('visibilitychange', pub);
  window.addEventListener('pagehide', () => { try { client.publish(me, '', { retain: true, qos: 0 }); } catch {} });
}
// Was mache ich gerade? g = Spiel (song, quiz, tiles, auction), s = menu | lobby | game
export function setPresence(g, s) {
  if (info.g === g && info.s === s) return;
  info = { g, s };
  pub();
}
// Live mitzählen (z. B. solange die Einstellungen offen sind). Gibt eine Funktion zum Beenden zurück.
export function watchPresence(cb) {
  listeners.add(cb);
  if (client?.connected && listeners.size === 1) client.subscribe(`${BASE}/+`);
  cb(stats());
  const tick = setInterval(() => cb(stats()), 10000);
  return () => {
    clearInterval(tick);
    listeners.delete(cb);
    if (!listeners.size) { try { client?.unsubscribe(`${BASE}/+`); } catch {} seen.clear(); }
  };
}
