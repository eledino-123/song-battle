// Themen für das Song-Battle.
// g = passende Genres (Teilstrings von Apple-Music-Genres), kw = Stichwörter für Titel/Album/Artist,
// ex = explizite Songs bevorzugt (true) / vermeiden (false), era = [von, bis], lang = bevorzugte Sprache
const RAP = ['hip-hop', 'rap', 'hip hop', 'deutschrap', 'drill', 'trap', 'grime'];
const POP = ['pop'];
const DANCE = ['dance', 'electronic', 'house', 'techno', 'edm', 'elektronisch'];
const RNB = ['r&b', 'soul', 'r & b'];
const ROCK = ['rock', 'metal', 'punk', 'alternative'];

const T = (e, t, g, o = {}) => ({ e, t, g, ...o });
const DRILL = ['drill', 'rap', 'hip-hop', 'trap', 'grime'];
const STREET = ['block', 'street', 'straße', 'ghetto', 'hood', 'gang', 'cité', 'quartier', 'straat', 'barrio', 'bando'];
const MONEY = ['money', 'geld', 'cash', 'rich', 'reich', 'million', 'bank', 'gold', 'diamond', 'rolex', 'benz', 'lambo', 'para', 'ferrari', 'argent', 'oseille', 'moula', 'doekoe', 'flouz', 'bag'];
const SAD = ['heart', 'herz', 'cœur', 'hart', 'tears', 'tränen', 'larmes', 'tranen', 'alone', 'allein', 'seul', 'alleen', 'pain', 'schmerz', 'mal', 'pijn', 'lost', 'cry'];
const HARD = ['war', 'krieg', 'guerre', 'oorlog', 'kill', 'blood', 'blut', 'sang', 'bloed', 'beast', 'savage', 'rage', 'demon', 'dämon', 'smoke', 'opps', 'killer', 'animal', 'gorilla', 'loup', 'wolf'];
const NIGHT = ['night', 'nacht', 'nuit', 'midnight', 'minuit', 'moon', 'mond', 'lune', 'maan', 'late', '3am', 'dark', 'city', 'lights'];
const PARTY = ['party', 'club', 'dance', 'tonight', 'feiern', 'fête', 'feest', 'shots', 'bounce', 'turn up', 'wild'];
const LOVE = ['love', 'liebe', 'amour', 'liefde', 'baby', 'bébé', 'schatz', 'chérie', 'girl', 'meisje', 'habibi', 'mi amor'];

export const THEMES = [
  // ——— Allgemein / Vibe ———
  T('😤', 'Aggressiver Rap – maximale Aura', RAP, { ex: true, kw: [...HARD, 'boss', 'king', 'hunter', 'gang', 'brrr', 'drill', 'banger'] }),
  T('🏋️', 'Song zum Hanteln stemmen', [...RAP, ...ROCK, ...DANCE], { ex: true, kw: ['power', 'strong', 'lift', 'beast', 'stronger', 'fight', 'till i collapse', 'pump', 'gym', 'grind', 'no pain'] }),
  T('🎉', 'Erster Song auf der Party', [...DANCE, ...POP, ...RAP], { kw: PARTY }),
  T('🌃', 'Autofahrt um 3 Uhr nachts', [...RAP, ...RNB, 'electronic', 'alternative', 'synth'], { kw: [...NIGHT, 'drive', 'highway', 'neon'] }),
  T('💔', 'Herzschmerz, aber stilvoll', [...RNB, ...RAP, ...POP], { ex: false, kw: [...SAD, 'without you', 'goodbye', 'miss', 'vermiss'] }),
  T('🏖️', 'Sommer, Sonne, Strand', [...POP, ...DANCE, ...RAP, 'reggae', 'latin', 'afro', 'dancehall'], { kw: ['summer', 'sommer', 'été', 'zomer', 'sun', 'sonne', 'soleil', 'zon', 'beach', 'strand', 'plage', 'island', 'ocean', 'meer', 'mer', 'tropical', 'palmen'] }),
  T('👑', 'Bester Song aller Zeiten', [], { kw: ['legend', 'greatest', 'forever', 'classic'] }),
  T('📼', 'Old-School Hip-Hop (vor 2000)', RAP, { era: [1979, 1999], kw: ['rhyme', 'beat', 'funk', 'old school', 'juice', 'hip hop'] }),
  T('🙈', 'Song, der Fremdscham auslöst', [...POP, 'schlager', 'novelty', 'kinder', 'dance'], { ex: false, kw: ['baby', 'oh', 'la la', 'ding', 'dong', 'macarena', 'ketchup', 'gummy', 'party', 'chicken'] }),
  T('🎬', 'Main-Character-Energy', [...RAP, ...POP, 'alternative'], { kw: ['main', 'star', 'hero', 'legend', 'icon', 'boss', 'queen', 'king', 'me', 'myself'] }),
  T('😈', 'Villain-Arc Soundtrack', [...RAP, ...ROCK, 'electronic', 'phonk'], { ex: true, kw: ['villain', 'devil', 'teufel', 'diable', 'duivel', 'evil', 'dark', 'revenge', 'rache', 'vengeance', 'monster', 'demon', 'sin', 'bad', 'phonk'] }),
  T('🏎️', 'Phonk für die Drift-Szene', ['phonk', 'electronic', 'hip-hop', 'rap', 'trap'], { kw: ['phonk', 'drift', 'murder', 'memphis', 'night', 'tokyo', 'cowbell', 'close eyes'] }),
  T('💃', 'Latin-Hit zum Mitsingen', ['latin', 'reggaeton', 'urbano', 'pop latino', 'música'], { lang: 'es', kw: ['baila', 'amor', 'mami', 'corazón', 'fiesta', 'perreo', 'noche'] }),
  T('🌍', 'Afrobeats Vibe', ['afro', 'african', 'afrobeats', 'dancehall', 'world'], { kw: ['afro', 'lagos', 'vibe', 'love', 'calm down', 'essence', 'baby', 'dance'] }),
  T('🤝', 'Bester Feature-Part', [...RAP, ...RNB], { kw: ['feat', 'ft.', 'featuring', '&', 'x '] }),
  T('💸', 'Song über Geld & Erfolg', [...RAP, ...RNB], { ex: true, kw: MONEY }),
  T('🥀', 'Emotionaler Rap – geht ins Herz', RAP, { kw: ['mama', 'mutter', 'mère', 'moeder', 'mother', 'brother', 'bruder', 'frère', 'broer', ...SAD, 'remember', 'heaven', 'himmel', 'father', 'vater', 'leben', 'vie', 'leven'] }),
  T('💥', 'Song mit dem besten Beat-Drop', [...RAP, ...DANCE, 'dubstep', 'trap'], { kw: ['drop', 'bass', 'boom', 'bang', 'turn', 'bounce', 'go'] }),
  T('📱', 'Throwback 2010er', [...RAP, ...POP, ...RNB, ...DANCE], { era: [2010, 2019], kw: ['party', 'night', 'tonight', 'feel', 'love'] }),
  T('💿', 'Throwback 2000er', [...RAP, ...RNB, ...POP], { era: [2000, 2009], kw: ['baby', 'girl', 'crazy', 'hey', 'yeah'] }),
  T('🆕', 'Bester Hit der 2020er', [...RAP, ...RNB, ...POP], { era: [2020, 2030] }),
  T('🇦🇹', 'Österreichischer Sound', [...RAP, ...POP, 'austropop'], { lang: 'de', kw: ['wien', 'österreich', 'vienna', 'oida', 'leiwand', 'ned', 'i bin', 'graz', 'vorarlberg', 'tirol', 'ländle'] }),
  T('🫨', 'Song für den Gänsehaut-Moment', [], { kw: ['heaven', 'himmel', 'paradis', 'forever', 'angel', 'engel', 'ange', 'rise', 'hope', 'light'] }),
  T('🗿', 'Kopfnick-Beat, null Kompromisse', RAP, { ex: true, kw: ['boom', 'bap', 'beat', 'flow', 'bars', 'cypher', 'hard', 'real'] }),
  T('😭', 'Track, der dich zum Weinen bringt', [...RAP, ...RNB, 'piano'], { ex: false, kw: [...SAD, 'goodbye', 'heaven', 'without', 'gone', 'remember'] }),
  T('🔔', 'Bester Song mit Pfeifen oder Glocken', [], { kw: ['whistle', 'bell', 'bells', 'pfeif', 'jingle', 'ring'] }),
  T('🕵️', 'Unterschätzter Geheimtipp', [], { kw: ['interlude', 'demo', 'session', 'b-side', 'remix', 'version'] }),
  T('🥊', 'Einlaufmusik für einen Boxkampf', [...RAP, ...ROCK], { ex: true, kw: [...HARD, 'fight', 'champion', 'warrior', 'krieger', 'guerrier', 'strijder', 'ring', 'knockout', 'round'] }),
  T('⚽', 'Kabine vor dem Finale', [...RAP, ...DANCE], { kw: ['win', 'champion', 'victory', 'sieg', 'victoire', 'winnen', 'go', 'team', 'together', 'ready', 'final'] }),
  T('🚪', 'Du betrittst den Raum – alle drehen sich um', [...RAP, ...RNB], { ex: true, kw: ['entrance', 'boss', 'king', 'icon', 'aura', 'drip', 'flex', 'shine', 'star', 'vip'] }),
  T('💨', 'Shisha-Lounge-Vibe', [...RAP, ...RNB, 'afro'], { kw: ['shisha', 'chicha', 'lounge', 'smoke', 'rauch', 'fumée', 'rook', 'chill', 'habibi', 'nacht', 'night', 'vibe'] }),
  T('🔊', 'Fenster runter, Bass hoch', [...RAP, 'phonk', ...DANCE], { ex: true, kw: ['bass', 'boom', 'car', 'auto', 'whip', 'loud', 'bang', 'trunk', '808'] }),
  T('🚗', 'Rap über Autos', RAP, { ex: true, kw: ['benz', 'mercedes', 'amg', 'bmw', 'audi', 'rs', 'lambo', 'ferrari', 'porsche', 'maybach', 'g-wagon', 'cabrio', 'auto', 'car', 'voiture', 'whip', 'tesla', 'urus'] }),
  T('🍾', 'Freitagabend vorglühen', [...RAP, ...DANCE, ...POP], { kw: [...PARTY, 'friday', 'freitag', 'vendredi', 'vrijdag', 'weekend', 'drink'] }),
  T('🌅', 'Heimweg um 5 Uhr morgens', [...RAP, ...RNB, 'electronic'], { kw: [...NIGHT, 'morning', 'morgen', 'matin', 'ochtend', 'sunrise', 'home', 'heim', 'maison', 'naar huis'] }),
  T('🧑‍🤝‍🧑', 'Hymne für die Jungs', RAP, { kw: ['brothers', 'brüder', 'frères', 'broers', 'gang', 'squad', 'crew', 'team', 'family', 'familie', 'famille', 'akhi', 'bro', 'jungs', 'mannen'] }),
  T('🤞', 'Rap über Loyalität', RAP, { kw: ['loyal', 'loyalty', 'loyalität', 'loyauté', 'trust', 'vertrauen', 'confiance', 'real', 'ride or die', 'brother', 'bruder', 'frère'] }),
  T('🐍', 'Song gegen Fake-Friends', [...RAP, ...RNB], { ex: true, kw: ['fake', 'snake', 'schlange', 'serpent', 'slang', 'traitor', 'verräter', 'traître', 'judas', 'hater', 'neid', 'jaloux', 'jaloers', 'envy'] }),
  T('⛏️', 'Hustle & Grind – von unten nach oben', RAP, { kw: ['hustle', 'grind', 'started from', 'bottom', 'top', 'unten', 'oben', 'bas', 'haut', 'work', 'arbeit', 'boulot', 'dream', 'traum', 'rêve', 'droom', 'success', 'erfolg'] }),
  T('🧒', 'Rap über die Kindheit', RAP, { kw: ['kindheit', 'enfance', 'jeugd', 'childhood', 'kid', 'kind', 'enfant', 'jung', 'young', 'petit', 'klein', 'remember', 'damals', 'souvenir', 'school', 'schule', 'école'] }),
  T('🔁', 'Song, der bei dir auf Repeat läuft', [], { kw: [] }),
  T('🎞️', 'Song für einen Film-Trailer', [...RAP, 'soundtrack', 'electronic', 'alternative'], { kw: ['rise', 'legend', 'war', 'dark', 'hero', 'fall', 'epic', 'power', 'end'] }),
  T('🕴️', 'Soundtrack für einen Mafia-Film', RAP, { ex: true, kw: ['mafia', 'don', 'boss', 'capo', 'scarface', 'godfather', 'pate', 'parrain', 'cartel', 'kartell', 'narcos', 'escobar', 'montana', 'tony', 'gangster', 'cosa nostra'] }),
  T('🎮', 'Endboss-Kampf im Videospiel', [...RAP, 'phonk', 'electronic', ...ROCK], { ex: true, kw: [...HARD, 'boss', 'final', 'level', 'game', 'over', 'power', 'demon'] }),
  T('🎹', 'Bester Sample-Flip', [...RAP, ...RNB], { kw: ['sample', 'remix', 'flip', 'classic', 'soul'] }),
  T('🌧️', 'Regen am Fenster – Melancholie pur', [...RAP, ...RNB, 'piano'], { ex: false, kw: ['rain', 'regen', 'pluie', 'grey', 'grau', 'gris', 'grijs', 'alone', 'allein', 'seul', 'alleen', 'cold', 'kalt', 'froid', 'koud', ...SAD] }),
  T('🔥', 'Comeback nach einer schweren Zeit', RAP, { kw: ['back', 'zurück', 'retour', 'terug', 'comeback', 'rise', 'phoenix', 'again', 'wieder', 'encore', 'weer', 'stronger', 'survive'] }),
  T('🙄', 'Song über die Ex – komplett unbeeindruckt', [...RAP, ...RNB, ...POP], { kw: ['ex', 'bye', 'goodbye', 'over', 'vorbei', 'fini', 'voorbij', 'without you', 'ohne dich', 'sans toi', 'zonder jou', 'next', 'thank u'] }),
  T('🎤', 'Song, bei dem jeder die Hook kennt', [...RAP, ...POP, ...RNB], { kw: ['hey', 'oh', 'yeah', 'na na', 'la la'] }),
  T('⚡', 'Der schnellste Rap-Part', RAP, { kw: ['fast', 'speed', 'schnell', 'vite', 'snel', 'rap god', 'flow', 'double', 'machine', 'gun'] }),
  T('😮‍💨', 'Kranker Flow – mühelos', RAP, { kw: ['flow', 'wave', 'smooth', 'easy', 'drip', 'ice', 'glide'] }),
  T('👀', 'Rap gegen Neider', RAP, { ex: true, kw: ['hater', 'neid', 'neider', 'jaloux', 'jaloers', 'envy', 'talk', 'reden', 'parler', 'praten', 'watching', 'eyes'] }),
  T('🎧', 'Der krasseste Beat', [...RAP, 'phonk', 'electronic'], { kw: ['beat', 'bass', '808', 'drum', 'bounce', 'instrumental'] }),
  T('📈', 'TikTok-Hit, der eigentlich gut ist', [...RAP, ...POP, ...RNB, ...DANCE], { era: [2019, 2030], kw: ['viral', 'trend', 'dance', 'baby', 'oh'] }),
  T('✈️', 'Urlaub in der Heimat – Sommer, Familie, Hochzeit', [...RAP, 'afro', 'world', 'arab', 'turk', 'balkan', ...DANCE], { kw: ['heimat', 'bled', 'memleket', 'summer', 'sommer', 'été', 'habibi', 'wedding', 'hochzeit', 'mariage', 'bruiloft', 'family', 'familie'] }),
  T('🌙', 'Mitternachts-Gedanken', [...RAP, ...RNB], { ex: false, kw: [...NIGHT, 'thoughts', 'gedanken', 'pensées', 'gedachten', 'mind', 'kopf', 'tête', 'hoofd', 'sleep', 'schlaf', 'dream'] }),
  T('🦁', 'Song mit maximaler Alpha-Energie', RAP, { ex: true, kw: ['lion', 'löwe', 'leeuw', 'alpha', 'king', 'boss', 'wolf', 'loup', 'beast', 'top', 'number one', 'nummer eins'] }),
  T('💍', 'Rap-Lovesong, der wirklich ankommt', [...RAP, ...RNB], { ex: false, kw: LOVE }),
  T('🏆', 'Siegessong nach dem Sieg', [...RAP, ...DANCE], { kw: ['win', 'winner', 'champion', 'sieg', 'victoire', 'winnen', 'top', 'number one', 'celebrate', 'feiern'] }),

  // ——— Deutschrap ———
  T('🇩🇪', 'Deutschrap-Klassiker', RAP, { lang: 'de', era: [1995, 2014], kw: ['deutsch', 'mein', 'block', 'straße', 'leben', 'chabos', 'babos', 'jung'] }),
  T('🏚️', 'Deutscher Straßenrap aus dem Block', RAP, { lang: 'de', ex: true, kw: [...STREET, 'block', 'viertel', 'kiez', 'para', 'jibbit', 'ticken', 'cops', 'bullen'] }),
  T('🎙️', 'Deutschrap-Hit, den jeder mitrappt', RAP, { lang: 'de', kw: ['ich', 'mein', 'dein', 'alles', 'nie', 'immer'] }),
  T('📖', 'Bester Deutschrap-Storytelling-Track', RAP, { lang: 'de', kw: ['geschichte', 'story', 'damals', 'brief', 'tagebuch', 'leben', 'tag', 'nacht'] }),
  T('🧠', 'Deutschrap, der zum Nachdenken bringt', RAP, { lang: 'de', ex: false, kw: ['gedanken', 'warum', 'leben', 'welt', 'zeit', 'gott', 'wahrheit', 'frage', 'mensch'] }),
  T('🐻', 'Berliner Straßenrap', RAP, { lang: 'de', ex: true, kw: ['berlin', 'kreuzberg', 'neukölln', 'wedding', 'kotti', 'hauptstadt', 'spree', 'ost', 'west'] }),
  T('🏙️', 'Frankfurter Rap mit Offenbach-Energie', RAP, { lang: 'de', ex: true, kw: ['frankfurt', 'offenbach', 'ffm', 'mainhattan', 'babo', 'chabo', 'azzlack', '069'] }),
  T('⚓', 'Hamburger Rap-Vibe', RAP, { lang: 'de', kw: ['hamburg', 'hafen', 'kiez', 'reeperbahn', 'elbe', 'st. pauli', 'altona'] }),
  T('🛢️', 'Pott-Rap aus dem Ruhrgebiet', RAP, { lang: 'de', kw: ['pott', 'ruhr', 'essen', 'dortmund', 'gelsenkirchen', 'bochum', 'duisburg', 'malocher'] }),
  T('💊', 'Deutscher Gangsta-Rap der 2000er', RAP, { lang: 'de', ex: true, era: [2000, 2012], kw: ['gangster', 'ghetto', 'block', 'straße', 'sido', 'aggro', 'ersguterjunge', 'maske'] }),
  T('🌊', 'Neue Welle Deutschrap (ab 2020)', RAP, { lang: 'de', era: [2020, 2030], kw: ['wave', 'drip', 'baby', 'nacht', 'stadt'] }),
  T('❤️‍🔥', 'Deutschrap-Lovesong', [...RAP, ...RNB], { lang: 'de', ex: false, kw: ['liebe', 'herz', 'baby', 'schatz', 'dich', 'du', 'wir', 'zusammen', 'für immer'] }),
  T('☁️', 'Cloud-Rap auf Deutsch', RAP, { lang: 'de', kw: ['cloud', 'wolke', 'sky', 'high', 'dream', 'traum', 'space', 'vibe', 'lila'] }),
  T('🔪', 'Bester Disstrack', RAP, { ex: true, kw: ['diss', 'beef', 'antwort', 'response', 'reply', 'ether', 'takeover', 'cold', 'kill', 'rip'] }),
  T('👩‍👦', 'Rap über Mama', RAP, { kw: ['mama', 'mutter', 'mom', 'mother', 'maman', 'mère', 'moeder', 'anne', 'yemma', 'mum', 'majka'] }),
  T('🥇', 'Punchline-Feuerwerk', RAP, { ex: true, kw: ['bars', 'punch', 'battle', 'jbb', 'cypher', 'freestyle', 'king'] }),
  T('🤖', 'Autotune-Hit aus Deutschland', [...RAP, ...POP], { lang: 'de', era: [2015, 2030], kw: ['baby', 'nacht', 'mond', 'drip', 'para', 'habibi', 'jaja'] }),
  T('🌞', 'Deutschrap-Sommerhit', [...RAP, ...POP, 'afro'], { lang: 'de', kw: ['sommer', 'sonne', 'strand', 'palmen', 'cabrio', 'sonnenbrille', 'meer', 'urlaub'] }),
  T('🥶', 'Deutschrap-Drill', DRILL, { lang: 'de', ex: true, kw: ['drill', 'opps', 'slide', 'ice', 'kalt', 'block'] }),
  T('🇨🇭', 'Schweizer Rap', RAP, { lang: 'de', kw: ['zürich', 'bern', 'basel', 'schwiiz', 'schweiz', 'luzern', 'züri'] }),
  T('🚔', 'Song über Cops & Justiz', RAP, { ex: true, kw: ['cops', 'bullen', 'police', 'polizei', 'politie', 'flics', 'keufs', 'knast', 'zelle', 'prison', 'gevangenis', 'richter', 'judge', 'justiz', 'handschellen'] }),
  T('🗡️', 'Härtester erster Satz in einem Song', RAP, { ex: true, kw: ['intro', 'first', 'erste', 'start'] }),
  T('🎧', 'Rap-Hit, den der ganze Club grölt', [...RAP, ...DANCE], { kw: PARTY }),
  T('🏟️', 'Deutschrap für die große Bühne', RAP, { lang: 'de', kw: ['arena', 'bühne', 'stadion', 'live', 'tour', 'hymne', 'legende'] }),

  // ——— Französisch ———
  T('🇫🇷', 'Französischer Rap mit Gänsehaut', RAP, { lang: 'fr', kw: ['rue', 'vie', 'ma', 'mon', 'nous', 'je', 'la', 'le', 'bâtiment', 'quartier', 'loi'] }),
  T('🏢', 'Rap français: Banlieue-Banger', RAP, { lang: 'fr', ex: true, kw: [...STREET, 'banlieue', 'cité', 'tieks', 'bâtiment', 'hall', 'binks', 'tess', 'zone', '93', '92', '94'] }),
  T('🧊', 'Französischer Drill', DRILL, { lang: 'fr', ex: true, kw: ['drill', 'opps', 'glock', 'froid', 'bendo', 'gang'] }),
  T('☀️', 'Rap aus Marseille', RAP, { lang: 'fr', kw: ['marseille', 'mars', '13', 'quartier nord', 'om', 'vieux-port', 'la plaine', 'jul', 'sch', 'soleil'] }),
  T('🇧🇪', 'Rap aus Brüssel & Belgien', RAP, { lang: 'fr', kw: ['bruxelles', 'brussel', 'belgique', 'belge', 'liège', 'charleroi', 'molenbeek', 'anvers'] }),
  T('🥹', 'Französischer Rap über den Schmerz', RAP, { lang: 'fr', ex: false, kw: ['mal', 'larmes', 'cœur', 'douleur', 'seul', 'mama', 'maman', 'vie', 'souvenir', 'ciel'] }),
  T('🌴', 'Afro-Trap à la française', [...RAP, 'afro'], { lang: 'fr', kw: ['afro', 'bouger', 'danse', 'mi gna', 'tchoin', 'chéri', 'bébé', 'ambiance'] }),
  T('📀', 'Französischer Rap-Klassiker (vor 2010)', RAP, { lang: 'fr', era: [1990, 2009], kw: ['rue', 'quartier', 'vie', 'nous', 'demain', 'hier'] }),
  T('🍹', 'Französischer Sommerhit', [...RAP, ...POP, 'afro'], { lang: 'fr', kw: ['été', 'soleil', 'plage', 'mer', 'vacances', 'bled', 'chérie', 'danse'] }),
  T('🚘', 'Rap français fürs Autofahren', RAP, { lang: 'fr', kw: ['nuit', 'route', 'autoroute', 'voiture', 'gamos', 'bolide', 'vitesse', 'loin', 'ville'] }),
  T('💋', 'Französischer Liebessong', [...RAP, ...RNB], { lang: 'fr', ex: false, kw: ['amour', 'chérie', 'bébé', 'cœur', 'toi', 'elle', 'love', 'aime', 'je t’aime'] }),
  T('🎶', 'Bester Refrain auf Französisch', [...RAP, ...POP, ...RNB], { lang: 'fr', kw: ['oh', 'la', 'na', 'yeah'] }),
  T('💶', 'Französischer Gangsta-Rap', RAP, { lang: 'fr', ex: true, kw: ['oseille', 'argent', 'billets', 'kalash', 'gang', 'binks', 'plata', 'four', 'charbon', 'guetteur'] }),
  T('🦁', 'Französischer Rap mit Ego-Energie', RAP, { lang: 'fr', ex: true, kw: ['roi', 'king', 'boss', 'tony', 'montana', 'lion', 'loup', 'empire', 'trône'] }),

  // ——— Niederländisch ———
  T('🇳🇱', 'Niederländischer Banger', [...RAP, ...DANCE], { lang: 'nl', kw: ['mijn', 'jij', 'wij', 'niet', 'met', 'ik', 'je', 'van', 'het', 'een', 'op', 'straat'] }),
  T('🧊', 'Dutch Drill', DRILL, { lang: 'nl', ex: true, kw: ['drill', 'opps', 'mattie', 'skeng', 'blok', 'buurt', 'koud', 'slide'] }),
  T('🗣️', 'Straattaal-Klassiker', RAP, { lang: 'nl', kw: ['mattie', 'doekoe', 'osso', 'waggi', 'scotoe', 'patta', 'fissa', 'wallah', 'bro', 'ewa', 'broer'] }),
  T('🌉', 'Rap aus Rotterdam', RAP, { lang: 'nl', kw: ['rotterdam', '010', 'zuid', 'feyenoord', 'maas', 'kaap', 'rotjeknor'] }),
  T('🚲', 'Rap aus Amsterdam', RAP, { lang: 'nl', kw: ['amsterdam', '020', 'mokum', 'west', 'nieuw-west', 'bijlmer', 'zuidoost', 'damrak'] }),
  T('🏝️', 'Nederlandse Zomerhit', [...RAP, ...POP, ...DANCE, 'afro'], { lang: 'nl', kw: ['zomer', 'zon', 'strand', 'feest', 'dansen', 'vakantie', 'terras'] }),
  T('🌹', 'Niederländischer Liebessong', [...RAP, ...RNB, ...POP], { lang: 'nl', ex: false, kw: ['liefde', 'schat', 'hart', 'meisje', 'jij', 'samen', 'altijd', 'mis', 'baby'] }),
  T('🇧🇪', 'Rap aus Antwerpen & Flandern', RAP, { lang: 'nl', kw: ['antwerpen', '020', 'gent', 'brussel', 'vlaanderen', 'belgië', 'stad'] }),
  T('🌙', 'Mocro-Vibes', [...RAP, 'arab', 'afro'], { lang: 'nl', kw: ['mocro', 'habibi', 'wallah', 'marokko', 'bled', 'zina', 'ewa', 'sahbi', 'mama'] }),
  T('📟', 'Nederhop-Klassiker', RAP, { lang: 'nl', era: [1995, 2013], kw: ['nederhop', 'straat', 'mijn', 'wij', 'leven', 'stad'] }),
  T('🕺', 'Dutch Afroswing zum Abgehen', [...RAP, 'afro', 'dancehall'], { lang: 'nl', kw: ['dansen', 'beweeg', 'shake', 'wine', 'bounce', 'baby', 'mami', 'feest'] }),
  T('🍻', 'Holländischer Party-Track', [...DANCE, ...RAP, ...POP], { lang: 'nl', kw: ['feest', 'party', 'kroeg', 'zuipen', 'springen', 'dansen', 'gas', 'los'] }),
  T('🧢', 'Niederländischer Rap über Geld', RAP, { lang: 'nl', ex: true, kw: ['doekoe', 'geld', 'money', 'cash', 'rijk', 'paper', 'stapel', 'rolex', 'benz'] }),

  // ——— Englisch / US / UK ———
  T('🥶', 'UK Drill – kälter geht nicht', DRILL, { lang: 'en', ex: true, kw: ['drill', 'ldn', 'london', 'opps', 'ice', 'cold', 'smoke', 'mask', 'slide'] }),
  T('🌴', 'Westcoast-Vibe', RAP, { lang: 'en', kw: ['california', 'cali', 'la', 'compton', 'west', 'lowrider', 'g-funk', 'sunset', 'hollywood', 'long beach'] }),
  T('🗽', 'Eastcoast Boom-Bap', RAP, { lang: 'en', era: [1988, 2005], kw: ['new york', 'ny', 'brooklyn', 'queens', 'bronx', 'harlem', 'east', 'boom bap', 'rhyme'] }),
  T('🍑', 'Atlanta Trap', ['trap', 'rap', 'hip-hop'], { lang: 'en', ex: true, kw: ['atlanta', 'atl', 'trap', 'bando', 'migo', 'drip', 'skrrt', 'mask off', 'freaky'] }),
  T('🌬️', 'Chicago Drill', DRILL, { lang: 'en', ex: true, kw: ['chicago', 'chiraq', 'drill', 'opps', 'love sosa', 'bang', 'o-block'] }),
  T('🗽', 'New York Drill', DRILL, { lang: 'en', ex: true, kw: ['brooklyn', 'bronx', 'ny', 'drill', 'woo', 'opps', 'dior', 'gang', 'bronx'] }),
  T('🇬🇧', 'UK Rap & Afroswing', [...RAP, 'afro', 'grime'], { lang: 'en', kw: ['london', 'uk', 'mandem', 'gyal', 'ting', 'peng', 'vibes', 'bruv'] }),
  T('⚡', 'Grime mit voller Energie', ['grime', 'rap', 'hip-hop', 'electronic'], { lang: 'en', ex: true, kw: ['grime', 'mic', 'shutdown', 'man', 'skeng', 'war', 'pull up'] }),
  T('🍸', 'US-Hip-Hop-Clubhit der 2000er', [...RAP, ...RNB], { lang: 'en', era: [2000, 2010], kw: ['club', 'shorty', 'low', 'bounce', 'party', 'drop', 'yeah', 'get low'] }),
  T('🎻', 'Epischer Rap mit Orchester', RAP, { kw: ['epic', 'symphony', 'orchestra', 'violin', 'kingdom', 'empire', 'legend', 'requiem'] }),
  T('🌌', 'R&B für die Late Night', RNB, { kw: [...NIGHT, 'body', 'slow', 'feel', 'vibe'] }),
  T('🏙️', 'Rap über das Nachtleben in der Großstadt', [...RAP, ...RNB], { kw: [...NIGHT, 'city', 'stadt', 'ville', 'stad', 'club', 'streets', 'lights'] }),

  // ——— Fremdsprachen ———
  T('🇷🇺', 'Russischer Rap', [...RAP, 'russian', 'phonk'], { lang: 'ru', kw: [] }),
  T('🪆', 'Russian Phonk & Trap', ['phonk', 'trap', 'rap', 'electronic'], { lang: 'ru', kw: ['phonk', 'drift', 'russian'] }),
  T('🇹🇷', 'Türkischer Rap', RAP, { lang: 'tr', kw: ['istanbul', 'ankara', 'izmir', 'kanka', 'abi', 'para', 'sokak', 'mahalle', 'gece', 'hayat'] }),
  T('🧿', 'Türkischer Song für die Hochzeit', [...POP, ...DANCE, 'turk', 'world'], { lang: 'tr', kw: ['düğün', 'halay', 'oyna', 'gel', 'aşk', 'sevgilim', 'yar'] }),
  T('🕌', 'Arabischer Rap', [...RAP, 'arab', 'world'], { lang: 'ar', kw: ['habibi', 'yalla', 'wallah', 'cairo', 'casablanca', 'beirut', 'alger', 'tunis'] }),
  T('🇲🇦', 'Maghreb-Vibes: Raï & Rap', [...RAP, 'raï', 'arab', 'world', 'afro'], { kw: ['raï', 'rai', 'bled', 'maroc', 'algérie', 'dz', 'tunis', 'habibi', 'zina', 'mama', 'galbi'] }),
  T('🇧🇦', 'Balkan-Rap & Ex-Yu-Trap', [...RAP, 'balkan', 'world'], { lang: 'bs', kw: ['beograd', 'zagreb', 'sarajevo', 'balkan', 'brate', 'pare', 'grad', 'kafana'] }),
  T('🦅', 'Albanischer Rap', [...RAP, 'albanian', 'world'], { lang: 'sq', kw: ['shqip', 'kosovo', 'tirana', 'prishtina', 'vlla', 'zemër', 'lekë'] }),
  T('🇵🇱', 'Polnischer Rap', RAP, { lang: 'pl', kw: ['warszawa', 'kraków', 'blok', 'ziomek', 'hajs', 'życie', 'ulica'] }),
  T('🇮🇹', 'Italienischer Rap & Trap', [...RAP, 'italian'], { lang: 'it', kw: ['milano', 'roma', 'napoli', 'soldi', 'strada', 'fratm', 'quartiere', 'vita', 'amore'] }),
  T('🇪🇸', 'Spanischer Rap & Latin-Trap', [...RAP, 'latin', 'urbano', 'reggaeton'], { lang: 'es', ex: true, kw: ['barrio', 'calle', 'plata', 'dinero', 'flow', 'bichota', 'mami', 'perreo', 'trap'] }),
  T('🇧🇷', 'Brasilianischer Funk', ['funk', 'baile', 'brazil', 'latin', 'world', 'dance'], { lang: 'pt', kw: ['funk', 'baile', 'favela', 'rio', 'mtg', 'montagem', 'tropa', 'vai'] }),
  T('🇬🇷', 'Griechischer Rap & Trap', [...RAP, 'greek', 'world'], { lang: 'el', kw: ['athens', 'αθήνα', 'trap', 'drill'] }),
  T('🌐', 'Song in einer Sprache, die keiner versteht – aber alle fühlen', [], { kw: [] }),
  T('🗺️', 'Bester Song, weder Deutsch noch Englisch', [...RAP, 'world', 'latin', 'afro'], { kw: [] }),
];

// ——— Pop & TikTok: englischer Pop, Mainstream-R&B, Drake/Bieber/Ariana-Vibes (eigenes Themen-Paket) ———
const P = (e, t, g, d, o = {}) => ({ e, t, g, d, pack: 'pop', lang: 'en', ...o });
const MAIN = [...POP, ...RNB, ...DANCE, 'hip-hop', 'rap'];
const SOFT = [...POP, ...RNB, 'singer', 'acoustic', 'indie'];
const STARS = ['drake', 'bieber', 'ariana', 'grande', 'weeknd', 'taylor', 'swift', 'dua lipa', 'billie', 'eilish', 'olivia', 'rodrigo', 'sabrina', 'carpenter', 'harry styles', 'ed sheeran', 'doja', 'sza', 'bruno mars', 'rihanna', 'selena', 'miley', 'post malone', 'shawn mendes', 'charli', 'chappell', 'tate mcrae', 'lady gaga', 'beyoncé', 'beyonce', 'travis scott', 'future', 'lil nas', 'khalid', 'camila'];
export const POP_THEMES = [
  P('📱', 'Der größte TikTok-Hit', [...POP, ...DANCE, ...RNB, 'hip-hop'], 'Der Sound, der gerade (oder zuletzt) auf jeder For-You-Page lief.', { era: [2019, 2030], kw: ['viral', 'trend', 'dance', 'baby', 'oh', 'yeah'], lang: undefined }),
  P('💃', 'TikTok-Dance-Challenge', [...POP, ...DANCE, 'hip-hop', 'afro'], 'Ein Song, zu dem alle dieselbe Choreo nachgetanzt haben.', { era: [2018, 2030], kw: ['dance', 'move', 'body', 'shake', 'step', 'bounce', 'say so', 'renegade', 'wiggle'], lang: undefined }),
  P('🦉', 'Drake-Vibe: nachts, nachdenklich, Toronto', [...RNB, 'hip-hop', 'rap', ...POP], 'Melodisch, ein bisschen traurig, ein bisschen Flex. So wie ein typischer Drake-Song.', { kw: ['drake', 'night', 'feel', 'hotline', 'started', 'god', 'toronto', '6', 'ex', 'call', 'passion'] }),
  P('🎤', 'Ariana-Energie: hohe Töne, viel Attitude', [...POP, ...RNB], 'Große Stimme, Pferdeschwanz-Energie und Pop mit R&B-Einschlag.', { ex: false, kw: ['ariana', 'thank u', 'next', '7 rings', 'positions', 'side', 'god', 'yes', 'baby', 'boyfriend'] }),
  P('💜', 'Justin-Bieber-Ära', [...POP, ...RNB, ...DANCE], 'Von „Baby“ bis „Peaches“: ein Song, der nach Bieber klingt oder von ihm ist.', { ex: false, kw: ['bieber', 'baby', 'sorry', 'love yourself', 'peaches', 'ghost', 'stay', 'yummy', 'mean'] }),
  P('🌟', 'Der Song, den jeder Popstar beneidet', MAIN, 'Ein Welthit, bei dem jeder denkt: „Den hätte ich gern geschrieben.“', { kw: [...STARS, 'love', 'baby'] }),
  P('🎶', 'Ohrwurm, der nie wieder rausgeht', [...POP, ...DANCE], 'Einmal gehört und tagelang im Kopf. Der eingängigste Refrain gewinnt.', { ex: false, kw: ['oh', 'na na', 'la la', 'hey', 'baby', 'yeah', 'ooh'] }),
  P('💔', 'Breakup-Song zum Mitschreien', [...POP, ...RNB, 'alternative'], 'Trennungsschmerz, aber so, dass man im Auto lauthals mitsingt.', { ex: false, kw: [...SAD, 'drivers', 'license', 'without you', 'goodbye', 'ex', 'over', 'traitor', 'happier', 'someone'] }),
  P('💅', 'Selbstbewusst nach der Trennung', [...POP, ...RNB, ...DANCE], 'Ex? Wer? Ein Song über Selbstliebe und Weiterziehen.', { ex: false, kw: ['flowers', 'thank u', 'next', 'new rules', 'myself', 'better', 'single', 'bye', 'queen'] }),
  P('🌸', 'Sommerhit mit Strand-Gefühl', [...POP, ...DANCE, 'latin', 'afro', 'reggae'], 'Leicht, warm, gute Laune: der Song für Sonnenuntergang und Cocktails.', { kw: ['summer', 'sun', 'beach', 'island', 'paradise', 'tropical', 'watermelon', 'sugar', 'holiday'] }),
  P('🪩', 'Club-Pop zum Durchtanzen', [...POP, ...DANCE], 'Discokugel, Bass, alle Arme hoch: Pop, der für die Tanzfläche gemacht ist.', { kw: [...PARTY, 'levitating', 'disco', 'dance', 'floor', 'tonight', 'lights'] }),
  P('🌙', 'Sad-Girl/Sad-Boy-Hour', [...SOFT, 'alternative'], 'Leise, verletzlich, Kopfhörer auf. Für die Nacht, wenn man zu viel nachdenkt.', { ex: false, kw: [...SAD, 'night', 'lonely', 'blue', 'sad', 'cry', 'tired', 'happier'] }),
  P('🎸', 'Pop-Punk-Revival', ['pop', 'punk', 'rock', 'alternative'], 'Gitarren, Teenie-Drama und Wut im Bauch: Pop mit Punk-Attitude.', { kw: ['good 4 u', 'misery', 'bad', 'sour', 'angry', 'jealous', 'brutal', 'rock'] }),
  P('✨', 'Main-Character-Moment im Alltag', [...POP, ...RNB, 'indie'], 'Der Song, bei dem du dich auf dem Weg zum Bäcker wie im Musikvideo fühlst.', { kw: ['star', 'main', 'golden', 'shine', 'dream', 'life', 'golden hour', 'sunflower'] }),
  P('👑', 'Diva-Moment mit großer Stimme', [...POP, ...RNB, 'soul'], 'Eine Stimme, die den Raum füllt: Power-Vocals, die Gänsehaut machen.', { ex: false, kw: ['beyonce', 'beyoncé', 'adele', 'ariana', 'whitney', 'hello', 'halo', 'listen', 'rise', 'easy on me'] }),
  P('🎹', 'Pop-Ballade am Klavier', [...SOFT, 'piano'], 'Nur Stimme und Klavier, und trotzdem geht es tief.', { ex: false, kw: ['piano', 'someone like you', 'perfect', 'all of me', 'say something', 'love', 'heart', 'lose'] }),
  P('🔥', 'Hip-Hop-Hit, den auch deine Mama kennt', ['hip-hop', 'rap', ...RNB, ...POP], 'Rap, aber Mainstream: ein Chart-Hit, den wirklich jeder schon gehört hat.', { kw: ['drake', 'travis', 'post malone', 'sunflower', 'gods plan', 'sicko', 'rockstar', 'old town', 'hotline', 'one dance'] }),
  P('🕺', 'Song mit dem besten Musikvideo', MAIN, 'Ein Song, dessen Video man sofort vor Augen hat.', { kw: ['video', 'thriller', 'gangnam', 'bad guy', 'blinding', 'shake', 'dance'] }),
  P('🌃', 'Synthwave-Pop wie aus den 80ern', [...POP, 'synth', 'electronic', ...DANCE], 'Neonlichter und Retro-Synthesizer: moderner Pop mit 80er-Sound.', { kw: ['blinding lights', 'neon', 'night', 'drive', 'lights', 'midnight', 'save your tears', 'electric'] }),
  P('💌', 'Verliebt-Song: Schmetterlinge im Bauch', [...POP, ...RNB], 'Frisch verliebt, alles ist rosa. Der süßeste Lovesong gewinnt.', { ex: false, kw: [...LOVE, 'crush', 'kiss', 'butterflies', 'lover', 'perfect', 'adore'] }),
  P('🚗', 'Roadtrip-Singalong', [...POP, ...DANCE, 'indie', 'rock'], 'Fenster runter, Freunde im Auto, alle singen mit.', { kw: ['drive', 'road', 'car', 'ride', 'highway', 'summer', 'go', 'run', 'free'] }),
  P('🏋️', 'Pop-Song fürs Workout', [...POP, ...DANCE, 'hip-hop'], 'Schnell, motivierend, Energie pur: Pop, der dich durchs Training zieht.', { kw: ['stronger', 'power', 'run', 'fight', 'work', 'unstoppable', 'titanium', 'go', 'higher'] }),
  P('🎄', 'Song, der jeden Winter zurückkommt', [...POP, ...RNB, 'holiday', 'christmas'], 'Kälte, Lichter, Gemütlichkeit: Winter- oder Weihnachts-Pop.', { kw: ['christmas', 'winter', 'snow', 'santa', 'december', 'holiday', 'cold', 'mistletoe'] }),
  P('📼', 'Pop-Klassiker der 2000er', [...POP, ...RNB, ...DANCE], 'Britney, Usher, Black Eyed Peas: der beste Pop-Hit aus den 2000ern.', { era: [2000, 2009], kw: ['baby', 'toxic', 'umbrella', 'yeah', 'crazy', 'hey', 'party', 'feeling'] }),
  P('📀', 'Pop-Hit der 2010er', [...POP, ...RNB, ...DANCE], 'Die goldene Ära von One Direction, Rihanna und Ed Sheeran.', { era: [2010, 2019], kw: ['love', 'night', 'tonight', 'shape', 'happy', 'party', 'girl'] }),
  P('🆕', 'Bester Pop-Song der 2020er', [...POP, ...RNB, ...DANCE], 'Ein Hit aus den letzten Jahren, der bleiben wird.', { era: [2020, 2030] }),
  P('🤝', 'Bestes Pop-Feature', MAIN, 'Zwei Stars auf einem Song: das beste Duett oder Feature.', { kw: ['feat', 'ft.', 'with', '&', ' x '] }),
  P('😈', 'Bad-Girl/Bad-Boy-Pop', [...POP, ...RNB, 'hip-hop'], 'Pop mit Ecken und Kanten: frech, sexy, ein bisschen gefährlich.', { kw: ['bad', 'guy', 'villain', 'dangerous', 'toxic', 'wicked', 'devil', 'liar', 'sin'] }),
  P('🛁', 'Self-Care-Sonntag', [...SOFT, 'r&b', 'lo-fi'], 'Gesichtsmaske, Kerzen, Ruhe: entspannter Pop oder R&B.', { ex: false, kw: ['calm', 'slow', 'easy', 'sunday', 'peace', 'golden', 'chill', 'soft', 'self'] }),
  P('🎓', 'Song, der dich an die Schulzeit erinnert', [...POP, ...RNB, ...DANCE, 'hip-hop'], 'Hast du auf dem Pausenhof oder bei Klassenfahrten rauf und runter gehört.', { era: [2008, 2022], kw: ['school', 'young', 'summer', 'party', 'remember', 'forever', 'teenage'] }),
  P('🌈', 'Gute-Laune-Song, der jeden Tag rettet', [...POP, ...DANCE, 'funk'], 'Unmöglich, dabei schlechte Laune zu haben.', { ex: false, kw: ['happy', 'good', 'sunshine', 'feeling', 'smile', 'shake', 'uptown', 'dance', 'can\'t stop'] }),
  P('🧊', 'Cooler R&B-Groove', [...RNB, ...POP], 'Smooth, lässig, ein Hauch Sexy: moderner R&B wie SZA oder The Weeknd.', { kw: ['sza', 'weeknd', 'kill bill', 'snooze', 'earned', 'smooth', 'slow', 'body', 'night'] }),
  P('🎆', 'Stadion-Hymne zum Mitsingen', [...POP, 'rock', ...DANCE], 'Tausende Leute singen mit: Pop für die ganz große Bühne.', { kw: ['we', 'together', 'forever', 'fireworks', 'firework', 'believer', 'thunder', 'counting stars', 'ooh'] }),
  P('🦋', 'Taylor-Swift-Moment', [...POP, 'country', 'indie', 'alternative'], 'Storytelling, Bridge zum Ausrasten, Easter Eggs: Taylor-Energie.', { ex: false, kw: ['taylor', 'swift', 'love story', 'shake it off', 'anti-hero', 'cruel summer', 'blank space', 'style'] }),
  P('🍒', 'Sabrina & Olivia: neuer Pop', [...POP, 'alternative'], 'Frischer, frecher Pop der neuen Generation, z. B. Sabrina Carpenter oder Olivia Rodrigo.', { era: [2020, 2030], kw: ['sabrina', 'carpenter', 'olivia', 'rodrigo', 'espresso', 'please please', 'vampire', 'good 4 u', 'chappell', 'tate'] }),
  P('🎧', 'Song, den du heimlich feierst', [...POP, ...DANCE], 'Ein Guilty Pleasure: peinlich gut, aber du stehst dazu.', { ex: false, kw: ['baby', 'call me', 'maybe', 'party', 'oops', 'barbie', 'girl', 'boy'] }),
  P('🌍', 'Weltweiter Nummer-1-Hit', MAIN, 'Ein Song, der in fast jedem Land auf Platz 1 war.', { kw: ['despacito', 'shape of you', 'blinding', 'uptown', 'one dance', 'old town', 'bad guy', 'flowers'] }),
  P('🎬', 'Song aus einem Film oder einer Serie', [...POP, 'soundtrack', ...RNB], 'Hat einen Film-, Serien- oder Netflix-Moment unvergesslich gemacht.', { kw: ['soundtrack', 'from the', 'motion picture', 'barbie', 'wednesday', 'stranger', 'euphoria', 'shallow'] }),
  P('😌', 'Akustik-Song am Lagerfeuer', [...SOFT, 'folk', 'acoustic'], 'Gitarre, Sterne, Freunde: ein ruhiger Song zum Mitsummen.', { ex: false, kw: ['acoustic', 'perfect', 'photograph', 'riptide', 'home', 'stars', 'fire'] }),
  P('🔁', 'Pop-Song auf Dauerschleife', [...POP, ...RNB, ...DANCE], 'Den hörst du gerade 20-mal am Tag.', { kw: [] }),
  P('🪞', 'Song, der dich selbstbewusst macht', [...POP, ...RNB, 'hip-hop'], 'Der Hype-Song vor dem Spiegel, bevor du rausgehst.', { kw: ['confident', 'boss', 'queen', 'king', 'good', 'juice', 'truth hurts', 'feeling', 'myself', 'beautiful'] }),
  P('🎉', 'Erster Song auf der Hausparty', [...POP, ...DANCE, 'hip-hop'], 'Läuft er, ist die Party eröffnet.', { kw: PARTY }),
];

// Kurze Erklärung zu jedem Thema (wird in der Slotmaschine und während der Runde angezeigt)
const DESC = {
 "Aggressiver Rap – maximale Aura": "Hart, laut, einschüchternd: ein Track, bei dem man sofort Respekt hat.",
 "Song zum Hanteln stemmen": "Der Song, der dir im Gym die letzten zwei Wiederholungen rausholt.",
 "Erster Song auf der Party": "Der Opener: Sobald er läuft, ist die Stimmung da und alle kommen auf die Tanzfläche.",
 "Autofahrt um 3 Uhr nachts": "Leere Straßen, Lichter der Stadt, Gedanken im Kopf: ruhig, düster, atmosphärisch.",
 "Herzschmerz, aber stilvoll": "Traurig über die Liebe, aber mit Klasse, nicht kitschig.",
 "Sommer, Sonne, Strand": "Gute Laune, Wärme, Urlaubsgefühl: der Song für Beachclub und offenes Cabrio.",
 "Bester Song aller Zeiten": "Freie Wahl: Dein absoluter Lieblingssong, den du gegen alles verteidigst.",
 "Old-School Hip-Hop (vor 2000)": "Die Anfänge: Rap aus den 80ern und 90ern, Boom-Bap-Beats und Klassiker-Flows.",
 "Song, der Fremdscham auslöst": "So schlecht, dass es schon wieder lustig ist. Peinlichkeit gewinnt.",
 "Main-Character-Energy": "Du bist die Hauptfigur im Film: selbstbewusst, cool, alle Augen auf dich.",
 "Villain-Arc Soundtrack": "Der Moment, in dem der Gute zum Bösen wird: düster, kalt, auf Rache aus.",
 "Phonk für die Drift-Szene": "Phonk = düsterer Trap-Sound mit Kuhglocke und Memphis-Samples, läuft bei Drift-Videos.",
 "Latin-Hit zum Mitsingen": "Reggaeton und Latin-Pop auf Spanisch, bei dem jeder den Refrain mitsingt.",
 "Afrobeats Vibe": "Westafrikanischer Sound (Nigeria, Ghana): tanzbar, entspannt, warme Rhythmen.",
 "Bester Feature-Part": "Ein Song, in dem ein Gast-Artist den besten Part abliefert und den Track stiehlt.",
 "Song über Geld & Erfolg": "Para, Cash, Uhren, Autos: es geht ums Reichwerden und den Flex.",
 "Emotionaler Rap – geht ins Herz": "Rap über Familie, Verlust oder das echte Leben, der wirklich berührt.",
 "Song mit dem besten Beat-Drop": "Der Moment, wo der Beat nach dem Aufbau richtig einschlägt.",
 "Throwback 2010er": "Ein Hit aus 2010 bis 2019, der sofort Erinnerungen weckt.",
 "Throwback 2000er": "Ein Hit aus 2000 bis 2009: Nostalgie pur.",
 "Bester Hit der 2020er": "Der stärkste Song ab 2020, ganz aktuell.",
 "Österreichischer Sound": "Musik aus Österreich: Austro-Rap, Wiener Schmäh oder was aus dem Ländle.",
 "Song für den Gänsehaut-Moment": "Ein Song, bei dem dir jedes Mal die Haare zu Berge stehen.",
 "Kopfnick-Beat, null Kompromisse": "Ein harter Beat, bei dem man automatisch mit dem Kopf nickt. Nur Bars, kein Pop.",
 "Track, der dich zum Weinen bringt": "Der traurigste Song, den du kennst.",
 "Bester Song mit Pfeifen oder Glocken": "Ein Song, in dem ein Pfeifen oder Glocken das Markenzeichen sind.",
 "Unterschätzter Geheimtipp": "Ein Song, den kaum einer kennt, der aber viel mehr Klicks verdient hätte.",
 "Einlaufmusik für einen Boxkampf": "Du läufst zum Ring, die Halle tobt: der Song, der den Gegner einschüchtert.",
 "Kabine vor dem Finale": "Der Song, der in der Kabine läuft, bevor das Team zum Endspiel rausgeht.",
 "Du betrittst den Raum – alle drehen sich um": "Dein Auftritts-Song: Du kommst rein und jeder merkt es.",
 "Shisha-Lounge-Vibe": "Entspannt, rauchig, ein bisschen orientalisch: der Song für den Abend in der Shisha-Bar.",
 "Fenster runter, Bass hoch": "Der Song, den man im Auto laut aufdreht, damit die ganze Straße mithört.",
 "Rap über Autos": "AMG, RS, Lambo, Urus: ein Track, in dem Autos die Hauptrolle spielen.",
 "Freitagabend vorglühen": "Vor dem Rausgehen mit den Jungs: der Song, der in Feierlaune bringt.",
 "Heimweg um 5 Uhr morgens": "Die Party ist vorbei, die Sonne geht auf: müde, nachdenklich, zufrieden.",
 "Hymne für die Jungs": "Ein Song über die eigene Clique, den man zusammen laut mitrappt.",
 "Rap über Loyalität": "Es geht um Treue, echte Freunde und zusammenhalten, egal was kommt.",
 "Song gegen Fake-Friends": "Ein Song über falsche Freunde, Verrat und Schlangen.",
 "Hustle & Grind – von unten nach oben": "Von nichts zu etwas: harte Arbeit, Träume, der Weg nach oben.",
 "Rap über die Kindheit": "Erinnerungen an früher: Schule, Viertel, Familie, wie alles anfing.",
 "Song, der bei dir auf Repeat läuft": "Dein aktueller Ohrwurm, den du gerade nicht aus dem Kopf bekommst.",
 "Song für einen Film-Trailer": "Episch und dramatisch: der Song, der im Kinotrailer die Gänsehaut macht.",
 "Soundtrack für einen Mafia-Film": "Paten, Kartelle, Scarface-Vibes: düster, edel, gefährlich.",
 "Endboss-Kampf im Videospiel": "Letztes Level, voller Lebensbalken beim Gegner: maximal intensiv.",
 "Bester Sample-Flip": "Sample = ein Stück aus einem alten Song, das im Beat neu verwendet wird. Wer hat das beste?",
 "Regen am Fenster – Melancholie pur": "Grau, ruhig, nachdenklich: der Song für einen verregneten Abend allein.",
 "Comeback nach einer schweren Zeit": "Nach Rückschlägen wieder aufstehen und stärker zurückkommen.",
 "Song über die Ex – komplett unbeeindruckt": "Nicht traurig, sondern drüber weg: „Bye, mir geht's besser ohne dich.“",
 "Song, bei dem jeder die Hook kennt": "Hook = Refrain. Der Song, bei dem alle sofort mitsingen können.",
 "Der schnellste Rap-Part": "Double-Time: wer findet den Part mit den meisten Silben pro Sekunde?",
 "Kranker Flow – mühelos": "Flow = wie jemand auf dem Beat rappt. Klingt locker, ist aber Weltklasse.",
 "Rap gegen Neider": "Ein Track an alle, die einem den Erfolg nicht gönnen.",
 "Der krasseste Beat": "Egal was gerappt wird: hier zählt nur, wie hart die Produktion ist.",
 "TikTok-Hit, der eigentlich gut ist": "Ein Song, der durch TikTok viral ging und trotzdem wirklich was kann.",
 "Urlaub in der Heimat – Sommer, Familie, Hochzeit": "Der Song, der läuft, wenn man im Sommer in der Heimat ist: Familie, Feiern, Hochzeiten.",
 "Mitternachts-Gedanken": "Alle schlafen, nur du liegst wach und denkst über alles nach.",
 "Song mit maximaler Alpha-Energie": "Löwe, Boss, Nummer eins: pure Dominanz und Selbstbewusstsein.",
 "Rap-Lovesong, der wirklich ankommt": "Ein Liebessong aus dem Rap, der nicht peinlich ist, sondern echt.",
 "Siegessong nach dem Sieg": "Ihr habt gewonnen: der Song zum Feiern in der Kabine oder im Auto.",
 "Deutschrap-Klassiker": "Ein Deutschrap-Song aus 1995 bis 2014, den man kennen muss.",
 "Deutscher Straßenrap aus dem Block": "Rap über das Leben im Viertel, auf der Straße, mit allem, was dazugehört.",
 "Deutschrap-Hit, den jeder mitrappt": "Ein Deutschrap-Song, bei dem auf jeder Party alle den Text können.",
 "Bester Deutschrap-Storytelling-Track": "Storytelling = der Song erzählt eine richtige Geschichte von Anfang bis Ende.",
 "Deutschrap, der zum Nachdenken bringt": "Deutschrap mit Tiefgang: über die Welt, das Leben, die Gesellschaft.",
 "Berliner Straßenrap": "Rap aus Berlin: Kreuzberg, Neukölln, Wedding und Co.",
 "Frankfurter Rap mit Offenbach-Energie": "Rap aus Frankfurt und Offenbach, die Gegend von Haftbefehl, Azzlack und Co.",
 "Hamburger Rap-Vibe": "Rap aus Hamburg: Hafen, Kiez, Reeperbahn.",
 "Pott-Rap aus dem Ruhrgebiet": "Rap aus Essen, Dortmund, Gelsenkirchen und dem Rest vom Pott.",
 "Deutscher Gangsta-Rap der 2000er": "Die Aggro-Berlin- und Ersguterjunge-Ära: harter Gangsta-Rap aus 2000 bis 2012.",
 "Neue Welle Deutschrap (ab 2020)": "Die neue Generation: Deutschrap-Hits ab 2020.",
 "Deutschrap-Lovesong": "Ein deutscher Rap- oder R&B-Song über die Liebe.",
 "Cloud-Rap auf Deutsch": "Cloud-Rap = verträumter, verhallter Sound, oft mit Autotune, eher Stimmung als Härte.",
 "Bester Disstrack": "Disstrack = ein Song, in dem ein Rapper einen anderen direkt angreift.",
 "Rap über Mama": "Ein Song über die Mutter: Dankbarkeit, Liebe, Respekt.",
 "Punchline-Feuerwerk": "Punchline = eine Zeile mit Pointe oder Wortspiel, die richtig einschlägt.",
 "Autotune-Hit aus Deutschland": "Ein deutscher Hit, bei dem die Stimme mit Autotune (Tonkorrektur) gesungen wird.",
 "Deutschrap-Sommerhit": "Der deutsche Rap-Song, der jeden Sommer aus allen Autos läuft.",
 "Deutschrap-Drill": "Drill = düsterer, harter Rap-Stil mit rutschenden Bässen. Hier auf Deutsch.",
 "Schweizer Rap": "Rap aus der Schweiz, egal ob auf Schweizerdeutsch oder Hochdeutsch.",
 "Song über Cops & Justiz": "Ein Song über Polizei, Gericht, Knast und Ärger mit dem Gesetz.",
 "Härtester erster Satz in einem Song": "Der Song, der mit der krassesten ersten Zeile startet.",
 "Rap-Hit, den der ganze Club grölt": "Der Rap-Song, bei dem im Club alle die Arme hochreißen und mitschreien.",
 "Deutschrap für die große Bühne": "Ein Deutschrap-Song, der in einer vollen Arena am besten wirkt.",
 "Französischer Rap mit Gänsehaut": "Rap français, der unter die Haut geht.",
 "Rap français: Banlieue-Banger": "Banlieue = Vororte von Paris und anderen Städten. Harter Rap aus den Cités.",
 "Französischer Drill": "Drill auf Französisch: düster, kalt, mit rutschenden Bässen.",
 "Rap aus Marseille": "Rap aus Marseille: der Sound der Hafenstadt im Süden, Heimat von Jul und SCH.",
 "Rap aus Brüssel & Belgien": "Französischsprachiger Rap aus Belgien, zum Beispiel aus Brüssel oder Lüttich.",
 "Französischer Rap über den Schmerz": "Rap français über Verlust, Einsamkeit und das harte Leben.",
 "Afro-Trap à la française": "Afro-Trap = Mix aus afrikanischen Rhythmen und Trap, in Frankreich sehr beliebt.",
 "Französischer Rap-Klassiker (vor 2010)": "Rap français aus den 90ern und 2000ern, den man kennen muss.",
 "Französischer Sommerhit": "Der französische Song, der im Sommer überall läuft.",
 "Rap français fürs Autofahren": "Französischer Rap für lange Fahrten auf der Autobahn, am besten nachts.",
 "Französischer Liebessong": "Rap oder R&B auf Französisch über die Liebe.",
 "Bester Refrain auf Französisch": "Ein französischer Song mit dem Refrain, der am meisten hängen bleibt.",
 "Französischer Gangsta-Rap": "Rap français über Geld, Straße und Gefahr.",
 "Französischer Rap mit Ego-Energie": "Rap français, in dem sich der Rapper als König, Boss oder Löwe feiert.",
 "Niederländischer Banger": "Ein niederländischer Song, der richtig reinknallt.",
 "Dutch Drill": "Drill aus den Niederlanden: düster, hart, mit Straattaal.",
 "Straattaal-Klassiker": "Straattaal = niederländische Straßensprache (mattie, doekoe, waggi). Ein Klassiker damit.",
 "Rap aus Rotterdam": "Rap aus Rotterdam (010), der Hafenstadt mit eigenem Sound.",
 "Rap aus Amsterdam": "Rap aus Amsterdam (020): West, Bijlmer, Zuidoost.",
 "Nederlandse Zomerhit": "Der niederländische Song, der im Sommer überall läuft.",
 "Niederländischer Liebessong": "Ein Liebessong auf Niederländisch, Rap oder R&B.",
 "Rap aus Antwerpen & Flandern": "Niederländischsprachiger Rap aus Belgien: Antwerpen, Gent, Brüssel.",
 "Mocro-Vibes": "Mocro = Niederländer mit marokkanischen Wurzeln. Rap mit diesem Vibe.",
 "Nederhop-Klassiker": "Nederhop = niederländischer Hip-Hop. Ein Klassiker aus 1995 bis 2013.",
 "Dutch Afroswing zum Abgehen": "Niederländischer Song mit Afro-Rhythmen zum Tanzen.",
 "Holländischer Party-Track": "Der niederländische Song für Kroeg, Festival und Feest.",
 "Niederländischer Rap über Geld": "Doekoe, Rolex, Benz: niederländischer Rap über Geld und Erfolg.",
 "UK Drill – kälter geht nicht": "Drill aus London: eiskalt, düster, mit rutschenden Bässen.",
 "Westcoast-Vibe": "Rap aus Kalifornien: Los Angeles, Compton, G-Funk und Palmen.",
 "Eastcoast Boom-Bap": "Boom-Bap = harte Drums aus New York, 90er-Jahre-Sound.",
 "Atlanta Trap": "Trap aus Atlanta, wo der Stil herkommt: schwere 808-Bässe und schnelle Hi-Hats.",
 "Chicago Drill": "Die Wiege des Drill: harter Rap aus Chicago ab etwa 2012.",
 "New York Drill": "Drill aus Brooklyn und der Bronx, mit Sample-Beats.",
 "UK Rap & Afroswing": "Afroswing = britischer Mix aus Rap, Afrobeats und Dancehall.",
 "Grime mit voller Energie": "Grime = schneller britischer Rap aus London, um die 140 BPM, roh und energiegeladen.",
 "US-Hip-Hop-Clubhit der 2000er": "Ein amerikanischer Rap- oder R&B-Clubhit aus 2000 bis 2010.",
 "Epischer Rap mit Orchester": "Rap mit Streichern, Chören und Orchester: groß und dramatisch.",
 "R&B für die Late Night": "Ruhiger, gefühlvoller R&B für spät in der Nacht.",
 "Rap über das Nachtleben in der Großstadt": "Lichter, Clubs, Straßen bei Nacht: Rap über das Leben nach Mitternacht.",
 "Russischer Rap": "Rap auf Russisch.",
 "Russian Phonk & Trap": "Russischer Phonk oder Trap: düster, schnell, oft für Drift- und Gym-Videos.",
 "Türkischer Rap": "Rap auf Türkisch.",
 "Türkischer Song für die Hochzeit": "Der türkische Song, bei dem auf der Hochzeit alle zum Halay aufstehen.",
 "Arabischer Rap": "Rap auf Arabisch, egal aus welchem Land.",
 "Maghreb-Vibes: Raï & Rap": "Musik aus Marokko, Algerien und Tunesien: Raï (algerische Popmusik) oder Rap.",
 "Balkan-Rap & Ex-Yu-Trap": "Rap aus Serbien, Bosnien, Kroatien und Co. (Ex-Jugoslawien).",
 "Albanischer Rap": "Rap auf Albanisch, aus Albanien, dem Kosovo oder der Diaspora.",
 "Polnischer Rap": "Rap auf Polnisch.",
 "Italienischer Rap & Trap": "Rap und Trap auf Italienisch, zum Beispiel aus Mailand oder Neapel.",
 "Spanischer Rap & Latin-Trap": "Rap oder Trap auf Spanisch, aus Spanien oder Lateinamerika.",
 "Brasilianischer Funk": "Baile Funk aus Brasilien: schnelle Beats aus den Favelas von Rio.",
 "Griechischer Rap & Trap": "Rap und Trap auf Griechisch.",
 "Song in einer Sprache, die keiner versteht – aber alle fühlen": "Keiner versteht den Text, aber jeder spürt den Vibe.",
 "Bester Song, weder Deutsch noch Englisch": "Freie Wahl in jeder anderen Sprache."
};
for (const x of THEMES) { x.d = DESC[x.t] || ''; x.pack = 'rap'; }
// Alle Themen (für Suche nach Titel) und die Pakete zur Auswahl in der Lobby
export const RAP_THEMES = [...THEMES];
for (const x of POP_THEMES) if (x.lang === undefined) delete x.lang;
THEMES.push(...POP_THEMES);
export const PACKS = [['rap', '🎤 Hip-Hop & Rap'], ['pop', '📱 Pop & TikTok'], ['mix', '🔀 Mix']];
export const themesFor = pack => pack === 'pop' ? POP_THEMES : pack === 'mix' ? THEMES : RAP_THEMES;

// Ein paar Zusätze für Themen, die der Host selbst eingibt (Stichwort im Text → Profil)
const HINTS = [
  [/rap|hip.?hop|drill|trap|grime|bars/i, { g: RAP }],
  [/deutsch/i, { lang: 'de' }],
  [/franz|french|fran[cç]ais/i, { lang: 'fr' }],
  [/niederl|holl|dutch|nl\b/i, { lang: 'nl' }],
  [/spani|latin|reggaeton/i, { lang: 'es', g: ['latin', 'reggaeton', 'urbano'] }],
  [/russ/i, { lang: 'ru' }],
  [/türk|turk/i, { lang: 'tr' }],
  [/arab|maghreb|marok|alger/i, { lang: 'ar' }],
  [/balkan|bosn|serb|kroat|ex.?yu/i, { lang: 'bs' }],
  [/alban/i, { lang: 'sq' }],
  [/poln|polish/i, { lang: 'pl' }],
  [/ital/i, { lang: 'it' }],
  [/brasil|brazil|portug/i, { lang: 'pt' }],
  [/griech|greek/i, { lang: 'el' }],
  [/englisch|english|\buk\b|\bus\b/i, { lang: 'en' }],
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

export function randomTheme(used = [], pack = 'rap') {
  const all = themesFor(pack);
  const pool = all.filter(x => !used.includes(x.t));
  const list = pool.length ? pool : all;
  return list[Math.floor(Math.random() * list.length)];
}
