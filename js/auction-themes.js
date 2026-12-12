// Themen fürs Bieterduell.
// Jeder Gegenstand: [Emoji, Name, Wert 1–10]. Der Wert ist geheim und dient der App-Jury
// (ohne KI-Key) als Maß, wie stark das Teil fürs Loadout ist.
const A = (id, e, t, d, items) => ({ id, e, t, d, items });

export const AUCTION_THEMES = [
  A('wohnzimmer', '🛋️', 'Das perfekte Wohnzimmer', 'Richte das gemütlichste und schönste Wohnzimmer ein.', [
    ['🛋️', 'Riesiges Kuschelsofa', 9], ['📺', '85-Zoll-OLED-Fernseher', 9], ['🔥', 'Echter Kamin', 8], ['🪴', 'Dschungel aus Zimmerpflanzen', 6],
    ['🖼️', 'Kunst-Bilder für die Wand', 5], ['💡', 'Stehlampe mit warmem Licht', 5], ['🧶', 'Flauschiger Teppich', 5], ['🎱', 'Billardtisch', 7],
    ['🪟', 'Bodentiefe Fenster mit Bergblick', 10], ['🔊', 'Surround-Soundsystem', 8], ['🐠', 'Großes Aquarium', 6], ['📚', 'Bücherwand mit Leiter', 5],
    ['🕹️', 'Retro-Arcade-Automat', 6], ['🪑', 'Designer-Sessel', 4], ['🍸', 'Eigene Hausbar', 7], ['🌈', 'LED-Strips überall', 3],
    ['🧸', 'Riesiger Sitzsack', 4], ['🎹', 'Flügel', 6],
  ]),
  A('schlafzimmer', '🛏️', 'Das Traum-Schlafzimmer', 'Dein Rückzugsort: Hier willst du nie wieder aufstehen.', [
    ['🛏️', 'King-Size-Boxspringbett', 9], ['👗', 'Begehbarer Kleiderschrank', 9], ['🌌', 'Sternenhimmel-Decke', 7], ['🪞', 'Hollywood-Schminkspiegel', 6],
    ['📺', 'Fernseher, der aus dem Bett fährt', 8], ['🛁', 'Eigenes Bad mit Regendusche', 9], ['🌿', 'Balkon mit Hängematte', 7], ['🕯️', 'Duftkerzen-Sammlung', 3],
    ['❄️', 'Leise Klimaanlage', 7], ['🧸', 'Kuscheltier-Armee', 2], ['🎧', 'Bett mit eingebauten Lautsprechern', 5], ['🪟', 'Verdunkelungs-Rollos', 5],
    ['🧺', 'Hängesessel', 4], ['🍫', 'Mini-Kühlschrank mit Snacks', 6], ['🐈', 'Katze, die mitkuschelt', 6], ['💡', 'Smart-Licht mit Sonnenaufgang', 5],
  ]),
  A('gaming', '🎮', 'Das ultimative Gaming-Zimmer', 'Setup, Stuhl, Licht: Bau dir die perfekte Zocker-Höhle.', [
    ['🖥️', 'High-End-Gaming-PC', 10], ['🪑', 'Premium-Gaming-Stuhl', 7], ['🖥️', '3 Curved-Monitore', 8], ['🎮', 'PS5 + Xbox + Switch', 8],
    ['🥽', 'VR-Brille', 6], ['🌈', 'RGB-Beleuchtung im ganzen Raum', 4], ['🎧', 'Profi-Headset', 6], ['⌨️', 'Mechanische Tastatur', 4],
    ['🏎️', 'Rennsimulator mit Cockpit', 8], ['🥤', 'Energy-Kühlschrank', 4], ['🛋️', 'Kinosofa für Couch-Koop', 6], ['📹', 'Streaming-Setup mit Kamera', 6],
    ['🔇', 'Schalldichte Wände', 5], ['🍕', 'Pizza-Lieferung auf Lebenszeit', 7], ['🕹️', 'Retro-Konsolen-Sammlung', 5], ['🌐', 'Glasfaser 10 Gbit/s', 7],
  ]),
  A('superkraefte', '🦸', 'Die besten Superkräfte', 'Stell dir das stärkste Superhelden-Paket zusammen.', [
    ['✈️', 'Fliegen', 9], ['🫥', 'Unsichtbarkeit', 8], ['⏳', 'Zeit anhalten', 10], ['🌀', 'Teleportation', 10],
    ['🧠', 'Gedanken lesen', 8], ['💪', 'Superkraft (unendlich stark)', 7], ['⚡', 'Blitzschnell rennen', 7], ['❤️‍🩹', 'Selbstheilung', 8],
    ['🔥', 'Feuer kontrollieren', 7], ['🌊', 'Unter Wasser atmen', 4], ['🐾', 'Mit Tieren sprechen', 4], ['🗣️', 'Alle Sprachen sprechen', 6],
    ['🧲', 'Telekinese', 9], ['👯', 'Klonen', 7], ['🔮', 'In die Zukunft sehen', 9], ['🦎', 'Wände hochlaufen', 4],
    ['🎭', 'Gestalt wandeln', 8], ['😴', 'Nie wieder schlafen müssen', 5],
  ]),
  A('auto', '🏎️', 'Deine Traumgarage', 'Drei Plätze in der Garage: Welche Autos stellst du rein?', [
    ['🏎️', 'Lamborghini Aventador', 9], ['🚗', 'Porsche 911 Turbo S', 9], ['🚙', 'Mercedes G 63 AMG', 9], ['⚡', 'Tesla Model S Plaid', 7],
    ['🏁', 'Ferrari SF90', 10], ['🚘', 'BMW M4 Competition', 8], ['🚐', 'VW-Bus Camper', 5], ['🛻', 'Ford Raptor', 6],
    ['👑', 'Rolls-Royce Cullinan', 9], ['🚗', 'Golf 8 GTI', 5], ['🏎️', 'Bugatti Chiron', 10], ['🚙', 'Range Rover Sport', 7],
    ['🚗', 'Audi RS6 Avant', 8], ['🕰️', 'Oldtimer-Mustang 1967', 7], ['🛵', 'Vespa', 2], ['🚗', 'Fiat Panda', 1],
    ['🏍️', 'Ducati Panigale', 6], ['🚗', 'Nissan GT-R', 8],
  ]),
  A('tuning', '🔧', 'Auto-Tuning', 'Mach aus einem normalen Auto ein echtes Biest.', [
    ['🔥', 'Turbo-Upgrade +200 PS', 10], ['💨', 'Klappenauspuff mit Knall', 8], ['⬇️', 'Luftfahrwerk (tiefer)', 8], ['🛞', '20-Zoll-Felgen', 7],
    ['🌈', 'Unterboden-Neon', 4], ['🎨', 'Mattschwarze Folie', 6], ['🪽', 'Riesiger Heckspoiler', 5], ['🔊', 'Bass-Anlage im Kofferraum', 6],
    ['🛑', 'Keramik-Bremsen', 7], ['💺', 'Sportsitze aus Carbon', 6], ['🕶️', 'Getönte Scheiben', 5], ['💡', 'Laser-Scheinwerfer', 5],
    ['🧪', 'Lachgas-Einspritzung', 8], ['🏁', 'Bodykit im Rennlook', 6], ['📱', 'Riesen-Display im Cockpit', 4], ['✨', 'Sternenhimmel im Dach', 6],
  ]),
  A('garten', '🌳', 'Der Traumgarten', 'Gestalte den schönsten Garten der Nachbarschaft.', [
    ['🏊', 'Infinity-Pool', 10], ['🔥', 'Feuerstelle mit Lounge', 7], ['🍖', 'Profi-Outdoor-Küche', 8], ['🛖', 'Baumhaus', 6],
    ['🛁', 'Whirlpool', 9], ['🌸', 'Blumenbeete in allen Farben', 5], ['🍎', 'Obstbäume', 5], ['⛲', 'Springbrunnen mit Teich', 6],
    ['🎾', 'Tennisplatz', 7], ['🌴', 'Palmen und Sandstrand', 8], ['🎥', 'Freiluft-Kino', 7], ['🐔', 'Hühner mit Stall', 3],
    ['🥬', 'Gemüsebeet', 3], ['🪢', 'Hängematte zwischen Bäumen', 4], ['💡', 'Lichterketten überall', 4], ['🏀', 'Basketballkorb', 4],
    ['🧖', 'Gartensauna', 7], ['🤖', 'Mähroboter', 3],
  ]),
  A('villa', '🏰', 'Die Traumvilla', 'Welche Extras darf deine Villa auf keinen Fall missen?', [
    ['🎬', 'Heimkino', 8], ['🏊', 'Indoor-Pool', 9], ['🏋️', 'Fitnessstudio', 6], ['🚁', 'Hubschrauberlandeplatz', 8],
    ['🍷', 'Weinkeller', 5], ['🎳', 'Bowlingbahn', 7], ['🛗', 'Aufzug', 4], ['🌆', 'Dachterrasse mit Skyline', 9],
    ['🧖', 'Spa mit Sauna', 7], ['🚗', 'Tiefgarage für 10 Autos', 7], ['🧑‍🍳', 'Privatkoch', 9], ['🔒', 'Panic Room', 5],
    ['🎤', 'Tonstudio', 6], ['🌊', 'Direkter Meerzugang', 10], ['📚', 'Geheime Bibliothek hinter Regal', 6], ['🐕', 'Hundehaus mit Pool', 3],
  ]),
  A('insel', '🏝️', 'Überleben auf der einsamen Insel', 'Du strandest auf einer Insel. Was nimmst du mit?', [
    ['🔪', 'Survival-Messer', 9], ['🔥', 'Feuerstarter', 9], ['💧', 'Wasserfilter', 10], ['🏕️', 'Zelt', 7],
    ['🎣', 'Angelausrüstung', 7], ['🛶', 'Schlauchboot', 6], ['📻', 'Funkgerät', 8], ['🩹', 'Erste-Hilfe-Kasten', 8],
    ['🔦', 'Taschenlampe mit Solar', 5], ['🪢', 'Seil (50 m)', 6], ['📖', 'Survival-Handbuch', 5], ['🍫', 'Kiste Schokolade', 3],
    ['🏐', 'Volleyball als Freund', 2], ['🪓', 'Axt', 7], ['🧴', 'Sonnencreme', 4], ['📱', 'Handy ohne Netz', 1],
    ['🐕', 'Treuer Hund', 6], ['🗺️', 'Karte der Insel', 6],
  ]),
  A('zombie', '🧟', 'Zombie-Apokalypse', 'Die Zombies kommen! Stell dir das beste Überlebens-Kit zusammen.', [
    ['🏰', 'Bunker mit Vorräten', 10], ['🚙', 'Gepanzerter Geländewagen', 9], ['🏏', 'Baseballschläger mit Nägeln', 6], ['🏹', 'Armbrust', 7],
    ['🥫', 'Dosenvorrat für ein Jahr', 8], ['💊', 'Medizin-Rucksack', 8], ['🛡️', 'Schutzanzug', 7], ['🔦', 'Nachtsichtgerät', 6],
    ['🧑‍🔬', 'Wissenschaftler (sucht Heilmittel)', 8], ['🐕', 'Wachhund', 6], ['⛽', 'Kanister Benzin', 5], ['🗺️', 'Karte mit sicheren Zonen', 6],
    ['🛹', 'Skateboard', 1], ['🪚', 'Kettensäge', 6], ['📻', 'Funkgerät', 5], ['🧱', 'Material für Barrikaden', 5],
  ]),
  A('drip', '👟', 'Das krasseste Outfit', 'Stell dir den härtesten Drip zusammen.', [
    ['👟', 'Limitierte Sneaker', 9], ['🧥', 'Designer-Jacke', 8], ['⌚', 'Rolex', 9], ['🕶️', 'Designer-Sonnenbrille', 6],
    ['⛓️', 'Goldkette', 7], ['👜', 'Luxus-Tasche', 7], ['🧢', 'Vintage-Cap', 4], ['👖', 'Perfekt sitzende Jeans', 5],
    ['💍', 'Diamant-Ring', 7], ['🧣', 'Kaschmir-Schal', 4], ['🎒', 'Designer-Rucksack', 5], ['👕', 'Weißes Basic-Shirt', 3],
    ['🧦', 'Lustige Socken', 1], ['💇', 'Frischer Haarschnitt', 6], ['🌸', 'Teures Parfüm', 6], ['🧤', 'Lederhandschuhe', 2],
  ]),
  A('fastfood', '🍔', 'Das perfekte Fast-Food-Menü', 'Bau dir das leckerste Menü, das es je gab.', [
    ['🍔', 'Doppel-Smashburger', 9], ['🍟', 'Trüffel-Pommes', 8], ['🍕', 'Pizza Margherita aus dem Steinofen', 8], ['🌯', 'Döner mit allem', 9],
    ['🍗', 'Crispy Chicken Wings', 8], ['🌮', 'Tacos', 7], ['🍦', 'Softeis mit Topping', 6], ['🥤', 'Riesen-Milchshake', 6],
    ['🧅', 'Zwiebelringe', 5], ['🍩', 'Donuts', 5], ['🥗', 'Beilagensalat', 2], ['🌭', 'Hotdog', 6],
    ['🍣', 'Sushi-Platte', 7], ['🧀', 'Mozzarella-Sticks', 6], ['🥙', 'Falafel-Wrap', 6], ['🍪', 'Warme Cookies', 6],
  ]),
  A('urlaub', '✈️', 'Der perfekte Urlaub', 'Plane den Urlaub, von dem alle reden werden.', [
    ['🏝️', 'Malediven-Wasserbungalow', 10], ['🛩️', 'Flug in der First Class', 8], ['🛥️', 'Eigene Yacht für eine Woche', 9], ['🏨', '5-Sterne-Hotel', 7],
    ['🗼', 'Städtetrip nach Paris', 6], ['🗽', 'Rundreise durch New York', 7], ['🏔️', 'Skihütte in den Alpen', 7], ['🦁', 'Safari in Afrika', 8],
    ['🎢', 'VIP-Pass für Disneyland', 6], ['🤿', 'Tauchkurs am Korallenriff', 6], ['🍝', 'Essen in Italien', 6], ['🎆', 'Silvester in Dubai', 8],
    ['🚐', 'Roadtrip im Camper', 5], ['🏕️', 'Zelten am See', 3], ['🌋', 'Wanderung auf einen Vulkan', 5], ['💆', 'Wellness-Tag', 5],
  ]),
  A('party', '🎉', 'Die legendärste Hausparty', 'Plane die Party, über die alle noch Jahre reden.', [
    ['🎧', 'Star-DJ', 9], ['🔊', 'Club-Soundanlage', 8], ['🍹', 'Cocktailbar mit Barkeeper', 8], ['💡', 'Lichtshow mit Laser', 7],
    ['🍕', 'Food-Trucks', 7], ['🫧', 'Schaumparty', 6], ['📸', 'Fotobox mit Requisiten', 5], ['🏊', 'Pool-Party', 8],
    ['🎤', 'Karaoke-Bühne', 6], ['🎆', 'Feuerwerk um Mitternacht', 8], ['🎈', 'Deko & Luftballons', 3], ['🕺', 'Tanzfläche mit Leuchtboden', 7],
    ['🧊', 'Ice-Luge (Eisrutsche)', 5], ['🎮', 'Gaming-Ecke', 4], ['🛡️', 'Türsteher', 5], ['⭐', 'Promi-Gast', 9],
  ]),
  A('haustiere', '🐶', 'Deine Traum-Haustiere', 'Wähle die besten Mitbewohner mit Fell, Federn oder Schuppen.', [
    ['🐕', 'Golden Retriever', 9], ['🐈', 'Flauschige Katze', 8], ['🐎', 'Eigenes Pferd', 7], ['🐧', 'Pinguin', 6],
    ['🦜', 'Sprechender Papagei', 6], ['🐍', 'Python', 4], ['🐢', 'Schildkröte', 4], ['🐹', 'Hamster', 3],
    ['🦊', 'Zahmer Fuchs', 7], ['🐼', 'Mini-Panda', 9], ['🐬', 'Delfin im Pool', 8], ['🦙', 'Alpaka', 6],
    ['🐷', 'Minischwein', 5], ['🐠', 'Goldfisch', 1], ['🦉', 'Eule', 5], ['🐺', 'Wolf', 7],
  ]),
  A('heist', '💰', 'Das Bankraub-Team', 'Stell die Crew für den Coup des Jahrhunderts zusammen (nur im Spiel!).', [
    ['🧠', 'Genialer Planer', 10], ['💻', 'Hacker', 9], ['🚗', 'Fluchtwagen-Fahrer', 9], ['🔐', 'Tresorknacker', 9],
    ['🎭', 'Meister der Verkleidung', 7], ['🤸', 'Akrobat für die Laser', 7], ['🗣️', 'Ablenkungs-Profi', 6], ['💪', 'Muskelpaket', 5],
    ['🕵️', 'Insider in der Bank', 9], ['🚁', 'Hubschrauber-Pilot', 7], ['🧪', 'Chemiker', 5], ['📸', 'Fälscher', 6],
    ['🐒', 'Trainierter Affe', 3], ['🤡', 'Clown', 1], ['🔭', 'Späher', 5], ['💼', 'Anwalt', 6],
  ]),
  A('fussball', '⚽', 'Deine Fußball-Traumelf', 'Kauf dir die Stars für dein Team.', [
    ['🐐', 'Lionel Messi', 10], ['🔥', 'Cristiano Ronaldo', 10], ['⚡', 'Kylian Mbappé', 9], ['🤖', 'Erling Haaland', 9],
    ['🧱', 'Virgil van Dijk', 8], ['🧤', 'Manuel Neuer', 8], ['🎯', 'Kevin De Bruyne', 8], ['🇩🇪', 'Jamal Musiala', 8],
    ['🦁', 'Jude Bellingham', 9], ['🇪🇸', 'Lamine Yamal', 9], ['🇩🇪', 'Florian Wirtz', 8], ['🇧🇷', 'Vinícius Júnior', 9],
    ['🇪🇬', 'Mohamed Salah', 8], ['🛡️', 'Antonio Rüdiger', 7], ['🧓', 'Trainer mit Erfahrung', 6], ['🍀', 'Glücksbringer-Maskottchen', 1],
  ]),
  A('rapcrew', '🎤', 'Die Rap-Crew fürs Album', 'Wer rappt auf deinem Album? Kauf dir die Features.', [
    ['🦉', 'Drake', 9], ['🌵', 'Travis Scott', 9], ['👑', 'Kendrick Lamar', 10], ['🇩🇪', 'Capital Bra', 7],
    ['🥊', 'Kollegah', 7], ['🧊', 'Apache 207', 8], ['🇫🇷', 'Ninho', 8], ['🇫🇷', 'PNL', 8],
    ['🇳🇱', 'Lil Kleine', 5], ['🇳🇱', 'Boef', 6], ['🎹', 'Metro Boomin als Produzent', 9], ['🇬🇧', 'Central Cee', 8],
    ['🇩🇪', 'Luciano', 7], ['🇩🇪', 'RAF Camora', 8], ['🎙️', 'Ghostwriter', 4], ['📀', 'Eigenes Label', 6],
  ]),
];

export const auctionTheme = id => AUCTION_THEMES.find(t => t.id === id);
