// Errate den Song: Ein Song läuft (Hörprobe ab der besten Stelle), alle suchen ihn im Apple-Music-Katalog
// und tippen auf den richtigen Treffer. Wer schneller richtig liegt, bekommt mehr Punkte.
// Die Songs wählen entweder die Spieler selbst (geheim, wie bei Song Battle) oder die App (Zufall aus Hits).

const MAX_TRIES = 3;
const COUNTDOWN_MS = 3000;   // 3-2-1 bevor der Song startet (damit alle Handys gleichzeitig loslegen)

// Künstler für die Zufalls-Songs der App (bekannte Hits, damit man eine Chance hat)
const RAP = ['Capital Bra', 'Apache 207', 'Luciano', 'Bonez MC', 'RAF Camora', 'Gzuz', 'Ufo361', 'Samra', 'Haftbefehl', 'Sido', 'Cro', 'Kontra K', 'Pashanim', 'Ski Aggu', 'Nimo', 'Miksu', 'Drake', 'Travis Scott', 'Kendrick Lamar', 'Eminem', '50 Cent', 'Central Cee', 'Dave', 'Ninho', 'PNL', 'Jul', 'Lil Baby', 'Future', 'Kanye West', 'Nicki Minaj', 'Cardi B', 'Pop Smoke', 'Juice WRLD', 'Post Malone', 'Snoop Dogg', 'Tupac', 'The Notorious B.I.G.', 'Lil Nas X', 'Jack Harlow'];
const POP = ['Justin Bieber', 'Ariana Grande', 'Taylor Swift', 'The Weeknd', 'Ed Sheeran', 'Dua Lipa', 'Billie Eilish', 'Olivia Rodrigo', 'Sabrina Carpenter', 'Harry Styles', 'Bruno Mars', 'Rihanna', 'Beyoncé', 'Lady Gaga', 'Miley Cyrus', 'Doja Cat', 'SZA', 'Tate McRae', 'Selena Gomez', 'Shawn Mendes', 'Charli xcx', 'Chappell Roan', 'Benson Boone', 'Teddy Swims', 'Coldplay', 'Imagine Dragons', 'Katy Perry', 'Sia', 'Calvin Harris', 'David Guetta', 'Shakira', 'Rosé', 'Lewis Capaldi', 'Sam Smith', 'Adele', 'Drake', 'Post Malone', 'Michael Jackson', 'Kesha', 'Avicii'];
// Deutschrap: große Namen aus Deutschland, Österreich und der Schweiz (pro Artist ein Zufalls-Hit)
export const DRAP = ['Capital Bra', 'Samra', 'Bonez MC', 'RAF Camora', 'Gzuz', 'Luciano', 'Apache 207', 'Ufo361', 'Haftbefehl', 'Xatar', 'Capo', 'Kurdo', 'AK Ausserkontrolle', 'Amo', 'Aymen', 'Kontra K', 'Sido', 'Bushido', 'Kollegah', 'Shindy', 'Azet', 'Zuna', 'Miami Yacine', 'Nimo', 'Pashanim', 'Ski Aggu', 'Cro', 'Summer Cem', 'KC Rebell', 'Bausa', 'Mero', 'Fler', 'Kool Savas', 'Casper', 'Marteria', 'RIN', 'Trettmann', 'SSIO', '187 Strassenbande', 'Farid Bang'];
// Deutschrap-Hits: die bekanntesten Songs der großen Namen [Titel, Artist]
// Französischer & niederländischer Rap (Modus „🔥 Rap“, Länderwahl rapLand)
const FRAP = ['Jul', 'DTF', 'MMZ', 'Gims', 'Ninho', 'Niska', 'PNL', 'Booba', 'Damso', 'SCH', 'Soolking', 'Naps', 'Tiakola', 'Gazo', 'Werenoi', 'Kaaris', 'Maes', 'Lacrim', 'Nekfeu', 'Orelsan', 'SDM', 'PLK', 'Hamza', 'Koba LaD', 'Alonzo', 'Leto', 'Zola', 'Rim\'K', 'Sofiane', 'Lartiste'];
const NLRAP = ['3robi', 'Rockywhereyoubeen', 'Boef', 'Lijpe', 'Frenna', 'Josylvio', 'Ronnie Flex', 'Lil Kleine', 'Mula B', 'Bizzey', 'Kraantje Pappie', 'Snelle', 'Jonna Fraser', 'Hef', 'Sevn Alias', 'Chivv', 'Ashafar', 'Broederliefde', 'JoeyAK', 'Kevin', 'Djaga Djaga', 'Bokoesam', 'Lil Saint', 'Young Ellens', 'Ismo'];
const C_FRAP = [['Tchikita', 'Jul'], ['My World', 'Jul'], ['On m\'appelle l\'ovni', 'Jul'], ['Bande organisée', 'Jul'], ['Bella', 'Gims'], ['Est-ce que tu m\'aimes ?', 'Gims'], ['Sapés comme jamais', 'Gims'], ['Zombie', 'Gims'], ['Ciel', 'Gims'], ['Corazon', 'Gims'], ['Jefe', 'Ninho'], ['Lettre à une femme', 'Ninho'], ['Goutte d\'eau', 'Ninho'], ['Maman ne le sait pas', 'Ninho'], ['La vie qu\'on mène', 'Ninho'], ['Réseaux', 'Niska'], ['Médicament', 'Niska'], ['Commando', 'Niska'], ['Au DD', 'PNL'], ['Onizuka', 'PNL'], ['Le Monde ou Rien', 'PNL'], ['Naha', 'PNL'], ['DKR', 'Booba'], ['Validée', 'Booba'], ['Feu de bois', 'Damso'], ['Dalida', 'Soolking'], ['Guerilla', 'Soolking'], ['Liberté', 'Soolking'], ['La kiffance', 'Naps'], ['Meuda', 'Tiakola'], ['Die', 'Gazo'], ['On verra', 'Nekfeu'], ['Égérie', 'Nekfeu'], ['Basique', 'Orelsan'], ['La terre est ronde', 'Orelsan'], ['Bolide allemand', 'SDM'], ['Moulaga', 'Heuss L\'enfoiré'], ['Tchoin', 'Kaaris'], ['Zoo', 'Kaaris'], ['Madrina', 'Maes'], ['Distant', 'Maes'], ['Problèmes', 'PLK']];
const C_NLRAP = [['Drank & Drugs', 'Lil Kleine'], ['Traag', 'Bizzey'], ['Feesttent', 'Kraantje Pappie'], ['Reünie', 'Snelle'], ['Smoorverliefd', 'Snelle']];
// andere Schreibweisen auf Apple Music / Deezer
const ALIAS = { Gims: ['Maître Gims'], 'Heuss L\'enfoiré': ['Heuss'] };
const isArtist = (x, a) => [a, ...(ALIAS[a] || [])].some(b => exactArtist(x, b));
const C_DRAP = [['Neymar', 'Capital Bra'], ['Berlin lebt', 'Capital Bra'], ['Cherry Lady', 'Capital Bra'], ['Prinzessa', 'Capital Bra'], ['Benzema', 'Capital Bra'], ['Ich liebe es', 'Capital Bra'], ['One Night Stand', 'Capital Bra'], ['Tilidin', 'Capital Bra'], ['Zombie', 'Capital Bra'], ['Berlin lebt wie nie zuvor', 'Capital Bra'], ['Cataleya', 'Samra'], ['Wieder Lila', 'Samra'], ['Harami', 'Samra'], ['Weißer Rauch', 'Samra'], ['Palmen aus Plastik', 'Bonez MC'], ['Ohne mein Team', 'Bonez MC'], ['500 PS', 'Bonez MC'], ['Kontrollieren', 'Bonez MC'], ['Mörder', 'Bonez MC'], ['Tilidin Weg', 'Bonez MC'], ['Primo', 'RAF Camora'], ['Zukunft', 'RAF Camora'], ['Waffe', 'RAF Camora'], ['Puta Madre', 'RAF Camora'], ['Was hast du gedacht', 'Gzuz'], ['Warum', 'Gzuz'], ['Roller', 'Apache 207'], ['200 km/h', 'Apache 207'], ['Wieso tust du dir das an?', 'Apache 207'], ['Kein Problem', 'Apache 207'], ['Fame', 'Apache 207'], ['Matrix', 'Apache 207'], ['Komet', 'Udo Lindenberg'], ['Beautiful Girl', 'Luciano'], ['Emotions', 'Ufo361'], ['Für Euch alle', 'Ufo361'], ['Nur zur Info', 'Ufo361'], ['Chabos wissen wer der Babo ist', 'Haftbefehl'], ['Russisch Roulette', 'Haftbefehl'], ['Ihr Hurensöhne', 'Haftbefehl'], ['Saudi Arabi Money Rich', 'Haftbefehl'], ['069', 'Haftbefehl'], ['Hang the Bankers', 'Haftbefehl'], ['Baba aller Babas', 'Xatar'], ['Iz da', 'Xatar'], ['Interpol', 'Xatar'], ['Capimaru', 'Capo'], ['Hijo de la Calle', 'Capo'], ['Alles Lila', 'Capo'], ['Ya Salam', 'Kurdo'], ['Diamonds', 'Kurdo'], ['Panamera Flow', 'AK Ausserkontrolle'], ['Bayern', 'AK Ausserkontrolle'], ['Hennessy', 'Amo'], ['Elegant', 'Aymen'], ['Erfolg ist kein Glück', 'Kontra K'], ['Soldaten', 'Kontra K'], ['Diamant', 'Kontra K'], ['Wölfe', 'Kontra K'], ['Mein Block', 'Sido'], ['Bilder im Kopf', 'Sido'], ['Astronaut', 'Sido'], ['Tausend Tattoos', 'Sido'], ['Sonnenbank Flavour', 'Bushido'], ['Alles wird gut', 'Bushido'], ['Von der Skyline zum Bordstein zurück', 'Bushido'], ['Zeiten ändern dich', 'Bushido'], ['Kopf hoch', 'Bushido'], ['Sturmmaske auf', 'Kollegah'], ['Du bist Boss', 'Kollegah'], ['Alpha', 'Kollegah'], ['Jung brutal gutaussehend', 'Kollegah'], ['NDW 2005', 'Fler'], ['Dodi', 'Shindy'], ['Affalterbach', 'Shindy'], ['Road to Paris', 'Shindy'], ['Fast Life', 'Azet'], ['Qa Bone', 'Azet'], ['Kriminell', 'Azet'], ['Mele7', 'Zuna'], ['Kokaina', 'Miami Yacine'], ['Daytona', 'Miami Yacine'], ['Heute mit mir', 'Nimo'], ['Nie wieder', 'Nimo'], ['Sommergewitter', 'Pashanim'], ['Airwaves', 'Pashanim'], ['Hauptrolle', 'Pashanim'], ['Party Sahne', 'Ski Aggu'], ['Friesenjung', 'Ski Aggu'], ['Easy', 'Cro'], ['Traum', 'Cro'], ['Bye Bye', 'Cro'], ['Whatever', 'Cro'], ['Einmal um die Welt', 'Cro'], ['Kids (2 Finger an den Kopf)', 'Marteria'], ['OMG!', 'Marteria'], ['Im Ascheregen', 'Casper'], ['So perfekt', 'Casper'], ['King of Rap', 'Kool Savas'], ['LMS', 'Kool Savas'], ['Was du Liebe nennst', 'Bausa'], ['Mary', 'Bausa'], ['Baller los', 'Mero'], ['Hobby Hobby', 'Mero'], ['Wenn der Mond in meine Gegend scheint', 'Massiv'], ['Magisch', 'Olexesh'], ['Nullkommaneun', 'SSIO'], ['Bianco', 'Yung Hurn'], ['Ok Cool', 'Yung Hurn'], ['Monica Bellucci', 'RIN'], ['Data Love', 'RIN'], ['Grauer Beton', 'Trettmann'], ['Knöcheltief', 'Trettmann'], ['Tamam Tamam', 'Summer Cem'], ['Hayvan', 'KC Rebell']];
const RAP_LANDS = { de: [C_DRAP, DRAP], fr: [C_FRAP, FRAP], nl: [C_NLRAP, NLRAP] };
// Im Deutschrap-Modus keine Songs von/mit Rapperinnen (auch nicht als Feature)
const FEMALE = ['Aya Nakamura', 'Wejdene', 'Shay', 'Lala &ce', 'Vitaa', 'Angèle', 'Famke Louise', 'Shirin David', 'Ayliva', 'Loredana', 'Juju', 'Badmómzjay', 'Haiyti', 'Eunique', 'Schwesta Ewa', 'Hava', 'Nina Chuba', 'Katja Krasavice', 'Kitty Kat', 'Nura', 'Elif', 'Lune', 'Mariybu', 'Antifuchs', 'Liz', 'Layla', 'Sabrina Setlur', 'Cora E', 'Leila', 'Melina', 'Céline', 'Juli', 'Esther Graf', 'Domiziana', 'Bibiza'];
const hasFemale = artist => FEMALE.some(f => exactArtist(artist, f));
const rapLand = g => ['de', 'fr', 'nl'].includes(g.settings.rapLand) ? g.settings.rapLand : 'all';
// wie viele Songs pro Land? (Mix: halb Deutschrap, Rest Frankreich/Niederlande)
function landSplit(g, want) {
  const l = rapLand(g);
  if (l !== 'all') return [[l, want]];
  const fr = Math.round(want * 0.3), nl = Math.round(want * 0.2);
  return [['de', want - fr - nl], ['fr', fr], ['nl', nl]];
}
// Namensvettern aus anderen Genres (z. B. Reggae-Sänger Luciano): nur Rap-Treffer zulassen
const NOT_RAP = /reggae|dancehall|ska|roots|latin|country|jazz|klassik|classical|gospel|christ|schlager|volksmusik|soundtrack/i;
const DOUBLE = ['Luciano', 'Capo', 'Amo', 'Nash', 'Eno', 'Mero', 'Kevin', 'Hef', 'Jul', 'Naps', 'Maes', 'Zola', 'Leto', 'Ismo'];
export function rapOk(x) {
  if (x.genre && NOT_RAP.test(x.genre)) return false;
  // ohne Genre (Deezer): bei Namensvettern nur Songs mit „Explicit“ oder mit bekannten Deutschrap-Kollegen
  if (!x.genre && DOUBLE.some(d => exactArtist(x.artist, d))) return !!x.explicit || artists(x.artist).length > 1;
  return true;
}
// Klassiker: berühmte Lieder, die fast jeder kennt [Titel, Artist]
const C_RAP = [['In Da Club', '50 Cent'], ['Lose Yourself', 'Eminem'], ['Without Me', 'Eminem'], ['The Real Slim Shady', 'Eminem'], ['Still D.R.E.', 'Dr. Dre'], ['California Love', '2Pac'], ['Changes', '2Pac'], ['Juicy', 'The Notorious B.I.G.'], ['Hypnotize', 'The Notorious B.I.G.'], ['Gin and Juice', 'Snoop Dogg'], ['Drop It Like It\'s Hot', 'Snoop Dogg'], ['Empire State of Mind', 'JAY-Z'], ['99 Problems', 'JAY-Z'], ['Stronger', 'Kanye West'], ['Gold Digger', 'Kanye West'], ['Flashing Lights', 'Kanye West'], ['HUMBLE.', 'Kendrick Lamar'], ['Alright', 'Kendrick Lamar'], ['God\'s Plan', 'Drake'], ['Hotline Bling', 'Drake'], ['SICKO MODE', 'Travis Scott'], ['Gangsta\'s Paradise', 'Coolio'], ['Hey Ya!', 'OutKast'], ['Ms. Jackson', 'OutKast'], ['Hot in Herre', 'Nelly'], ['Lollipop', 'Lil Wayne'], ['Candy Shop', '50 Cent'], ['Ride Wit Me', 'Nelly'], ['Low', 'Flo Rida'], ['Super Bass', 'Nicki Minaj'], ['Bodak Yellow', 'Cardi B'], ['Old Town Road', 'Lil Nas X'], ['Rockstar', 'Post Malone'], ['Congratulations', 'Post Malone'], ['Lucid Dreams', 'Juice WRLD'], ['Mask Off', 'Future'], ['XO Tour Llif3', 'Lil Uzi Vert'], ['Black Beatles', 'Rae Sremmurd'], ['Mo Bamba', 'Sheck Wes'], ['Sweater Weather', 'The Neighbourhood'], ['Ruff Ryders\' Anthem', 'DMX'], ['Forgot About Dre', 'Dr. Dre'], ['Next Episode', 'Dr. Dre'], ['Regulate', 'Warren G'], ['Get Ur Freak On', 'Missy Elliott'], ['Big Pimpin\'', 'JAY-Z'], ['Mockingbird', 'Eminem'], ['Stan', 'Eminem'], ['Love The Way You Lie', 'Eminem'], ['Doo Wop (That Thing)', 'Ms. Lauryn Hill'], ['Ready or Not', 'Fugees'], ['Sing für meinen Saft', 'Haftbefehl'], ['Chabos wissen wer der Babo ist', 'Haftbefehl'], ['Roller', 'Apache 207'], ['Neymar', 'Ufo361'], ['Cadillac', 'MORTEL'], ['Ohne mein Team', 'Bonez MC'], ['Mosquito', 'Capital Bra'], ['Easy', 'Cro'], ['Astronaut', 'Sido'], ['Mein Block', 'Sido']];
const C_POP = [['Billie Jean', 'Michael Jackson'], ['Thriller', 'Michael Jackson'], ['Beat It', 'Michael Jackson'], ['Like a Prayer', 'Madonna'], ['...Baby One More Time', 'Britney Spears'], ['Toxic', 'Britney Spears'], ['Crazy in Love', 'Beyoncé'], ['Single Ladies (Put a Ring on It)', 'Beyoncé'], ['Umbrella', 'Rihanna'], ['Diamonds', 'Rihanna'], ['We Found Love', 'Rihanna'], ['Poker Face', 'Lady Gaga'], ['Bad Romance', 'Lady Gaga'], ['Rolling in the Deep', 'Adele'], ['Someone Like You', 'Adele'], ['Hello', 'Adele'], ['Shape of You', 'Ed Sheeran'], ['Perfect', 'Ed Sheeran'], ['Uptown Funk', 'Mark Ronson'], ['Just the Way You Are', 'Bruno Mars'], ['Locked out of Heaven', 'Bruno Mars'], ['Blinding Lights', 'The Weeknd'], ['Starboy', 'The Weeknd'], ['Shake It Off', 'Taylor Swift'], ['Blank Space', 'Taylor Swift'], ['Love Story', 'Taylor Swift'], ['Firework', 'Katy Perry'], ['Roar', 'Katy Perry'], ['Baby', 'Justin Bieber'], ['Sorry', 'Justin Bieber'], ['Peaches', 'Justin Bieber'], ['thank u, next', 'Ariana Grande'], ['7 rings', 'Ariana Grande'], ['bad guy', 'Billie Eilish'], ['Levitating', 'Dua Lipa'], ['Don\'t Start Now', 'Dua Lipa'], ['drivers license', 'Olivia Rodrigo'], ['As It Was', 'Harry Styles'], ['Watermelon Sugar', 'Harry Styles'], ['Flowers', 'Miley Cyrus'], ['Wrecking Ball', 'Miley Cyrus'], ['Espresso', 'Sabrina Carpenter'], ['Happy', 'Pharrell Williams'], ['Get Lucky', 'Daft Punk'], ['Call Me Maybe', 'Carly Rae Jepsen'], ['Party Rock Anthem', 'LMFAO'], ['I Gotta Feeling', 'The Black Eyed Peas'], ['Hips Don\'t Lie', 'Shakira'], ['Waka Waka (This Time for Africa)', 'Shakira'], ['Despacito', 'Luis Fonsi'], ['Halo', 'Beyoncé'], ['Viva La Vida', 'Coldplay'], ['Yellow', 'Coldplay'], ['Believer', 'Imagine Dragons'], ['Radioactive', 'Imagine Dragons'], ['Counting Stars', 'OneRepublic'], ['Wake Me Up', 'Avicii'], ['Levels', 'Avicii'], ['Titanium', 'David Guetta'], ['Summer', 'Calvin Harris'], ['Cheap Thrills', 'Sia'], ['Chandelier', 'Sia'], ['Dance Monkey', 'Tones And I'], ['Stay', 'The Kid LAROI'], ['Somebody That I Used to Know', 'Gotye'], ['Rolling Stone', 'Shakira']];
const C_WORLD = [['Bohemian Rhapsody', 'Queen'], ['We Will Rock You', 'Queen'], ['Another One Bites the Dust', 'Queen'], ['Smells Like Teen Spirit', 'Nirvana'], ['Sweet Child O\' Mine', 'Guns N\' Roses'], ['Livin\' on a Prayer', 'Bon Jovi'], ['Africa', 'TOTO'], ['Take on Me', 'a-ha'], ['Don\'t Stop Believin\'', 'Journey'], ['Hotel California', 'Eagles'], ['Wonderwall', 'Oasis'], ['Mr. Brightside', 'The Killers'], ['Seven Nation Army', 'The White Stripes'], ['In the End', 'Linkin Park'], ['Numb', 'Linkin Park'], ['Eye of the Tiger', 'Survivor'], ['Highway to Hell', 'AC/DC'], ['Thunderstruck', 'AC/DC'], ['Dancing Queen', 'ABBA'], ['Mamma Mia', 'ABBA'], ['Stayin\' Alive', 'Bee Gees'], ['I Will Survive', 'Gloria Gaynor'], ['September', 'Earth, Wind & Fire'], ['Superstition', 'Stevie Wonder'], ['Imagine', 'John Lennon'], ['Hey Jude', 'The Beatles'], ['Let It Be', 'The Beatles'], ['Satisfaction', 'The Rolling Stones'], ['Every Breath You Take', 'The Police'], ['Sweet Dreams (Are Made of This)', 'Eurythmics'], ['Girls Just Want to Have Fun', 'Cyndi Lauper'], ['I Wanna Dance with Somebody', 'Whitney Houston'], ['I Will Always Love You', 'Whitney Houston'], ['My Heart Will Go On', 'Celine Dion'], ['Rhythm Is a Dancer', 'SNAP!'], ['Blue (Da Ba Dee)', 'Eiffel 65'], ['Mr. Vain', 'Culture Beat'], ['Atemlos durch die Nacht', 'Helene Fischer'], ['99 Luftballons', 'Nena'], ['Major Tom', 'Peter Schilling'], ['Du hast', 'Rammstein'], ['Sonne', 'Rammstein'], ['Lemon Tree', 'Fool\'s Garden'], ['Macarena', 'Los Del Rio'], ['Gangnam Style', 'PSY'], ['Shallow', 'Lady Gaga'], ['Feel Good Inc.', 'Gorillaz'], ['Seven Nation Army', 'The White Stripes']];
const classicsFor = pack => pack === 'rap' ? C_RAP : pack === 'pop' ? C_POP : [...C_RAP, ...C_POP, ...C_WORLD];
const artistsFor = pack => pack === 'pop' ? POP : pack === 'mix' ? [...new Set([...RAP, ...POP])] : RAP;

// Vergleich: Titel ohne Klammern, „feat.“, „- Remastered“, Akzente und Sonderzeichen
const strip = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export function normTitle(s) {
  const raw = strip(s);
  const n = raw.replace(/\s*[([].*?[)\]]/g, '').replace(/\s+-\s+.*$/, '').replace(/\s(feat|ft|featuring|with)\.?\s.*$/, '').replace(/[^\p{L}\p{N}]+/gu, '');
  return n || raw.replace(/\s+/g, '');
}
const artists = s => strip(s).split(/,|&|\+|\sx\s|\sand\s|\sund\s|\sfeat\.?\s|\sft\.?\s|\swith\s/).map(a => a.replace(/[^\p{L}\p{N}]+/gu, '')).filter(Boolean);
export function sameArtist(a, b) {
  const A = artists(a), B = artists(b);
  return A.some(x => B.some(y => x === y || (x.length >= 4 && y.length >= 4 && (x.includes(y) || y.includes(x)))));
}
export function exactArtist(a, b) {
  const B = artists(b).join('');
  return artists(a).includes(B) || artists(a).join('') === B;
}
export function sameSong(guess, real) {
  if (!guess || !real) return false;
  if (guess.id && real.id && guess.id === real.id) return true;
  return normTitle(guess.title) === normTitle(real.title) && sameArtist(guess.artist, real.artist);
}

export function initQuiz(x) {
  const { S, H, cfg, sync, toast, buzz, beep, esc, avatarEl, isHost, cover, searchSongs, findHook, preload, playSong, player, scoreTable, rivalCard, appleLink, cleanSong, confetti } = x;

  let secret = [];          // nur beim Host: die Songs dieser Runde (Titel bleibt bis zum Aufdecken geheim)
  const picks = new Map();  // nur beim Host: geheime Wahl der Spieler (Modus „Spieler wählen“)
  let loading = false;

  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const active = g => g.players.filter(p => !p.left);
  const off = () => S.role === 'guest' ? S.clock : 0;
  const byPlayers = g => (g.settings.qSource || 'players') === 'players';
  // Wer darf beim aktuellen Song raten? Alle außer dem, der ihn ausgesucht hat.
  const guessers = g => active(g).filter(p => p.id !== g.q?.from);
  const doneFor = (g, id) => { const st = g.q.g[id]; return st && (st.ok || st.tries >= MAX_TRIES); };

  /* ---------- Host ---------- */
  function start() {
    const g = S.game;
    g.players.forEach(p => { p.score = 0; p.wins = 0; p.last = 0; p.picked = false; p.hits = 0; });
    g.qh = [];
    g.round = 0;
    secret = [];
    if (byPlayers(g)) return pickPhase();
    loadAppSongs();
  }

  function pickPhase() {
    const g = S.game;
    g.round += 1;
    picks.clear();
    g.players.forEach(p => { p.picked = false; });
    g.q = null;
    g.phase = 'qpick';
    g.endsAt = Date.now() + g.settings.time * 1000;
    S.qPick = null; S.results = []; S.query = '';
    sync();
  }

  function setPick(p, song) {
    const g = S.game;
    if (g.phase !== 'qpick' || !p) return;
    song = song ? cleanSong(song) : null;
    if (song && !song.preview) return;
    if (song) { picks.set(p.id, song); findHook(song.preview, 10).then(v => { song.hook = v; }); } else picks.delete(p.id);
    p.picked = !!song;
    sync();
  }

  async function loadAppSongs() {
    const g = S.game;
    g.phase = 'qload';
    g.round = 1;
    sync();
    loading = true;
    const want = g.settings.qSongs || 10;
    const got = [], seen = new Set();
    const rapFit = (x, a) => isArtist(x.artist, a) && rapOk(x) && !hasFemale(x.artist) && !hasFemale(x.title);
    // genau dieses Lied suchen (Titel + Artist müssen passen)
    async function curated(list0, n, rap) {
      const pool = shuffle(list0), out = [];
      for (let i = 0; i < pool.length && out.length < n; i += 6) {
        const batch = pool.slice(i, i + 6);
        const lists = await Promise.all(batch.map(([t, a]) => searchSongs(`${t} ${a}`, cfg.store).catch(() => [])));
        lists.forEach((list, k) => {
          const [t, a] = batch[k];
          if (out.length >= n || seen.has(normTitle(t))) return;
          const okA = x => x.preview && (rap ? rapFit(x, a) : sameArtist(x.artist, a));
          const s = list.find(x => okA(x) && normTitle(x.title) === normTitle(t))
            || list.find(x => okA(x) && normTitle(x.title).startsWith(normTitle(t)));
          if (s) { seen.add(normTitle(t)); out.push({ from: null, song: cleanSong(s) }); }
        });
      }
      return out;
    }
    // Top-Songs bekannter Artists (Rap: nur die 5 bekanntesten Treffer)
    async function byArtist(list0, n, rap) {
      const pool = shuffle(list0), out = [];
      for (let i = 0; i < pool.length && out.length < n; i += 6) {
        const batch = pool.slice(i, i + 6);
        const lists = await Promise.all(batch.map(a => searchSongs(a, cfg.store).catch(() => [])));
        lists.forEach((list, k) => {
          if (out.length >= n) return;
          const ok = list.slice(0, rap ? 5 : 12).filter(s => s.preview && (rap ? rapFit(s, batch[k]) : sameArtist(s.artist, batch[k])) && !seen.has(normTitle(s.title)));
          const s = ok[Math.floor(Math.random() * ok.length)];
          if (s) { seen.add(normTitle(s.title)); out.push({ from: null, song: cleanSong(s) }); }
        });
      }
      return out;
    }
    if (g.settings.qSource === 'drap') {
      for (const [land, n] of landSplit(g, want)) {
        const [hits, names] = RAP_LANDS[land];
        // Mix: bei den kleineren Listen auch Top-Songs der Artists, damit es abwechslungsreich bleibt
        const part = await curated(hits, land === 'de' ? n : Math.ceil(n * 0.6), true);
        part.push(...await byArtist(names, n - part.length, true));
        got.push(...part);
      }
      // falls ein Land zu wenig liefert: mit Deutschrap auffüllen
      if (got.length < want) got.push(...await byArtist(DRAP, want - got.length, true));
    } else if (g.settings.qSource === 'classics') {
      got.push(...await curated(classicsFor(g.settings.pack), want, false));
    } else {
      got.push(...await byArtist(artistsFor(g.settings.pack), want, false));
    }
    loading = false;
    if (S.game !== g || g.phase !== 'qload') return;
    if (!got.length) { toast('Keine Songs gefunden – prüf das Internet.'); g.phase = 'lobby'; return sync(); }
    secret = shuffle(got).filter(x => x.song);
    beginSongs();
  }

  // Liste steht fest: Refrains suchen (max. 2,5 s), dann der erste Song
  async function beginSongs() {
    const g = S.game;
    if (byPlayers(g)) secret = shuffle([...picks.entries()].map(([from, song]) => ({ from, song })));
    if (!secret.length) { toast('Niemand hat einen Song gewählt.'); return isLastRound(g) ? toFinal() : pickPhase(); }
    g.phase = 'qload';
    sync();
    await Promise.race([Promise.all(secret.map(x => findHook(x.song.preview, 10).then(v => { x.song.hook = v; }))), new Promise(r => setTimeout(r, 2500))]);
    if (S.game !== g) return;
    playIdx(0);
  }

  function playIdx(i) {
    const g = S.game;
    const it = secret[i];
    const t = g.settings.qTime || 20;
    // Start an der besten Stelle, aber so, dass die Hörprobe (30 s) bis zum Ende der Ratezeit reicht
    const at = Math.max(0, Math.min((it.song.hook || 0) - 1, 29.5 - t));
    const now = Date.now();
    S.results = []; S.query = '';
    g.q = { idx: i, n: secret.length, from: it.from, preview: it.song.preview, at, startsAt: now + COUNTDOWN_MS, endsAt: now + COUNTDOWN_MS + t * 1000, g: {}, song: null };
    g.phase = 'qguess';
    sync();
  }

  function guess(p, song) {
    const g = S.game, q = g.q;
    if (g.phase !== 'qguess' || !p || p.left || p.id === q.from) return;
    if (Date.now() < q.startsAt - 300) return;
    const st = q.g[p.id] = q.g[p.id] || { tries: 0 };
    if (st.ok || st.tries >= MAX_TRIES) return;
    song = cleanSong(song);
    if (!song) return;
    st.tries += 1;
    const real = secret[q.idx].song;
    if (sameSong(song, real)) {
      st.ok = true;
      st.t = Math.max(0, Date.now() - q.startsAt);
      const total = (q.endsAt - q.startsAt) || 1;
      st.pts = Math.max(30, Math.round(100 - 70 * Math.min(1, st.t / total)) - (st.tries - 1) * 10);
    } else {
      if (sameArtist(song.artist, real.artist)) st.artist = true;
      st.wrong = [...(st.wrong || []), `${song.title} – ${song.artist}`].slice(-3);
    }
    sync();
  }

  function reveal() {
    const g = S.game, q = g.q;
    if (g.phase !== 'qguess') return;
    const it = secret[q.idx];
    const real = it.song;
    let right = 0;
    for (const p of g.players) {
      const st = q.g[p.id];
      let pts = 0;
      if (st?.ok) { pts = st.pts; right += 1; p.hits = (p.hits || 0) + 1; }
      else if (st?.artist) { pts = 20; st.pts = 20; }
      p.last = pts; p.score += pts;
    }
    // Wer den Song ausgesucht hat: Punkte für jeden, der ihn erkannt hat
    const picker = q.from && g.players.find(p => p.id === q.from);
    if (picker) { const b = right * 15; picker.last = b; picker.score += b; q.bonus = b; }
    q.song = { title: real.title, artist: real.artist, album: real.album, year: real.year, art: real.art, url: real.url, preview: real.preview, id: real.id };
    const fast = Object.entries(q.g).filter(([, s]) => s.ok).sort((a, b) => a[1].t - b[1].t)[0];
    g.qh = [...(g.qh || []), { song: { title: real.title, artist: real.artist, art: real.art, url: real.url }, from: q.from, right, fast: fast ? { id: fast[0], t: fast[1].t } : null }];
    g.phase = 'qreveal';
    q.at2 = Date.now();
    sync();
  }

  const isLastRound = g => !byPlayers(g) || g.round >= (g.settings.qRounds || 2);
  function next() {
    const g = S.game;
    if (g.phase !== 'qreveal') return;
    buzz();
    if (g.q.idx + 1 < secret.length) return playIdx(g.q.idx + 1);
    if (!isLastRound(g)) return pickPhase();
    toFinal();
  }
  function toFinal() {
    const g = S.game;
    g.phase = 'final';
    sync();
  }

  // Vom Gast: { t: 'qpick', song } / { t: 'qunpick' } / { t: 'guess', song }
  function message(p, msg) {
    if (S.game?.kind !== 'quiz') return;
    if (msg.t === 'qpick') setPick(p, msg.song);
    if (msg.t === 'qunpick') setPick(p, null);
    if (msg.t === 'guess') guess(p, msg.song);
  }

  /* ---------- eigene Aktionen ---------- */
  function pick(song) {
    S.qPick = song;
    buzz(25);
    if (isHost()) setPick(S.game.players.find(p => p.id === cfg.id), song);
    else { lastSent = Date.now(); S.net?.send(song ? { t: 'qpick', song } : { t: 'qunpick' }); x.render(); }
  }
  function myGuess(song) {
    const g = S.game;
    if (g?.phase !== 'qguess' || !song) return;
    if (Date.now() < g.q.startsAt + off() - 300) { toast('Gleich geht’s los…'); return; }
    if (!cfg.mute) beep([[620, 0, .05]], .1);
    if (isHost()) guess(g.players.find(p => p.id === cfg.id), song);
    else S.net?.send({ t: 'guess', song });
    S.guessing = true;
  }

  /* ---------- Musik ---------- */
  let playedKey = '';
  function music(g) {
    if (g.phase === 'qguess') {
      const k = g.code + g.round + ':' + g.q.idx;
      if (playedKey === k) return;
      playedKey = k;
      preload(g.q.preview);
      player.stop();
      const wait = g.q.startsAt + off() - Date.now();
      const song = { preview: g.q.preview, hook: g.q.at };
      const go = () => { if (S.game?.q?.preview === song.preview && S.game.phase === 'qguess') playSong(song, 250, g.q.at + Math.max(0, (Date.now() - (g.q.startsAt + off())) / 1000)); };
      if (wait > 0) setTimeout(go, wait); else go();
    } else if (g.phase !== 'qreveal') { if (playedKey) { playedKey = ''; player.stop(); } }
  }
  // Zurück in die App: Song an der richtigen Stelle weiterspielen
  function resume() {
    const g = S.game;
    if (!g || g.kind !== 'quiz' || cfg.mute) return;
    if (g.phase === 'qguess') {
      const el = Date.now() - (g.q.startsAt + off());
      if (el > 0 && Date.now() < g.q.endsAt + off()) playSong({ preview: g.q.preview }, 300, g.q.at + el / 1000);
    }
    if (g.phase === 'qreveal' && g.q.song?.preview) playSong(g.q.song, 300, g.q.at);
  }

  /* ---------- tick (alle 250 ms) ---------- */
  let lastSent = 0, mineKey = '';
  function tick() {
    const g = S.game;
    if (!g || g.kind !== 'quiz') return;
    const now = Date.now();
    if (isHost()) {
      if (g.phase === 'qpick') {
        const act = active(g);
        if ((act.length && act.every(p => p.picked)) || now > g.endsAt + 600) { g.phase = 'qload'; beginSongs(); }
      }
      if (g.phase === 'qguess') {
        const gs = guessers(g);
        if (now > g.q.endsAt + 300 || (gs.length && gs.every(p => doneFor(g, p.id)))) reveal();
      }
    } else if (g.phase === 'qpick' && S.qPick) {
      // Wahl kam beim Host nicht an → nochmal schicken
      const mine = g.players.find(p => p.id === cfg.id);
      if (mine && !mine.picked && now - lastSent > 2500) { lastSent = now; S.net?.send({ t: 'qpick', song: S.qPick }); }
    }
    // Rückmeldung auf den eigenen Tipp
    if (g.phase === 'qguess') {
      const st = g.q.g[cfg.id];
      const k = g.round + ':' + g.q.idx + ':' + (st ? st.tries + (st.ok ? 'ok' : '') + (st.artist ? 'a' : '') : '');
      if (k !== mineKey) {
        const prevIdx = mineKey.split(':').slice(0, 2).join(':');
        if (st && prevIdx === g.round + ':' + g.q.idx) {
          S.guessing = false;
          if (st.ok) { toast(`✅ Richtig! +${st.pts}`); if (!cfg.mute) beep([[660, 0, .08], [880, .09, .08], [1320, .18, .18]]); buzz([30, 40, 30]); confetti(70, true); }
          else if (st.tries >= MAX_TRIES) { toast('❌ Keine Versuche mehr'); if (!cfg.mute) beep([[300, 0, .25]]); }
          else { toast(st.artist ? '🎤 Artist stimmt – aber ein anderer Song!' : '❌ Leider falsch'); if (!cfg.mute) beep([[340, 0, .12], [260, .13, .2]]); buzz(40); }
        }
        mineKey = k;
        x.render(true);
      }
      // Countdown und Zeitbalken
      const left = Math.max(0, g.q.endsAt + off() - now);
      const pre = g.q.startsAt + off() - now;
      const el = document.getElementById('qtime');
      if (el) el.textContent = pre > 0 ? '' : Math.ceil(left / 1000) + ' s';
      const bar = document.getElementById('qbar');
      if (bar) bar.style.width = (pre > 0 ? 100 : left / ((g.q.endsAt - g.q.startsAt) || 1) * 100) + '%';
      const cd = document.getElementById('qcd');
      if (cd) { const n = Math.ceil(pre / 1000); cd.textContent = n > 0 ? n : ''; cd.classList.toggle('on', n > 0); }
      document.querySelector('.qdisc')?.classList.toggle('spin', pre <= 0);
    }
    if (g.phase === 'qpick') {
      const el = document.getElementById('timer');
      if (el) {
        const left = Math.max(0, g.endsAt + off() - now), s = Math.ceil(left / 1000);
        el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
        el.classList.toggle('hurry', s <= 10);
        const bar = document.getElementById('tbar');
        if (bar) bar.style.width = (left / (g.settings.time * 1000) * 100) + '%';
      }
    }
  }

  /* ---------- Ansichten ---------- */
  const pname = (g, id) => esc(g.players.find(p => p.id === id)?.name || '?');
  const head = (g, right = '') => `<div class="themehead small qhead"><div class="th-top"><span class="rbadge">${g.q ? `Song ${g.q.idx + 1}/${g.q.n}` : byPlayers(g) ? `Runde ${g.round}/${g.settings.qRounds || 2}` : ''}</span>${right}</div>
    <div class="th-title"><span>🎧</span>Errate den Song</div></div>`;

  function status(g) {
    return `<div class="qstatus">${guessers(g).map(p => {
      const st = g.q.g[p.id];
      const c = st?.ok ? 'ok' : st && st.tries >= MAX_TRIES ? 'out' : st?.tries ? 'try' : '';
      return `<span class="qs ${c}" title="${esc(p.name)}">${esc(p.avatar)}<i>${st?.ok ? '✓' : c === 'out' ? '✗' : st?.tries ? st.tries + '/' + MAX_TRIES : '…'}</i></span>`;
    }).join('')}</div>`;
  }

  function vPick() {
    const g = S.game;
    const mine = g.players.find(p => p.id === cfg.id);
    const top = `<div class="themehead qhead"><div class="th-top"><span class="rbadge">Runde ${g.round}/${g.settings.qRounds || 2}</span><span class="timer" id="timer"></span></div>
      <div class="th-title"><span>🤫</span>Such einen Song zum Erraten</div><div class="tbar"><i id="tbar"></i></div></div>`;
    if (S.qPick && mine?.picked) {
      return `<section class="screen pick">${top}
        <div class="card chosen"><p class="lbl">Dein geheimer Song</p>
          <div class="song big">${cover(S.qPick, 'lg')}<div class="meta"><b>${esc(S.qPick.title)}</b><span>${esc(S.qPick.artist)}</span></div></div>
          <button class="btn" data-act="qunpick">Doch anders entscheiden</button></div>
        <div class="card"><p class="lbl">Wer ist fertig?</p>${x.playersList(g, true)}</div>
        <p class="hint center">Du bekommst 15 Punkte für jeden, der deinen Song erkennt.</p>
      </section>`;
    }
    return `<section class="screen pick">${top}
      <p class="tdesc">Die anderen müssen ihn erraten. Zu leicht ist langweilig, zu schwer bringt dir keine Punkte!</p>
      <div class="search"><input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Song oder Artist suchen…" value="${esc(S.query)}"></div>
      <div id="results" class="results">${x.resultsHtml()}</div>
      <div class="donebar" id="donebar">${x.doneBar(g)}</div>
    </section>`;
  }

  function vLoad() {
    const g = S.game;
    return `<section class="screen center-screen"><div class="bigicon pulse">🎧</div><h2>${byPlayers(g) ? 'Songs werden gemischt…' : g.settings.qSource === 'classics' ? 'Die App sucht Klassiker aus…' : g.settings.qSource === 'drap' ? 'Die App sucht Rap-Hits aus…' : 'Die App sucht Hits aus…'}</h2><p class="hint">Gleich geht's los. Ohren auf!</p></section>`;
  }

  function vGuess() {
    const g = S.game, q = g.q;
    const st = q.g[cfg.id];
    const mine = q.from === cfg.id;
    const from = q.from ? `<span class="jbadge">Song von ${pname(g, q.from)}</span>` : (g.settings.qSource === 'classics' ? '<span class="jbadge">🏆 Klassiker</span>' : g.settings.qSource === 'drap' ? '<span class="jbadge">🔥 Rap</span>' : '<span class="jbadge">🎲 Zufallssong</span>');
    let body;
    if (mine) body = `<div class="card center qmine">🤫 <b>Das ist dein Song.</b><p class="hint">Schau zu, wer ihn erkennt. Pro Treffer +15 für dich.</p></div>`;
    else if (!g.players.find(p => p.id === cfg.id && !p.left)) body = `<p class="hint center">Du schaust zu.</p>`;
    else if (st?.ok) body = `<div class="card center qok">✅ <b>Richtig!</b> +${st.pts} Punkte<p class="hint">nach ${(st.t / 1000).toFixed(1)} s</p></div>`;
    else if (st && st.tries >= MAX_TRIES) body = `<div class="card center qout">❌ <b>Keine Versuche mehr.</b><p class="hint">Gleich wird aufgelöst…</p></div>`;
    else body = `
      <div class="qtries">${Array.from({ length: MAX_TRIES }, (_, i) => `<i class="${i < (st?.tries || 0) ? 'used' : ''}"></i>`).join('')}<span>${MAX_TRIES - (st?.tries || 0)} ${MAX_TRIES - (st?.tries || 0) === 1 ? 'Versuch' : 'Versuche'}</span>${st?.artist ? '<b class="qhint">🎤 Artist stimmt!</b>' : ''}</div>
      <div class="search"><input id="q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Welcher Song ist das? Titel oder Artist…" value="${esc(S.query)}"></div>
      ${st?.wrong?.length ? `<p class="qwrong">${st.wrong.map(w => `❌ ${esc(w)}`).join('<br>')}</p>` : ''}
      <div id="results" class="results qresults">${x.resultsHtml()}</div>`;
    return `<section class="screen qguess">
      ${head(g, from)}
      <div class="qplayer"><div class="qdisc"><span>♪</span></div><div class="qcd" id="qcd"></div>
        <div class="eqbars"><i></i><i></i><i></i><i></i><i></i></div></div>
      <div class="lbar qbarw"><i id="qbar"></i></div><span class="ltime" id="qtime"></span>
      <div id="qstat">${status(g)}</div>
      ${body}
      ${!mine && !st?.ok ? '<p class="hint center tiny">Tipp auf den richtigen Treffer. Schneller = mehr Punkte (100 → 30). Nur Artist richtig: 20.</p>' : ''}
    </section>`;
  }

  function vReveal() {
    const g = S.game, q = g.q, s = q.song;
    const rows = g.players.filter(p => p.id !== q.from && (!p.left || q.g[p.id])).map(p => ({ p, st: q.g[p.id] }))
      .sort((a, b) => (b.st?.ok ? 1 : 0) - (a.st?.ok ? 1 : 0) || (a.st?.t ?? 1e9) - (b.st?.t ?? 1e9));
    const last = q.idx + 1 >= q.n;
    return `<section class="screen reveal qreveal">
      ${head(g, q.from ? `<span class="jbadge">Song von ${pname(g, q.from)}</span>` : '')}
      <div class="rcard win qsong">
        <div class="song">${cover(s, 'xl')}</div>
        <h3>${esc(s.title)}</h3>
        <p class="hint">${esc(s.artist)}${s.year ? ' · ' + s.year : ''}</p>
      </div>
      <div class="card"><p class="lbl">Wer hat's erkannt?</p>
        <ul class="qlist">${rows.map(({ p, st }) => `<li class="${st?.ok ? 'ok' : ''}">${avatarEl(p)}<span class="pn">${esc(p.name)}</span>${st?.ok ? `<small>${(st.t / 1000).toFixed(1)} s</small><b>+${st.pts}</b>` : st?.artist ? '<small>nur Artist</small><b>+20</b>' : '<small>nicht erkannt</small><b>0</b>'}</li>`).join('') || '<li class="hint">Keiner hat mitgeraten.</li>'}
        ${q.from ? `<li class="pick">${avatarEl(g.players.find(p => p.id === q.from) || { avatar: '❓' })}<span class="pn">${pname(g, q.from)} <small>(hat ihn ausgesucht)</small></span><b>+${q.bonus || 0}</b></li>` : ''}</ul>
      </div>
      <div class="card"><p class="lbl">Zwischenstand</p>${scoreTable(g)}</div>
      <a class="btn amusic" href="${esc(appleLink(s))}" target="_blank" rel="noopener">🍎 Zu Apple Music ↗</a>
      <div class="sticky">${isHost() ? `<button class="btn primary big" data-act="qnext">${last ? (isLastRound(g) ? '🏁 Endergebnis' : '▶ Nächste Runde') : '⏭ Nächster Song'}</button>` : '<p class="hint center">Warte auf den Host…</p>'}</div>
    </section>`;
  }

  function vFinal() {
    const g = S.game;
    const list = [...g.players].sort((a, b) => (a.left ? 1 : 0) - (b.left ? 1 : 0) || b.score - a.score);
    const pod = [list[1], list[0], list[2]];
    const fastest = (g.qh || []).filter(h => h.fast).sort((a, b) => a.fast.t - b.fast.t)[0];
    const sharp = [...g.players].sort((a, b) => (b.hits || 0) - (a.hits || 0))[0];
    return `<section class="screen final qfinal">
      <h2 class="h-center">🏆 Endergebnis</h2>
      <p class="hint center">🎧 Errate den Song</p>
      ${g.forfeit ? `<div class="card center forfeit">🏳️ <b>${esc(g.forfeit.by)}</b> hat aufgegeben${list[0] && !list[0].left ? ` – <b>${esc(list[0].name)}</b> gewinnt automatisch!` : '.'}</div>` : ''}
      <div class="podium">${pod.map((p, i) => p ? `<div class="pd p${[2, 1, 3][i]}">${avatarEl(p, 'big')}<b>${esc(p.name)}</b><span>${p.score}</span><div class="block">${[2, 1, 3][i]}</div></div>` : '<div class="pd"></div>').join('')}</div>
      <div class="awards">
        <div class="award gold"><span>🏆</span><small>Sieger</small><b>${esc(list[0]?.name || '–')}</b></div>
        <div class="award"><span>⚡</span><small>Schnellster Treffer</small><b>${fastest ? `${pname(g, fastest.fast.id)} · ${(fastest.fast.t / 1000).toFixed(1)} s` : '–'}</b></div>
        <div class="award"><span>🎯</span><small>Meiste Treffer</small><b>${sharp?.hits ? `${esc(sharp.name)} · ${sharp.hits}` : '–'}</b></div>
      </div>
      <div class="card">${scoreTable(g)}</div>
      ${rivalCard(g)}
      ${x.extraFinal ? x.extraFinal(g) : ''}
      <div class="card"><p class="lbl">Alle Songs</p><ul class="hist qhist">${(g.qh || []).map(h => `<li><i class="hcov">${cover(h.song)}</i><div><b>${esc(h.song.title)}</b><small class="hsong">${esc(h.song.artist)}</small><small>${h.right} richtig${h.from ? ' · von ' + pname(g, h.from) : ''}</small></div><a class="am-mini" href="${esc(appleLink(h.song))}" target="_blank" rel="noopener" aria-label="In Apple Music öffnen">🍎</a></li>`).join('')}</ul></div>
      ${isHost() ? `<button class="btn primary big" data-act="restart">🔁 Nochmal spielen</button>` : `<p class="hint center">Der Host kann eine neue Partie starten.</p>`}
      <button class="btn" data-act="leave">Beenden</button>
    </section>`;
  }

  function view() {
    const g = S.game;
    music(g);
    if (g.phase === 'qpick') return vPick();
    if (g.phase === 'qload') return vLoad();
    if (g.phase === 'qguess') return vGuess();
    if (g.phase === 'qreveal') return vReveal();
    return vFinal();
  }

  // Schlüssel fürs Neuzeichnen. Gleicher Schlüssel → nur die Statuszeile aktualisieren (Suchfeld behält den Fokus).
  function key(g) {
    const st = g.q?.g?.[cfg.id];
    const mine = g.players.find(p => p.id === cfg.id);
    return g.phase + ':' + g.round + ':' + (g.q?.idx ?? '') + (g.phase === 'qpick' ? (S.qPick && mine?.picked ? 'c' : 's') : '')
      + (g.phase === 'qguess' ? ':' + (st ? st.tries + (st.ok ? 'ok' : '') + (st.artist ? 'a' : '') : '') : '');
  }
  function patch() {
    const g = S.game;
    if (g.phase === 'qguess') { const el = document.getElementById('qstat'); if (el) el.innerHTML = status(g); return true; }
    if (g.phase === 'qpick') { const el = document.getElementById('donebar'); if (el) el.innerHTML = x.doneBar(g); return !!el; }
    return false;
  }

  function lobbySettings(g) {
    const s = g.settings;
    const seg = (k, opts, cur) => `<div class="seg" data-set="${k}">${opts.map(([v, l]) => `<button data-v="${v}" class="${cur === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    return `
      <p class="lbl">Wer sucht die Songs aus?</p>
      ${seg('qSource', [['players', '🤫 Spieler'], ['classics', '🏆 Klassiker'], ['drap', '🔥 Rap'], ['app', '🎲 Zufall']], s.qSource || 'players')}
      <p class="hint">${byPlayers(g) ? 'Jeder sucht heimlich einen Song aus Apple Music, die anderen müssen ihn erraten.' : s.qSource === 'classics' ? 'Die App wählt berühmte Lieder, die fast jeder kennt: Hip-Hop-Klassiker, Pop-Hits und Welthits. Alle raten gleichzeitig.' : s.qSource === 'drap' ? `Die größten Rap-Hits: 🇩🇪 Capital Bra, Haftbefehl, Xatar, Bonez MC & RAF Camora, Apache 207 … · 🇫🇷 Jul, Gims, Ninho, PNL, DTF, MMZ … · 🇳🇱 3robi, Rockywhereyoubeen, Boef, Lijpe, Frenna … Alle raten gleichzeitig.` : 'Die App spielt zufällige Hits bekannter Artists. Alle raten gleichzeitig.'}</p>
      ${byPlayers(g) ? `
      <p class="lbl">Runden (jeder wählt pro Runde einen Song)</p>
      ${seg('qRounds', [[1, '1'], [2, '2'], [3, '3'], [5, '5']], s.qRounds || 2)}
      <p class="lbl">Zeit zum Aussuchen</p>
      ${seg('time', [[45, '45s'], [60, '60s'], [90, '90s'], [120, '2m']], s.time)}` : `
      ${s.qSource === 'drap' ? `<p class="lbl">Welcher Rap?</p>
      ${seg('rapLand', [['all', '🌍 Mix'], ['de', '🇩🇪 Deutsch'], ['fr', '🇫🇷 Franz.'], ['nl', '🇳🇱 Niederl.']], rapLand(g))}` : `<p class="lbl">Musik</p>
      ${seg('pack', s.qSource === 'classics' ? [['rap', '🎤 Hip-Hop'], ['pop', '📱 Pop'], ['mix', '🌍 Alles']] : [['rap', '🎤 Rap'], ['pop', '📱 Pop'], ['mix', '🔀 Mix']], s.pack || 'rap')}`}
      <p class="lbl">Anzahl Songs</p>
      ${seg('qSongs', [[5, '5'], [10, '10'], [15, '15'], [20, '20']], s.qSongs || 10)}`}
      <p class="lbl">Zeit zum Raten</p>
      ${seg('qTime', [[15, '15s'], [20, '20s'], [30, '30s']], s.qTime || 20)}`;
  }
  function lobbyHint(g) {
    const s = g.settings;
    return `🎧 Errate den Song · ${byPlayers(g) ? `🤫 Spieler wählen · ${s.qRounds || 2} ${(s.qRounds || 2) === 1 ? 'Runde' : 'Runden'}` : s.qSource === 'classics' ? `🏆 ${s.qSongs || 10} Klassiker` : s.qSource === 'drap' ? `${({ de: '🇩🇪', fr: '🇫🇷', nl: '🇳🇱' })[rapLand(g)] || '🔥'} ${s.qSongs || 10} Rap-Hits` : `🎲 ${s.qSongs || 10} Zufallssongs`} · ${s.qTime || 20}s zum Raten`;
  }

  return {
    start, message, tick, view, key, patch, next, pick, guess: myGuess, resume, lobbySettings, lobbyHint,
    secret: () => ({ secret, picks: [...picks] }),
    restore: d => { secret = d?.secret || []; picks.clear(); (d?.picks || []).forEach(([k, v]) => picks.set(k, v)); if (S.game?.phase === 'qload' && !loading) { if (secret.length) beginSongs(); else if (byPlayers(S.game)) beginSongs(); else loadAppSongs(); } },
    reset: () => { secret = []; picks.clear(); playedKey = ''; },
  };
}
