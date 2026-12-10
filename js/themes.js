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

export function randomTheme(used = []) {
  const pool = THEMES.filter(x => !used.includes(x.t));
  const list = pool.length ? pool : THEMES;
  return list[Math.floor(Math.random() * list.length)];
}
