// Themen für das Song-Battle.
// g = passende Genres (Teilstrings von Apple-Music-Genres), kw = Stichwörter für Titel/Album/Artist,
// ex = explizite Songs bevorzugt (true) / vermeiden (false), era = [von, bis], lang = bevorzugte Sprache
const RAP = ['hip-hop', 'rap', 'hip hop', 'deutschrap', 'drill', 'trap', 'grime'];
const POP = ['pop'];
const DANCE = ['dance', 'electronic', 'house', 'techno', 'edm', 'elektronisch'];
const RNB = ['r&b', 'soul', 'r & b'];
const ROCK = ['rock', 'metal', 'punk', 'alternative'];

export const THEMES = [
  { t: 'Aggressiver Rap – maximale Aura', e: '😤', g: RAP, ex: true, kw: ['war', 'krieg', 'kill', 'blood', 'blut', 'beast', 'savage', 'rage', 'boss', 'king', 'hunter', 'demon', 'dämon', 'gang', 'smoke', 'opps', 'brrr', 'drill', 'killer', 'king', 'animal', 'gorilla', 'banger'] },
  { t: 'Deutschrap-Klassiker', e: '🇩🇪', g: RAP, era: [1995, 2014], kw: ['deutsch', 'mein', 'block', 'straße', 'leben', 'chabos', 'babos', 'jung'] , lang: 'de' },
  { t: 'Französischer Rap mit Gänsehaut', e: '🇫🇷', g: RAP, lang: 'fr', kw: ['rue', 'vie', 'ma', 'mon', 'nous', 'je', 'la', 'le', 'bâtiment', 'quartier', 'loi'] },
  { t: 'Niederländischer Banger', e: '🇳🇱', g: [...RAP, ...DANCE], lang: 'nl', kw: ['mijn', 'jij', 'wij', 'niet', 'met', 'ik', 'je', 'van', 'het', 'een', 'op', 'straat'] },
  { t: 'UK Drill – kälter geht nicht', e: '🥶', g: ['drill', 'rap', 'hip-hop', 'grime', 'uk'], ex: true, kw: ['drill', 'ldn', 'london', 'opps', 'ice', 'cold', 'smoke', 'mask', 'slide'] },
  { t: 'Song zum Hanteln stemmen', e: '🏋️', g: [...RAP, ...ROCK, ...DANCE], ex: true, kw: ['power', 'strong', 'lift', 'beast', 'stronger', 'fight', 'till i collapse', 'eye of the tiger', 'pump', 'gym', 'grind', 'no pain'] },
  { t: 'Erster Song auf der Party', e: '🎉', g: [...DANCE, ...POP, ...RAP], kw: ['party', 'club', 'dance', 'tonight', 'feiern', 'night', 'turn up', 'fiesta', 'shots'] },
  { t: 'Autofahrt um 3 Uhr nachts', e: '🌃', g: [...RAP, ...RNB, 'electronic', 'alternative', 'synth'], kw: ['night', 'nacht', 'drive', 'highway', 'city', 'lights', 'moon', 'mond', 'late', '3am', 'midnight', 'neon'] },
  { t: 'Herzschmerz, aber stilvoll', e: '💔', g: [...RNB, ...POP, ...RAP, 'singer'], ex: false, kw: ['heart', 'herz', 'love', 'liebe', 'cry', 'tears', 'tränen', 'without you', 'alone', 'allein', 'goodbye', 'miss', 'vermiss'] },
  { t: 'Sommer, Sonne, Strand', e: '🏖️', g: [...POP, ...DANCE, 'reggae', 'latin', 'afro', 'dancehall'], kw: ['summer', 'sommer', 'sun', 'sonne', 'beach', 'strand', 'island', 'ocean', 'meer', 'tropical', 'waves', 'palmen'] },
  { t: 'Bester Song aller Zeiten', e: '👑', g: [], kw: ['legend', 'greatest', 'forever', 'classic'] },
  { t: 'Old-School Hip-Hop (vor 2000)', e: '📼', g: RAP, era: [1979, 1999], kw: ['rhyme', 'beat', 'funk', 'old school', 'juice', 'dre', 'nas', 'biggie', '2pac', 'wu-tang'] },
  { t: 'Song, der Fremdscham auslöst', e: '🙈', g: [...POP, 'schlager', 'novelty', 'kinder', 'dance'], ex: false, kw: ['baby', 'oh', 'la la', 'ding', 'dong', 'macarena', 'ketchup', 'gummy', 'party', 'chicken'] },
  { t: 'Main-Character-Energy', e: '🎬', g: [...POP, ...RAP, 'alternative', 'indie'], kw: ['main', 'star', 'hero', 'legend', 'icon', 'confident', 'boss', 'queen', 'king', 'me', 'myself'] },
  { t: 'Villain-Arc Soundtrack', e: '😈', g: [...RAP, ...ROCK, 'electronic', 'phonk'], ex: true, kw: ['villain', 'devil', 'teufel', 'evil', 'dark', 'revenge', 'rache', 'monster', 'demon', 'sin', 'bad', 'phonk'] },
  { t: 'Phonk für die Drift-Szene', e: '🏎️', g: ['phonk', 'electronic', 'hip-hop', 'rap', 'trap'], kw: ['phonk', 'drift', 'murder', 'memphis', 'night', 'tokyo', 'cowbell', 'close eyes'] },
  { t: 'Latin-Hit zum Mitsingen', e: '💃', g: ['latin', 'reggaeton', 'urbano', 'pop latino', 'música'], lang: 'es', kw: ['baila', 'amor', 'mami', 'corazón', 'fiesta', 'despacito', 'perreo', 'noche'] },
  { t: 'Afrobeats Vibe', e: '🌍', g: ['afro', 'african', 'afrobeats', 'dancehall', 'world'], kw: ['afro', 'lagos', 'vibe', 'love', 'calm down', 'essence', 'baby', 'dance'] },
  { t: 'Rock-Hymne für das Stadion', e: '🎸', g: ROCK, kw: ['we will', 'rock', 'champion', 'thunder', 'highway', 'stadium', 'anthem', 'live', 'fire'] },
  { t: 'Chill-Song zum Lernen', e: '📚', g: ['lo-fi', 'lofi', 'chill', 'ambient', 'jazz', 'indie', 'instrumental', 'r&b', 'electronic'], ex: false, kw: ['lofi', 'chill', 'calm', 'study', 'rain', 'coffee', 'sleep', 'dream', 'slow'] },
  { t: 'Bester Feature-Part', e: '🤝', g: [...RAP, ...POP, ...RNB], kw: ['feat', 'ft.', 'featuring', '&', 'x '] },
  { t: 'Song, den deine Eltern feiern würden', e: '👨‍👩‍👦', g: [...POP, ...ROCK, 'schlager', 'soul', 'disco', 'singer'], ex: false, era: [1965, 2000], kw: ['love', 'dance', 'night', 'disco', 'baby', 'heart'] },
  { t: 'Schlager mit Ballermann-Faktor', e: '🍻', g: ['schlager', 'volksmusik', 'party', 'pop', 'dance'], lang: 'de', ex: false, kw: ['mallorca', 'malle', 'party', 'bier', 'layla', 'atemlos', 'zieh', 'helene', 'saufen'] },
  { t: 'Song über Geld & Erfolg', e: '💸', g: [...RAP, ...POP, ...RNB], ex: true, kw: ['money', 'geld', 'cash', 'rich', 'reich', 'million', 'billion', 'bank', 'gold', 'diamond', 'rolex', 'benz', 'lambo', 'paper', 'bag', 'para', 'cabrio', 'ferrari'] },
  { t: 'Emotionaler Rap – geht ins Herz', e: '🥀', g: RAP, kw: ['mama', 'mutter', 'mother', 'brother', 'bruder', 'pain', 'schmerz', 'tears', 'tränen', 'remember', 'lost', 'heaven', 'himmel', 'father', 'vater', 'leben', 'life'] },
  { t: 'Techno für den Rave', e: '🔊', g: ['techno', 'house', 'electronic', 'dance', 'trance', 'hardstyle', 'edm', 'elektronisch'], kw: ['rave', 'techno', 'bass', 'berlin', 'acid', 'hard', 'warehouse', 'kick'] },
  { t: 'Song mit dem besten Beat-Drop', e: '💥', g: [...DANCE, ...RAP, 'dubstep', 'trap'], kw: ['drop', 'bass', 'boom', 'bang', 'turn', 'bounce', 'go'] },
  { t: 'Throwback 2010er', e: '📱', g: [...POP, ...RAP, ...DANCE, ...RNB], era: [2010, 2019], kw: ['party', 'night', 'tonight', 'feel', 'love'] },
  { t: 'Throwback 2000er', e: '💿', g: [...POP, ...RAP, ...RNB, ...ROCK], era: [2000, 2009], kw: ['baby', 'girl', 'crazy', 'hey', 'yeah'] },
  { t: 'Österreichischer Sound', e: '🇦🇹', g: [...RAP, ...POP, 'austropop', 'schlager', 'rock'], lang: 'de', kw: ['wien', 'österreich', 'vienna', 'ham', 'oida', 'leiwand', 'ned', 'i bin', 'graz', 'vorarlberg', 'tirol'] },
  { t: 'Song für den Gänsehaut-Moment', e: '🫨', g: [], kw: ['heaven', 'himmel', 'forever', 'hallelujah', 'angel', 'rise', 'hope', 'light'] },
  { t: 'Kopfnick-Beat, null Kompromisse', e: '🗿', g: RAP, ex: true, kw: ['boom', 'bap', 'beat', 'flow', 'bars', 'cypher', 'hard', 'real'] },
  { t: 'Track, der dich zum Weinen bringt', e: '😭', g: [...POP, ...RNB, 'singer', 'piano', 'indie', ...RAP], ex: false, kw: ['cry', 'tears', 'tränen', 'goodbye', 'heaven', 'without', 'gone', 'remember', 'alone', 'lost'] },
  { t: 'Bester Song mit Pfeifen oder Glocken', e: '🔔', g: [], kw: ['whistle', 'bell', 'bells', 'pfeif', 'jingle', 'ring'] },
  { t: 'Anime-Opening-Energy', e: '⚔️', g: ['anime', 'j-pop', 'j-rock', 'soundtrack', 'rock'], lang: 'ja', kw: ['anime', 'opening', 'unravel', 'gurenka', 'blue bird', 'again', 'kaikai', 'idol', 'tokyo'] },
  { t: 'K-Pop Bühnen-Moment', e: '🇰🇷', g: ['k-pop', 'kpop', 'korean', 'pop'], lang: 'ko', kw: ['bts', 'blackpink', 'stray', 'twice', 'idol', 'fire', 'dynamite', 'kill this'] },
  { t: 'Unterschätzter Geheimtipp', e: '🕵️', g: [], kw: ['interlude', 'demo', 'session', 'b-side', 'remix', 'version'] },
];

// Ein paar Zusätze für Themen, die der Host selbst eingibt (Stichwort im Text → Profil)
const HINTS = [
  [/rap|hip.?hop|drill|trap|grime|bars/i, { g: RAP }],
  [/deutsch/i, { lang: 'de' }],
  [/franz|french|fran[cç]ais/i, { lang: 'fr' }],
  [/niederl|holl|dutch|nl\b/i, { lang: 'nl' }],
  [/spani|latin|reggaeton/i, { lang: 'es', g: ['latin', 'reggaeton', 'urbano'] }],
  [/aggress|hart|hard|aura|wut|rage/i, { ex: true, kw: ['war', 'kill', 'beast', 'rage', 'savage', 'demon', 'smoke', 'king', 'boss'] }],
  [/party|feiern|club/i, { g: DANCE, kw: ['party', 'club', 'dance', 'tonight'] }],
  [/traurig|sad|herz|liebe|love/i, { g: [...RNB, ...POP], kw: ['love', 'heart', 'herz', 'liebe', 'cry', 'tears'] }],
  [/rock|metal|punk/i, { g: ROCK }],
  [/techno|house|rave|edm/i, { g: DANCE }],
  [/pop/i, { g: POP }],
  [/r&b|rnb|soul/i, { g: RNB }],
  [/chill|lern|study|ruhig/i, { g: ['lo-fi', 'chill', 'jazz', 'r&b', 'indie'], ex: false }],
  [/(19|20)(\d)0er|(\d)0s/i, null], // Jahrzehnt, wird unten ausgewertet
];

export function themeProfile(text) {
  const known = THEMES.find(x => x.t.toLowerCase() === text.trim().toLowerCase());
  if (known) return known;
  const p = { t: text.trim(), e: '🎤', g: [], kw: [] };
  for (const [re, add] of HINTS) {
    if (!add || !re.test(text)) continue;
    if (add.g) p.g.push(...add.g);
    if (add.kw) p.kw.push(...add.kw);
    if (add.lang) p.lang = add.lang;
    if (add.ex !== undefined) p.ex = add.ex;
  }
  const dec = text.match(/(?:19|20)?(\d)0(?:er|s)\b/i);
  if (dec) {
    const d = +dec[1];
    const start = d >= 3 ? 1900 + d * 10 : 2000 + d * 10;
    p.era = [start, start + 9];
  }
  // Wörter aus dem Thema selbst als Stichwörter (ab 4 Buchstaben)
  p.kw.push(...text.toLowerCase().split(/[^a-zäöüßéèàç0-9]+/).filter(w => w.length >= 4));
  return p;
}

export function randomTheme(used = []) {
  const pool = THEMES.filter(x => !used.includes(x.t));
  const list = pool.length ? pool : THEMES;
  return list[Math.floor(Math.random() * list.length)];
}
