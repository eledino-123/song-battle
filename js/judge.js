// Die Jury: bewertet jeden Song zum Thema mit 0–100 Punkten.
// 1) KI-Jury (Claude), wenn der Host einen Anthropic-API-Key hinterlegt hat
// 2) sonst die eingebaute App-Jury (Regeln + Bauchgefühl)
import { themeProfile } from './themes.js';

/* ---------- Sprach-Erkennung (grob, nur aus Titel/Album) ---------- */
const LANG_WORDS = {
  de: ['ich', 'und', 'nicht', 'mein', 'meine', 'dich', 'mich', 'der', 'die', 'das', 'ein', 'eine', 'für', 'auf', 'wie', 'wir', 'kein', 'nur', 'mit', 'alles', 'immer', 'zu', 'ist', 'bin', 'leben', 'nacht', 'liebe', 'straße', 'herz'],
  fr: ['je', 'tu', 'le', 'la', 'les', 'mon', 'ma', 'mes', 'pas', 'est', 'et', 'des', 'une', 'pour', 'dans', 'avec', 'vie', 'moi', 'toi', 'nous', 'rue', 'sur', 'ça', 'quartier', 'cœur'],
  nl: ['ik', 'jij', 'je', 'mijn', 'niet', 'het', 'een', 'van', 'met', 'op', 'wij', 'zijn', 'voor', 'maar', 'nooit', 'straat', 'meisje', 'altijd', 'wat', 'hoe', 'deze'],
  es: ['el', 'la', 'que', 'mi', 'tu', 'yo', 'te', 'amor', 'corazón', 'baila', 'noche', 'para', 'con', 'por', 'mami', 'quiero', 'sin', 'una'],
  en: ['the', 'you', 'i', 'my', 'me', 'love', 'it', 'and', 'of', 'in', 'on', 'your', 'we', "don't", 'all', 'night', 'baby'],
};
export function guessLang(s) {
  const text = `${s.title} ${s.album}`.toLowerCase();
  if (/[가-힣]/.test(text)) return 'ko';
  if (/[぀-ヿ一-龯]/.test(text)) return 'ja';
  const words = text.split(/[^a-zäöüßéèêàâçœùûîïñó']+/).filter(Boolean);
  let best = null, bestN = 0;
  for (const [l, list] of Object.entries(LANG_WORDS)) {
    let n = words.filter(w => list.includes(w)).length;
    if (l === 'de' && /[äöüß]/.test(text)) n += 2;
    if (l === 'fr' && /[éèêàâçœù]/.test(text)) n += 2;
    if (l === 'nl' && /\b\w*ij\w*\b/.test(text)) n += 1;
    if (l === 'es' && /[ñó¿¡]/.test(text)) n += 2;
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
  else { const l = guessLang(song); b.lang = l === p.lang ? 10 : l == null ? 5 : 1; }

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

  const score = Math.max(1, Math.min(100, Object.values(b).reduce((a, c) => a + c, 0)));
  return { score, b };
}

function algoComment(song, b, score, seed) {
  const parts = [];
  if (b.genre >= 30) parts.push(pick(['Genre sitzt perfekt.', 'Genau die richtige Schublade.', 'Passt wie angegossen ins Thema.'], seed));
  else if (b.genre <= 5) parts.push(pick(['Genre? Mutig. Sehr mutig.', 'Die Jury sucht noch den Bezug zum Thema.', 'Kreativ ausgelegt, sagen wir es so.'], seed));
  if (b.vibe >= 13) parts.push(pick(['Schon der Titel schreit das Thema.', 'Titel liefert sofort den Vibe.'], seed * 7 % 1));
  if (b.lang === 1) parts.push('Falsche Sprache erwischt.');
  if (b.era <= 3 && b.era !== 7) parts.push('Zeitlich daneben.');
  if (b.aura >= 16) parts.push(pick(['Aura: unmessbar. 🔥', 'Pure Aura, die Jury nickt.', 'Gänsehaut bei der Jury.'], seed * 13 % 1));
  else if (b.aura <= 4) parts.push(pick(['Die Aura war heute im Urlaub.', 'Bauchgefühl der Jury: eher nein.'], seed * 13 % 1));
  if (!parts.length) parts.push(score >= 60 ? 'Solide Wahl, nichts zu meckern.' : 'Okay, aber da geht mehr.');
  return parts.slice(0, 2).join(' ');
}

export function algoJudge(themeText, picks) {
  const p = themeProfile(themeText);
  return {
    jury: 'app',
    results: picks.map(({ playerId, song }) => {
      const { score, b } = algoScore(song, p);
      return { playerId, song, score, breakdown: b, comment: algoComment(song, b, score, hash(song.id + 'c')) };
    }),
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
        required: ['nr', 'score', 'comment'],
        properties: {
          nr: { type: 'integer' },
          score: { type: 'integer' },
          comment: { type: 'string' },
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
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
    system: 'Du bist die Jury in einem Song-Battle-Partyspiel unter Freunden. Spieler wählen zu einem Thema je einen Song aus dem Apple-Music-Katalog. ' +
      'Bewerte jeden Song ehrlich danach, wie gut er das Thema trifft (Stimmung, Text, Sound, Bekanntheit, Wirkung). Nutze dein Musikwissen über die Songs. ' +
      'Vergib 0–100 Punkte und spreize die Punkte, damit es klare Gewinner gibt. Gleiche Songs bekommen gleiche Punkte. ' +
      'Schreib pro Song einen kurzen, witzigen Kommentar auf Deutsch in Jugendsprache (max. 20 Wörter), ohne Beleidigungen.',
    messages: [{ role: 'user', content: `Thema: "${themeText}"\n\nSongs:\n${list}` }],
  });
  if (res.stop_reason === 'refusal') throw new Error('refusal');
  const text = res.content.filter(b => b.type === 'text').map(b => b.text).join('');
  const data = JSON.parse(text);
  const byNr = new Map(data.results.map(r => [r.nr, r]));
  return {
    jury: 'ki',
    results: picks.map(({ playerId, song }, i) => {
      const r = byNr.get(i + 1) || { score: 50, comment: 'Die KI war sprachlos.' };
      return { playerId, song, score: Math.max(0, Math.min(100, Math.round(r.score))), comment: r.comment };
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
