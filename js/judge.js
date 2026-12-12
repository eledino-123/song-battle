// Die Jury: bewertet jeden Song zum Thema mit 0–100 Punkten.
// 1) KI-Jury (Claude), wenn der Host einen Anthropic-API-Key hinterlegt hat
// 2) sonst die eingebaute App-Jury (Regeln + Bauchgefühl)
import { themeProfile } from './themes.js';

/* ---------- Sprach-Erkennung (grob, nur aus Titel/Album) ---------- */
const LANG_WORDS = {
  de: ['ich', 'und', 'nicht', 'mein', 'meine', 'dich', 'mich', 'der', 'die', 'das', 'ein', 'eine', 'für', 'auf', 'wie', 'wir', 'kein', 'nur', 'mit', 'alles', 'immer', 'zu', 'ist', 'bin', 'leben', 'nacht', 'liebe', 'straße', 'herz', 'nie', 'wieder', 'ohne', 'kopf', 'geld', 'bruder', 'mama', 'block'],
  fr: ['je', 'tu', 'le', 'la', 'les', 'mon', 'ma', 'mes', 'pas', 'est', 'et', 'des', 'une', 'pour', 'dans', 'avec', 'vie', 'moi', 'toi', 'nous', 'rue', 'sur', 'ça', 'quartier', 'cœur', 'sans', 'tout', 'jamais', 'nuit', 'amour', 'frère', 'maman'],
  nl: ['ik', 'jij', 'je', 'mijn', 'niet', 'het', 'een', 'van', 'met', 'op', 'wij', 'zijn', 'voor', 'maar', 'nooit', 'straat', 'meisje', 'altijd', 'wat', 'hoe', 'deze', 'geen', 'alles', 'nacht', 'liefde', 'broer', 'mattie', 'doekoe', 'waarom', 'jou'],
  es: ['el', 'la', 'que', 'mi', 'tu', 'yo', 'te', 'amor', 'corazón', 'baila', 'noche', 'para', 'con', 'por', 'mami', 'quiero', 'sin', 'una', 'calle', 'dinero'],
  it: ['il', 'non', 'che', 'sono', 'della', 'amore', 'mia', 'per', 'ciao', 'come', 'notte', 'cuore', 'vita', 'tutto', 'sei', 'più', 'soldi', 'strada'],
  pt: ['não', 'você', 'eu', 'meu', 'minha', 'amor', 'com', 'tudo', 'vida', 'pra', 'sem', 'vai', 'baile', 'favela'],
  tr: ['ben', 'sen', 'bir', 've', 'değil', 'aşk', 'gel', 'yok', 'var', 'benim', 'seni', 'gece', 'kalbim', 'hayat', 'ne', 'para', 'sokak', 'kanka', 'abi'],
  pl: ['nie', 'jest', 'się', 'na', 'że', 'jak', 'mnie', 'ty', 'mój', 'życie', 'dla', 'hajs', 'ulica'],
  sq: ['të', 'një', 'dhe', 'ti', 'unë', 'zemër', 'jam', 'më', 'për', 'pa', 'ka', 'vlla', 'shqip'],
  bs: ['sam', 'ja', 'moja', 'ljubav', 'život', 'sve', 'nema', 'kao', 'samo', 'grad', 'brate', 'pare', 'nisam'],
  en: ['the', 'you', 'i', 'my', 'me', 'love', 'it', 'and', 'of', 'in', 'on', 'your', 'we', "don't", 'all', 'night', 'baby', 'money', 'no', 'get', 'up'],
};
export const LANG_NAMES = { de: 'Deutsch', fr: 'Französisch', nl: 'Niederländisch', es: 'Spanisch', it: 'Italienisch', pt: 'Portugiesisch', tr: 'Türkisch', pl: 'Polnisch', sq: 'Albanisch', bs: 'Balkan-Sprache', en: 'Englisch', ru: 'Russisch', ar: 'Arabisch', el: 'Griechisch', ko: 'Koreanisch', ja: 'Japanisch' };
export function guessLang(s) {
  const text = `${s.title} ${s.album}`.toLowerCase();
  if (/[а-яё]/.test(text)) return 'ru';
  if (/[؀-ۿ]/.test(text)) return 'ar';
  if (/[α-ω]/.test(text)) return 'el';
  if (/[가-힣]/.test(text)) return 'ko';
  if (/[぀-ヿ一-龯]/.test(text)) return 'ja';
  const words = text.split(/[^a-zäöüßéèêàâçœùûîïñóãõıığşąęłńśźżëčćšžđ']+/).filter(Boolean);
  let best = null, bestN = 0;
  for (const [l, list] of Object.entries(LANG_WORDS)) {
    let n = words.filter(w => list.includes(w)).length;
    if (l === 'de' && /[äöüß]/.test(text)) n += 2;
    if (l === 'fr' && /[éèêàâœù]/.test(text)) n += 2;
    if (l === 'nl' && /\b\w*ij\w*\b/.test(text)) n += 1;
    if (l === 'es' && /[ñ¿¡]/.test(text)) n += 2;
    if (l === 'pt' && /[ãõ]/.test(text)) n += 2;
    if (l === 'tr' && /[ığş]/.test(text)) n += 2;
    if (l === 'pl' && /[ąęłńśźż]/.test(text)) n += 2;
    if (l === 'sq' && /ë/.test(text)) n += 2;
    if (l === 'bs' && /[čćđ]/.test(text)) n += 2;
    if (n > bestN) { bestN = n; best = l; }
  }
  return best;
}

/* ---------- App-Jury ---------- */
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967295;
}
const pick = (arr, seed) => arr[Math.floor(seed * arr.length) % arr.length];

function algoScore(song, p) {
  const genre = song.genre.toLowerCase();
  const text = `${song.title} ${song.album} ${song.artist}`.toLowerCase();
  const b = {};

  // Genre (0–30)
  if (!p.g?.length) b.genre = 22;
  else if (p.g.some(g => genre.includes(g))) b.genre = 30;
  else if (/pop|dance|hip|rap|r&b|electronic/.test(genre)) b.genre = 12;
  else b.genre = 5;

  // Vibe-Stichwörter (0–20)
  const hits = (p.kw || []).filter(k => text.includes(k)).length;
  b.vibe = Math.min(20, 6 + hits * 7);

  // Sprache (0–10)
  if (!p.lang) b.lang = 7;
  else { const l = guessLang(song); b.lang = l === p.lang ? 10 : l == null ? 5 : 2; }

  // Explizit (0–10)
  if (p.ex === true) b.ex = song.explicit ? 10 : 3;
  else if (p.ex === false) b.ex = song.explicit ? 2 : 10;
  else b.ex = 7;

  // Ära (0–10)
  if (!p.era || !song.year) b.era = 7;
  else {
    const [a, z] = p.era;
    const d = song.year < a ? a - song.year : song.year > z ? song.year - z : 0;
    b.era = Math.max(0, 10 - d * 2);
  }

  // Aura / Bauchgefühl der Jury (0–20): fest pro Song+Thema, also kein Würfeln bei jedem Mal
  b.aura = Math.round(hash(song.id + '|' + p.t) * 20);

  b.hits = (p.kw || []).filter(k => k.length > 2 && text.includes(k)).slice(0, 3);
  const score = Math.max(1, Math.min(100, ['genre', 'vibe', 'lang', 'ex', 'era', 'aura'].reduce((a, k) => a + b[k], 0)));
  return { score, b };
}

function algoComment(song, b, score, seed) {
  const parts = [];
  const r = n => (seed * n) % 1;
  if (b.genre >= 30) parts.push(pick(['Genre sitzt perfekt.', 'Genau die richtige Schublade.', 'Passt wie angegossen ins Thema.', 'Sound und Thema: ein Herz und eine Seele.'], seed));
  else if (b.genre <= 5) parts.push(pick(['Genre? Mutig. Sehr mutig.', 'Die Jury sucht noch den Bezug zum Thema.', 'Kreativ ausgelegt, sagen wir es so.', 'Thema verfehlt, aber mit Selbstbewusstsein.'], seed));
  else parts.push(pick(['Geht in die richtige Richtung.', 'Nah dran, aber nicht ganz im Kern.', 'Passt halbwegs, die Jury zögert.'], seed));
  if (b.hits?.length) parts.push(pick(['Schon der Titel schreit das Thema.', 'Titel liefert sofort den Vibe.', 'Die Wörter im Titel sprechen für sich.'], r(7)));
  if (b.lang === 10) parts.push(pick(['Sprache passt.', 'Richtige Sprache erwischt.'], r(11)));
  else if (b.lang <= 2) parts.push('Falsche Sprache erwischt.');
  if (b.era <= 3) parts.push('Zeitlich daneben.');
  if (b.aura >= 16) parts.push(pick(['Aura: unmessbar. 🔥', 'Pure Aura, die Jury nickt.', 'Gänsehaut bei der Jury.', 'Der Song hat eine Ausstrahlung, die man nicht lernen kann.'], r(13)));
  else if (b.aura <= 4) parts.push(pick(['Die Aura war heute im Urlaub.', 'Bauchgefühl der Jury: eher nein.', 'Irgendwas fehlt, die Jury spürt es nicht.'], r(13)));
  if (parts.length < 2) parts.push(score >= 60 ? 'Solide Wahl, nichts zu meckern.' : 'Okay, aber da geht mehr.');
  return parts.slice(0, 3).join(' ');
}

// Punkte-Aufschlüsselung, die in der App als Tabelle (Sieger vs. Zweiter) angezeigt wird
const PARTS = [['genre', 'Genre', 30], ['vibe', 'Titel & Vibe', 20], ['lang', 'Sprache', 10], ['ex', 'Härte', 10], ['era', 'Jahr', 10], ['aura', 'Aura', 20]];
const fmtGenre = s => (s.genre || '').split(',')[0].trim();
const yearNow = () => new Date().getFullYear();

// Genaue Begründung für den Sieger: was er konkret richtig gemacht hat und wofür es Abzug gab
function algoWhy(song, b, p, score) {
  const out = [];
  const genre = fmtGenre(song);
  const facts = [genre, song.year, song.explicit ? 'explicit' : ''].filter(Boolean).join(', ');
  out.push(`„${song.title}“ von ${song.artist}${facts ? ` (${facts})` : ''} holt die Runde mit ${score} von 100 Punkten.`);
  const plus = [], minus = [];
  if (b.genre >= 30) plus.push(genre ? `${genre} ist genau der Sound, den „${p.t}“ verlangt (Genre ${b.genre}/30)` : `der Sound passt exakt (Genre ${b.genre}/30)`);
  else if (b.genre >= 22) plus.push(`das Thema lässt beim Genre freie Hand (Genre ${b.genre}/30)`);
  else minus.push(`Genre ${genre || 'unbekannt'} passt nur bedingt (${b.genre}/30)`);
  if (b.hits?.length) plus.push(`der Titel trifft das Thema direkt mit ${b.hits.map(h => `„${h}“`).join(', ')} (Vibe ${b.vibe}/20)`);
  else minus.push(`im Titel steckt kein direkter Bezug zum Thema (Vibe ${b.vibe}/20)`);
  if (p.lang) {
    const l = guessLang(song);
    if (b.lang === 10) plus.push(`der Titel ist auf ${LANG_NAMES[p.lang] || p.lang}, wie gefordert (Sprache 10/10)`);
    else minus.push(l ? `Sprache ${LANG_NAMES[l] || l} statt ${LANG_NAMES[p.lang] || p.lang} (${b.lang}/10)` : `Sprache am Titel nicht klar als ${LANG_NAMES[p.lang] || p.lang} erkennbar (${b.lang}/10)`);
  }
  if (p.era) {
    const range = `${p.era[0]}–${Math.min(p.era[1], yearNow())}`;
    if (!song.year) minus.push('Erscheinungsjahr unbekannt');
    else if (b.era >= 8) plus.push(`${song.year} liegt im gesuchten Zeitraum ${range} (Jahr ${b.era}/10)`);
    else minus.push(`${song.year} liegt außerhalb von ${range} (Jahr ${b.era}/10)`);
  }
  if (p.ex === true) (song.explicit ? plus : minus).push(song.explicit ? 'Explicit-Label, die geforderte Härte ist da (10/10)' : `kein Explicit-Label, es fehlt Härte (${b.ex}/10)`);
  if (p.ex === false) (!song.explicit ? plus : minus).push(!song.explicit ? 'clean, passend zur Stimmung (10/10)' : `explicit passt nicht ganz zur Stimmung (${b.ex}/10)`);
  if (b.aura >= 14) plus.push(`die Jury spürt richtig Aura (${b.aura}/20)`);
  else if (b.aura <= 8) minus.push(`Aura-Wertung nur ${b.aura}/20`);
  if (plus.length) out.push('Stark: ' + plus.join('; ') + '.');
  if (minus.length) out.push('Abzug: ' + minus.join('; ') + '.');
  return out.join(' ');
}

// Kurz: warum ein Song gegen den Sieger verloren hat (die größten Unterschiede)
function algoLost(song, b, wb, p) {
  const diffs = PARTS.map(([k]) => [k, wb[k] - b[k]]).filter(([, d]) => d > 0).sort((x, y) => y[1] - x[1]).slice(0, 2);
  const why = {
    genre: () => `Genre passt weniger (${fmtGenre(song) || 'unbekannt'})`,
    vibe: () => 'Titel hat weniger Bezug zum Thema',
    lang: () => { const l = guessLang(song); return l ? `Sprache (${LANG_NAMES[l] || l} statt ${LANG_NAMES[p.lang] || p.lang})` : `Sprache nicht klar ${LANG_NAMES[p.lang] || p.lang}`; },
    ex: () => p.ex === true ? 'zu wenig Härte (kein Explicit)' : 'zu explicit für das Thema',
    era: () => `zeitlich daneben (${song.year || '?'})`,
    aura: () => `weniger Aura (${b.aura} vs. ${wb.aura})`,
  };
  return diffs.length ? diffs.map(([k, d]) => `${why[k]()}: −${d}`).join(', ') : 'knapp dahinter, minimal weniger Bauchgefühl';
}

export function algoJudge(themeText, picks) {
  const p = themeProfile(themeText);
  const rows = picks.map(({ playerId, song }) => ({ playerId, song, ...algoScore(song, p) }));
  const top = Math.max(...rows.map(r => r.score));
  const win = rows.find(r => r.score === top);
  return {
    jury: 'app',
    results: rows.map(({ playerId, song, score, b }) => ({
      playerId, song, score,
      comment: algoComment(song, b, score, hash(song.id + 'c')),
      why: algoWhy(song, b, p, score),
      lost: score < top ? algoLost(song, b, win.b, p) : '',
      parts: PARTS.map(([k, label, max]) => [label, b[k], max]),
    })),
  };
}

/* ---------- KI-Jury (Claude) ---------- */
let sdk = null;
async function getClient(apiKey) {
  if (!sdk) sdk = (await import('../vendor/anthropic-sdk.js')).default;
  return new sdk({ apiKey, dangerouslyAllowBrowser: true });
}

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['results'],
  properties: {
    results: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['nr', 'thema', 'sound', 'wirkung', 'comment', 'why', 'lost'],
        properties: {
          nr: { type: 'integer' },
          thema: { type: 'integer' },
          sound: { type: 'integer' },
          wirkung: { type: 'integer' },
          comment: { type: 'string' },
          why: { type: 'string' },
          lost: { type: 'string' },
        },
      },
    },
  },
};

export async function aiJudge(apiKey, themeText, picks) {
  const client = await getClient(apiKey);
  const list = picks.map(({ song }, i) =>
    `${i + 1}. "${song.title}" – ${song.artist} (${song.year || '?'}, ${song.genre}${song.explicit ? ', explicit' : ''}, Album: ${song.album})`).join('\n');
  const res = await client.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 8000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    system: 'Du bist die Jury in einem Song-Battle-Partyspiel unter Freunden. Spieler wählen zu einem Thema je einen Song aus dem Apple-Music-Katalog. ' +
      'Bewerte jeden Song ehrlich danach, wie gut er das Thema trifft (Stimmung, Text, Sound, Bekanntheit, Wirkung). Nutze dein Musikwissen über die Songs. ' +
      'Vergib pro Song Teilpunkte: "thema" (Themenbezug, 0–40), "sound" (Beat, Produktion, Flow, 0–30), "wirkung" (Aura, Hype, Emotion, 0–30). Die Summe ist die Gesamtwertung. ' +
      'Spreize die Punkte, damit es klare Gewinner gibt. Gleiche Songs bekommen gleiche Punkte. ' +
      'Schreib pro Song einen kurzen, witzigen Kommentar auf Deutsch in Jugendsprache (max. 25 Wörter), ohne Beleidigungen. ' +
      'Schreib außerdem pro Song unter "why" eine genaue Begründung auf Deutsch (3–5 Sätze): Was macht den Song stark oder schwach für genau dieses Thema? ' +
      'Sei konkret: nenne echte Details zum Song (worum es im Text geht, wie Beat und Hook klingen, Erscheinungsjahr, Bekanntheit, für welchen Moment er steht) statt allgemeiner Floskeln, und vergleiche beim Namen mit den anderen Songs. ' +
      'Beim Gewinner muss klar werden, warum genau er gewinnt. Unter "lost" schreib für jeden Song, der nicht gewinnt, in einem Satz, was ihm im Vergleich zum Sieger konkret gefehlt hat (beim Sieger leer lassen).',
    messages: [{ role: 'user', content: `Thema: "${themeText}"\n\nSongs:\n${list}` }],
  });
  if (res.stop_reason === 'refusal') throw new Error('refusal');
  const text = res.content.filter(b => b.type === 'text').map(b => b.text).join('');
  const data = JSON.parse(text);
  const byNr = new Map(data.results.map(r => [r.nr, r]));
  return {
    jury: 'ki',
    results: picks.map(({ playerId, song }, i) => {
      const r = byNr.get(i + 1) || { thema: 20, sound: 15, wirkung: 15, comment: 'Die KI war sprachlos.', why: '', lost: '' };
      const c = (v, m) => Math.max(0, Math.min(m, Math.round(v || 0)));
      const parts = [['Themenbezug', c(r.thema, 40), 40], ['Sound & Beat', c(r.sound, 30), 30], ['Wirkung & Aura', c(r.wirkung, 30), 30]];
      return { playerId, song, score: parts.reduce((a, x) => a + x[1], 0), comment: r.comment, why: r.why || '', lost: r.lost || '', parts };
    }),
  };
}

export async function judge({ apiKey, theme, picks }) {
  if (apiKey) {
    try { return await aiJudge(apiKey, theme, picks); }
    catch (e) { console.warn('KI-Jury fehlgeschlagen, App-Jury übernimmt', e); }
  }
  return algoJudge(theme, picks);
}

/* ================= Bieterduell: Loadouts bewerten ================= */
// players: [{ playerId, name, items: [{ e, n, v, price }], money }]
const LOADOUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['results', 'fazit'],
  properties: {
    fazit: { type: 'string' },
    results: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['nr', 'qualitaet', 'zusammenspiel', 'thema', 'comment', 'why'],
        properties: {
          nr: { type: 'integer' },
          qualitaet: { type: 'integer' },
          zusammenspiel: { type: 'integer' },
          thema: { type: 'integer' },
          comment: { type: 'string' },
          why: { type: 'string' },
        },
      },
    },
  },
};

// Spar-Bonus: wer Geld übrig hat, bekommt bis zu 20 Extrapunkte
export const saveBonus = (money, budget) => Math.round(Math.max(0, money) / Math.max(1, budget) * 20);

export async function aiLoadouts(apiKey, theme, budget, slots, players) {
  const client = await getClient(apiKey);
  const list = players.map((p, i) => `${i + 1}. ${p.name} (${p.money} € übrig von ${budget} €): ` +
    (p.items.length ? p.items.map(x => `${x.n} (${x.price} €)`).join(', ') : 'nichts gekauft')).join('\n');
  const res = await client.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 6000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: { type: 'json_schema', schema: LOADOUT_SCHEMA } },
    system: 'Du bist die Jury im Partyspiel „Bieterduell“. Jeder Spieler hatte das gleiche Startgeld und hat bei einer Auktion Gegenstände ersteigert, ' +
      `bis zu ${slots} Stück. Bewerte jedes Loadout ehrlich, wie gut es das Thema erfüllt. Teilpunkte: "qualitaet" (wie stark und begehrt die einzelnen Teile sind, 0–40), ` +
      '"zusammenspiel" (passen die Teile zusammen, ergänzen sie sich, gibt es Lücken, 0–30), "thema" (wie gut das Paket genau dieses Thema trifft, 0–30). ' +
      'Fehlende Teile (weniger gekauft als möglich) sind ein klarer Nachteil. Der Preis zählt hier NICHT mit, Sparen wird separat belohnt. Spreize die Punkte, damit es einen klaren Sieger gibt. ' +
      'Schreib pro Spieler einen kurzen, witzigen Kommentar auf Deutsch in Jugendsprache (max. 20 Wörter, ohne Beleidigungen) und unter "why" eine konkrete Begründung (2–4 Sätze), ' +
      'die die Teile beim Namen nennt und mit den anderen Loadouts vergleicht. Unter "fazit" ein Satz, wer das stärkste Loadout hat und ob jemand clever gespart hat.',
    messages: [{ role: 'user', content: `Thema: "${theme}"\nStartgeld: ${budget} €\n\nLoadouts:\n${list}` }],
  });
  if (res.stop_reason === 'refusal') throw new Error('refusal');
  const data = JSON.parse(res.content.filter(b => b.type === 'text').map(b => b.text).join(''));
  const byNr = new Map(data.results.map(r => [r.nr, r]));
  const c = (v, m) => Math.max(0, Math.min(m, Math.round(v || 0)));
  return {
    jury: 'ki', fazit: data.fazit || '',
    results: players.map((p, i) => {
      const r = byNr.get(i + 1) || { qualitaet: 20, zusammenspiel: 15, thema: 15, comment: 'Die KI war sprachlos.', why: '' };
      const parts = [['Qualität', c(r.qualitaet, 40), 40], ['Zusammenspiel', c(r.zusammenspiel, 30), 30], ['Thema', c(r.thema, 30), 30]];
      return { playerId: p.playerId, loadout: parts.reduce((a, x) => a + x[1], 0), parts, comment: r.comment, why: r.why || '' };
    }),
  };
}

export function algoLoadouts(theme, budget, slots, players) {
  return {
    jury: 'app', fazit: '',
    results: players.map(p => {
      const items = [...p.items].sort((a, b) => b.v - a.v);
      const sum = items.reduce((a, x) => a + x.v, 0);
      const qual = Math.round(sum / (slots * 10) * 80);
      const filled = Math.round(items.length / slots * 20);
      const best = items[0], worst = items[items.length - 1];
      const spent = items.reduce((a, x) => a + x.price, 0);
      const why = !items.length ? 'Nichts gekauft, das Loadout ist leer.'
        : `Stärkstes Teil: ${best.n} (${best.v}/10). ` + (items.length > 1 ? `Schwächstes: ${worst.n} (${worst.v}/10). ` : '') +
          (items.length < slots ? `${slots - items.length} ${slots - items.length === 1 ? 'Platz blieb' : 'Plätze blieben'} leer. ` : 'Alle Plätze belegt. ') +
          `Ausgegeben: ${spent} €, im Schnitt ${(sum / items.length).toFixed(1)}/10 pro Teil.`;
      const avg = items.length ? sum / items.length : 0;
      const comment = !items.length ? 'Leere Bude, volles Konto. 🤷' : avg >= 8.5 ? 'Absolutes Premium-Paket, Respekt! 🔥' : avg >= 7 ? 'Starkes Loadout, kann sich sehen lassen.' : avg >= 5 ? 'Solide, aber da war mehr drin.' : 'Hmm … mutige Einkäufe. 😅';
      return { playerId: p.playerId, loadout: Math.min(100, qual + filled), parts: [['Qualität', qual, 80], ['Vollständig', filled, 20]], comment, why };
    }),
  };
}

export async function judgeLoadouts({ apiKey, theme, budget, slots, players }) {
  if (apiKey) {
    try { return await aiLoadouts(apiKey, theme, budget, slots, players); }
    catch (e) { console.warn('KI-Jury fehlgeschlagen, App-Jury übernimmt', e); }
  }
  return algoLoadouts(theme, budget, slots, players);
}
