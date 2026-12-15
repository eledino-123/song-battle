// „Was ist neu“: Neueste Version oben.
// REGEL: Jedes Update mit neuen/geänderten Funktionen bekommt einen NEUEN Eintrag mit höherer `version`.
// Die App zeigt beim nächsten Öffnen alle Einträge, die man noch nicht gesehen hat
// (und den obersten nochmals, falls sein Inhalt nachträglich geändert wurde).
// Jedes Item: [Emoji, Überschrift, Text]

export const CHANGELOG = [
  {
    version: 35,
    date: '2026-12-15',
    title: 'Neue App: HelpCam 📸',
    app: { name: 'HelpCam', url: 'https://eledino-123.github.io/helpcam/', icon: 'icons/helpcam.png', tagline: 'Die Kamera, die dein bestes Foto findet', button: '📸 HelpCam ausprobieren' },
    items: [
      ['✨', 'Findet dein bestes Foto', 'Tippe auf ✦, halte kurz still – HelpCam scannt die Szene und markiert den schönsten Bildausschnitt mit einem gelben Rahmen.'],
      ['👉', 'Zeigt dir, wie du das Handy hältst', '„Bewege dein Handy nach rechts“ – bis das Motiv perfekt in der Mitte ist. Dann zoomt die App selbst rein und gibt dir einen Profi-Tipp zum Licht.'],
      ['🎨', 'Looks, Rahmen & Galerie', '10 Looks, Effekte und Polaroid-Rahmen. In der Galerie siehst du „Was ich sehe / was ich aufnehme“ – perfekt für Insta.'],
      ['📲', 'Auf den Home-Bildschirm', 'Öffne HelpCam mit dem Knopf unten und füge sie wie Song Battle über Teilen → „Zum Home-Bildschirm“ hinzu.'],
    ],
  },
  {
    version: 34,
    date: '2026-12-14',
    title: 'Wer hat abgegeben? & Rap aus Frankreich und Holland',
    items: [
      ['✅', 'Abgabe-Anzeige', 'Im Song Battle siehst du jetzt oben, wer seinen Song schon abgegeben hat (✓) und wer noch sucht (…), genau wie bei „Errate den Song“. Perfekt, um den 🕵️ Spion-Joker im richtigen Moment zu nutzen.'],
      ['🎰', 'Mehr Zeit nach dem Jackpot', 'Nach dem Jackpot-Thema bleiben jetzt 10 Sekunden mit Countdown-Balken, bevor die Runde startet. So kannst du noch den 🎰 Neues-Thema-Joker ziehen. Der Host kann weiterhin sofort starten.'],
      ['🔥', 'Rap-Modus mit 🇫🇷 & 🇳🇱', 'Bei „Errate den Song“ heißt Deutschrap jetzt 🔥 Rap: dazu kommen französische Rapper (Jul, DTF, MMZ, Gims, Ninho, PNL, Niska, SCH …) und niederländische (3robi, Rockywhereyoubeen, Boef, Lijpe, Frenna, Josylvio …). Wähl 🌍 Mix, 🇩🇪, 🇫🇷 oder 🇳🇱.'],
    ],
  },
  {
    version: 33,
    date: '2026-12-13',
    title: 'Neu: Wer ist gerade online?',
    items: [
      ['📡', 'Gerade online', 'In den Einstellungen siehst du jetzt live, wie viele Leute die App offen haben, wie viele gerade spielen und in welchem Spiel. Komplett anonym: Es werden keine Namen übertragen.'],
    ],
  },
  {
    version: 32,
    date: '2026-12-13',
    title: 'Apple Music: direkt zum Lied',
    items: [
      ['🍎', 'Direkt zum Lied', 'Der Apple-Music-Knopf öffnet jetzt genau das Lied, nicht mehr nur die Suche. Die App sucht den passenden Apple-Link im Hintergrund, sobald der Knopf erscheint, und merkt ihn sich.'],
    ],
  },
  {
    version: 31,
    date: '2026-12-13',
    title: 'Deutschrap: richtiger Luciano',
    items: [
      ['🎯', 'Keine Namensvettern mehr', 'Statt des Rappers Luciano kam manchmal ein Reggae-Sänger mit demselben Namen. Jetzt prüft die App bei Namen wie Luciano, Capo oder Amo, dass es wirklich der Deutschrapper ist.'],
    ],
  },
  {
    version: 30,
    date: '2026-12-13',
    title: 'Deutschrap: nur noch die besten Songs',
    items: [
      ['🔥', 'Top-Hits statt Zufall', 'Der Deutschrap-Modus spielt jetzt eine ausgewählte Liste mit über 100 der bekanntesten Deutschrap-Songs: z. B. „Neymar“, „Cherry Lady“, „Palmen aus Plastik“, „Roller“, „Chabos wissen wer der Babo ist“, „Baba aller Babas“, „Mein Block“, „Sommergewitter“ und „Easy“.'],
    ],
  },
  {
    version: 29,
    date: '2026-12-13',
    title: 'Fixes: Timer, Deutschrap & Neustart',
    items: [
      ['⏱️', 'Kein 55-Sekunden-Timer mehr', 'Manchmal hat ein Handy die Uhrzeit des Hosts falsch geschätzt und vor dem Lied fast eine Minute gezählt. Jetzt misst die App den Unterschied laufend neu, und der Countdown ist überall 3 Sekunden.'],
      ['🇩🇪', 'Deutschrap nur Rapper', 'Im Deutschrap-Modus kommen keine Rapperinnen mehr (z. B. Ayliva, Shirin David, Loredana), auch nicht als Feature.'],
      ['🏠', 'Startet auf der Startseite', 'Wenn du die App ganz schließt (wegwischen), beginnt sie beim nächsten Öffnen auf der Startseite. Wer zurück ins letzte Spiel will, tippt dort auf „Fortsetzen“.'],
    ],
  },
  {
    version: 28,
    date: '2026-12-13',
    title: 'Errate den Song: Deutschrap-Modus 🇩🇪',
    items: [
      ['🇩🇪', 'Nur Deutschrap', 'Neu in der Lobby unter „Wer sucht die Songs aus?“: 🇩🇪 Deutschrap. Die App spielt Hits von AK Ausserkontrolle, Amo, Aymen, Haftbefehl, Xatar, Capo, Kurdo, Capital Bra, Samra, Bonez MC, Luciano, Azet, Zuna, Nimo, Bushido, Kollegah und fast 100 weiteren Deutschrap-Stars.'],
      ['🎯', 'Auch allein', 'Der Deutschrap-Modus geht mit Freunden und im Solo-Modus.'],
    ],
  },
  {
    version: 27,
    date: '2026-12-13',
    title: 'Tasten-Duell: lange Tasten einfacher',
    items: [
      ['👆', 'Antippen reicht', 'Lange Tasten musst du nicht mehr bis zum Ende halten. Kurz antippen zählt als Treffer, ohne Abzug und ohne dass die Combo weg ist. Wer trotzdem hält, bekommt Extra-Punkte und einen Bonus.'],
      ['🔝', 'Anzeige kleiner und oben', '„PERFEKT“, „DANEBEN“ und die Combo stehen jetzt klein ganz oben im Spielfeld und verdecken die Tasten nicht mehr.'],
    ],
  },
  {
    version: 26,
    date: '2026-12-13',
    title: 'Tasten-Duell: Verlassen-Knopf',
    items: [
      ['✕', 'Jederzeit raus', 'Während du Tasten spielst, ist oben rechts jetzt ein „Verlassen“-Knopf. Allein beendest du so einfach dein Spiel. Im Duell gewinnt dann dein Gegner automatisch, wie bei „Runde verlassen“. Die Musik stoppt sofort.'],
    ],
  },
  {
    version: 25,
    date: '2026-12-13',
    title: 'Neu: Allein spielen 🎯',
    items: [
      ['🎯', 'Solo-Modus', 'Beim Tasten-Duell und bei Errate den Song gibt es jetzt den Knopf „Allein spielen“. Du brauchst keine Mitspieler. Auch in der Lobby kannst du einfach allein starten.'],
      ['🏅', 'Rekorde jagen', 'Im Tasten-Duell wird dein Rekord für jedes Lied gespeichert (je Schwierigkeit und Länge). Während du spielst, siehst du oben deinen Rekord, am Ende bekommst du bis zu 3 Sterne.'],
      ['🏆', 'Errate den Song allein', 'Allein rätst du mit Klassikern oder Zufalls-Hits. Solo-Spiele zählen nicht für die Saison-Rangliste.'],
    ],
  },
  {
    version: 24,
    date: '2026-12-13',
    title: 'Tasten-Duell: schwerer, im Takt & lange Tasten',
    items: [
      ['🥁', 'Genau im Takt', 'Die App erkennt jetzt das Tempo (BPM) jedes Liedes und setzt alle Tasten genau auf die Schläge, Achtel und Sechzehntel. Tippst du, wenn eine Taste unten ankommt, gibt es PERFEKT +50.'],
      ['✋', 'Lange Tasten zum Halten', 'Neu sind lange Balken: antippen und gedrückt halten, bis sie ganz durch sind. Halten gibt laufend Punkte plus Bonus. Zu früh loslassen kostet die Combo.'],
      ['🔥', 'Deutlich schwerer', 'Die Tasten fallen schneller, es gibt mehr davon, und im Lauf des Liedes wird es immer schneller. Auf Schwer kommen Doppeltasten für zwei Finger. Daneben tippen kostet jetzt 30.'],
    ],
  },
  {
    version: 23,
    date: '2026-12-13',
    title: 'Tasten-Duell: ohne Linie & Medley',
    items: [
      ['👆', 'Tippen, wo die Taste ist', 'Die Linie ist weg. Tipp jede Taste direkt an, egal ob sie oben, in der Mitte oder unten ist, bevor sie unten rausfällt. Jede Taste gibt 100 Punkte plus Combo-Bonus. Daneben tippen kostet 20.'],
      ['🎶', 'Medley bis 2,5 Minuten', 'Nach eurem Lied kommen automatisch weitere Hits vom selben Artist, alle 30 Sekunden ein neues. Alternativ läuft euer Lied mehrmals mit immer mehr Tasten. Länge in der Lobby: 30 s bis 2,5 Min.'],
    ],
  },
  {
    version: 22,
    date: '2026-12-12',
    title: 'Klassiker-Modus & längere Tasten-Duelle',
    items: [
      ['🏆', 'Errate den Song: Klassiker', 'Neuer Modus in der Lobby: Die App wählt berühmte Lieder, die fast jeder kennt. Über 170 Klassiker aus Hip-Hop (Eminem, 50 Cent, 2Pac, Kanye, Deutschrap …), Pop (Michael Jackson, Rihanna, Bieber, Ariana …) und Welthits (Queen, ABBA, Nirvana …). Wählbar: Hip-Hop, Pop oder Alles.'],
      ['⏱️', 'Tasten-Duell bis 1,5 Minuten', 'Apple gibt pro Lied nur 30 Sekunden frei. Darum läuft das Stück jetzt bis zu 3-mal hintereinander, und jeder Durchgang hat mehr Tasten. In der Lobby wählbar: 30 s, 1 Min. oder 1,5 Min.'],
    ],
  },
  {
    version: 21,
    date: '2026-12-12',
    title: 'Neues Spiel: Tasten-Duell 🎹',
    items: [
      ['🎹', 'Tasten-Duell', 'Neu im ☰-Menü: Tasten fallen in 4 Spuren im Takt der Musik. Tipp sie genau auf der Linie. Perfekt 100, Super 70, Gut 40 Punkte, dazu ein Combo-Bonus. Wer mehr Punkte hat, gewinnt das Lied.'],
      ['🔎', 'Lied selbst wählen', 'Such jedes Lied aus Apple Music, z. B. „Flashing Lights“. Der andere spielt mit oder schlägt ein anderes vor.'],
      ['🥁', 'Tasten aus dem echten Lied', 'Die App hört das Lied ab und setzt die Tasten auf die Schläge. Beide spielen genau dieselben Tasten und sehen live die Punkte des Gegners.'],
      ['🔁', 'Revanche', 'Nach jedem Lied: Revanche mit demselben Lied, neues Lied oder Spiel beenden. Drei Schwierigkeiten: Leicht, Normal, Schwer.'],
    ],
  },
  {
    version: 20,
    date: '2026-12-12',
    title: 'Neues Spiel: Errate den Song 🎧 & viele Extras',
    items: [
      ['🎧', 'Errate den Song', 'Neu im ☰-Menü: Ein Song läuft bei allen gleichzeitig. Such ihn im ganzen Apple-Music-Katalog und tipp auf den richtigen Treffer. Je schneller, desto mehr Punkte. Die Songs wählen entweder die Spieler heimlich aus oder die App spielt zufällige Hits.'],
      ['🍎', 'Zu Apple Music', 'Nach jeder Runde gibt es unten einen Knopf, der dich direkt zum Gewinnersong in Apple Music bringt. Im Endergebnis hat jeder Song einen 🍎-Link.'],
      ['👥', 'Publikumsvoting', 'Ab 4 Spielern in der Lobby einschaltbar: Nach der Hörrunde stimmen alle ab. Jury und Publikum zählen je 50 %.'],
      ['🃏', 'Joker & Power-ups', 'In der Lobby einschaltbar. Jeder hat einmal pro Spiel: ✖️2 Doppelte Punkte, ⏱️ Zeitdieb, 🕵️ Spion und 🎰 Neues Thema.'],
      ['🤝', 'Teams 2 gegen 2', 'Mit genau 4 Spielern in der Lobby einschaltbar. Die Teams werden ausgelost, die Punkte beider Spieler zählen zusammen.'],
      ['🔥', 'Live-Reaktionen', 'Schick 🔥😂💀😍👎🤯 während der Hörrunde und beim Aufdecken. Alle sehen sie live aufsteigen.'],
      ['🏅', 'Saison-Rangliste & Erfolge', 'Jeden Monat eine neue Saison mit Punkten und Rangliste deiner Freunde (mit Konto). Dazu 14 Erfolge zum Freischalten. Zu finden im ☰-Menü und am Spielende.'],
    ],
  },
  {
    version: 19,
    date: '2026-12-12',
    title: '10 neue Themen & Ton statt Vibration',
    items: [
      ['🆕', '10 neue Bieterduell-Themen', 'Traumküche, Luxus-Bad, Home-Gym, Weltraum-Mission, Fantasy-Held, Piratenschiff, Freizeitpark, Tech-Setup, Wunschzettel und Camping-Trip. Jetzt 28 Themen.'],
      ['🔔', 'Ton & Blinken statt Vibration', 'Das iPhone erlaubt Webseiten kein Vibrieren. Darum gibt es jetzt Signaltöne: Ticken in den letzten 3 Sekunden, ein Ding beim Überbieten und ein Klick bei deinem Gebot. Die Karte blinkt rot im Countdown.'],
      ['⚠️', '„Du wurdest überboten!“', 'Warst du vorne und jemand bietet mehr, erscheint oben ein Hinweis.'],
    ],
  },
  {
    version: 18,
    date: '2026-12-12',
    title: 'Volle Bietzeit nach jedem Gebot',
    items: [
      ['⏱️', 'Timer startet neu', 'Im Bieterduell beginnt nach jedem Gebot wieder die volle Bietzeit aus der Lobby, z. B. 30 Sekunden, statt nur 5 Sekunden.'],
    ],
  },
  {
    version: 17,
    date: '2026-12-12',
    title: 'Vibration & längere Bietzeit',
    items: [
      ['📳', 'Vibration im Bieterduell', 'In den letzten 3 Sekunden vibriert es jede Sekunde 3× kurz. Wirst du überboten, gibt es ein kurzes Vibrieren.'],
      ['👆', 'Jedes Antippen spürbar', 'Jeder Knopf gibt beim Drücken ein kurzes haptisches Feedback, in beiden Spielen.'],
      ['⏱️', 'Mehr Bietzeit', 'In der Lobby jetzt auch 30 und 45 Sekunden pro Gegenstand.'],
    ],
  },
  {
    version: 16,
    date: '2026-12-12',
    title: 'Neues Spiel: Bieterduell 🔨',
    items: [
      ['☰', 'Spiel wechseln', 'Oben links auf dem Startbildschirm öffnet das Menü. Dort wählst du zwischen 🎤 Song Battle und 🔨 Bieterduell.'],
      ['🔨', 'Bieterduell', 'Alle starten mit dem gleichen Geld (z. B. 20 €). Gegenstände kommen nacheinander, wer am meisten bietet, bekommt sie. Jeder kann z. B. 3 Teile kaufen.'],
      ['🛋️', '18 Themen', 'Wohnzimmer, Schlafzimmer, Gaming-Zimmer, Superkräfte, Traumgarage, Auto-Tuning, Garten, Villa, Insel, Zombie-Apokalypse, Outfit, Fast Food, Urlaub, Hausparty, Haustiere, Bankraub-Crew, Fußball-Elf und Rap-Crew.'],
      ['🤖', 'Jury & Spar-Bonus', 'Am Ende bewertet die Jury jedes Loadout (mit Key in den Einstellungen die KI). Wer Geld übrig hat, bekommt bis zu 20 Bonuspunkte.'],
    ],
  },
  {
    version: 15,
    date: '2026-12-12',
    title: 'Aufgeben & Freunde einladen',
    items: [
      ['🏳️', 'Runde verlassen', 'Unten im Spiel gibt es jetzt „Runde verlassen“. Bleibt danach nur noch einer übrig, gewinnt er automatisch. Das zählt auch in der ewigen Bilanz.'],
      ['👥', 'Mehr als 2 Spieler', 'Gibt jemand auf, spielen die anderen einfach ohne ihn weiter. Verlässt der Host die Runde, endet das Spiel und die anderen sehen noch ihren Sieg.'],
      ['💌', 'Spiel mit Freunden teilen', 'In den Einstellungen unter „Freunde einladen“: Link per WhatsApp, Insta oder SMS verschicken oder einfach kopieren.'],
    ],
  },
  {
    version: 14,
    date: '2026-12-12',
    title: 'Neuer Modus: Pop & TikTok',
    items: [
      ['📱', 'Themen-Paket wählbar', 'In der Lobby unter „Themen“: 🎤 Hip-Hop & Rap, 📱 Pop & TikTok oder 🔀 Mix aus allem.'],
      ['🎤', '42 neue Pop-Themen', 'TikTok-Hits, Dance-Challenges, Drake-Vibe, Ariana-Energie, Bieber-Ära, Taylor-Moment, Breakup-Songs, Sommerhits und mehr, jeweils mit kurzer Erklärung.'],
      ['🎛️', 'Jury kennt Pop', 'Die App-Jury achtet bei Pop-Themen auf Pop, R&B und englische Songs.'],
    ],
  },
  {
    version: 13,
    date: '2026-12-12',
    title: 'Slotmaschine wieder sauber',
    items: [
      ['🎰', 'Kein Spoiler mehr', 'Das Thema erscheint erst, wenn die Walzen stehen, auch beim Jackpot.'],
      ['🎯', 'Walzen stoppen exakt', 'Die Symbole landen wieder genau auf der Gewinnlinie.'],
    ],
  },
  {
    version: 12,
    date: '2026-12-10',
    title: 'Musik bleibt an & neuer Look',
    items: [
      ['🔊', 'Musik nach App-Wechsel repariert', 'Gehst du kurz raus und wieder rein, startet die Musik automatisch neu, genau an der richtigen Stelle. Blockiert das iPhone den Ton, erscheint unten „🔊 Tippen für Ton“.'],
      ['✨', 'Flüssige Animationen', 'Bildschirme gleiten weich herein, Listen bauen sich nacheinander auf, Knöpfe federn und glänzen.'],
      ['🎉', 'Konfetti & Siegerpodest', 'Beim Sieger gibt es Konfetti, Punkte zählen hoch und am Ende wächst das Podest Platz für Platz.'],
      ['📳', 'Countdown zum Spüren', 'In den letzten 5 Sekunden der Auswahl vibriert das Handy, falls du noch keinen Song hast.'],
      ['🔆', 'Bildschirm bleibt an', 'Während einer Partie geht das Display nicht mehr aus.'],
      ['🪟', 'Neuer Look', 'Glas-Karten, bewegter Hintergrund, schimmerndes Logo und dunkle Hinweis-Leiste.'],
    ],
  },
  {
    version: 11,
    date: '2026-12-10',
    title: 'Konten & ewige Bilanz',
    items: [
      ['👤', 'Konto mit Username & Passwort', 'Auf dem Startbildschirm: „Konto erstellen oder anmelden“. Dein Name kommt dann automatisch vom Konto.'],
      ['🤝', 'Ewige Bilanz', 'Spielt ihr beide mit Konto, seht ihr am Ende jedes Spiels, wie oft jeder von euch insgesamt gegen den anderen gewonnen hat, z. B. 7 : 4. In der Lobby steht die Bilanz direkt neben dem Namen.'],
      ['🔄', 'Bilanz gleicht sich ab', 'Nach jedem Spiel tauschen eure Handys die Bilanz aus. Installiert jemand die App neu, bekommt er seine Bilanz im nächsten Spiel gegen dich zurück.'],
    ],
  },
  {
    version: 10,
    date: '2026-12-10',
    title: 'Echter DJ-Übergang',
    items: [
      ['🎛️', 'Überblenden wie ein DJ', 'In der Hörrunde blendet der nächste Song schon ein, während der aktuelle ausblendet, mit Riser-Sound und Bass-Schlag. Funktioniert jetzt auch auf dem iPhone.'],
      ['🔀', 'An- und ausschaltbar', 'Unter Einstellungen → Hörrunde oder direkt in der Hörrunde mit dem Knopf „Übergang an/aus“.'],
    ],
  },
  {
    version: 9,
    date: '2026-12-10',
    title: 'Refrain, Übergänge & kein Rausfliegen',
    items: [
      ['📱', 'Kurz App wechseln? Kein Problem', 'Wer kurz rausgeht (z. B. um in Apple Music nachzuschauen), fliegt nicht mehr raus. Die Runde wartet, bis alle gewählt haben oder die Zeit um ist. Und auch wenn das iPhone die App im Hintergrund schließt, landest du beim Öffnen wieder im Spiel.'],
      ['🎯', 'Immer die beste Stelle', 'Hörrunde und Aufdecken spielen jetzt die stärkste Stelle des Songs, meistens den Refrain.'],
      ['🔀', 'Übergang zwischen den Songs', 'In der Hörrunde wird der Song am Ende leiser, ein Whoosh leitet über und der nächste Song fliegt herein.'],
      ['📊', 'Genauere Sieger-Begründung', 'Mit Punkte-Tabelle (Sieger gegen Zweiten), was konkret stark war, wofür es Abzug gab und warum die anderen verloren haben.'],
    ],
  },
  {
    version: 8,
    date: '2026-12-10',
    title: 'Erklärung zu jedem Thema',
    items: [
      ['ℹ️', 'Was heißt das Thema?', 'Jedes der 137 Themen hat jetzt eine kurze Erklärung, z. B. was Drill, Phonk, Straattaal oder ein Sample-Flip ist. Du siehst sie in der Slotmaschine, beim Suchen und in der Hörrunde.'],
    ],
  },
  {
    version: 7,
    date: '2026-12-10',
    title: 'Slotmaschine, Hörrunde & 137 Themen',
    items: [
      ['🎰', 'Themen-Slotmaschine', 'Die Themen kommen jetzt aus einem Spielautomaten mit drei Walzen. Der Host wählt eins der drei Themen.'],
      ['🎲', 'Komplett zufällig', 'In der Lobby einstellbar: Im Zufallsmodus zeigen alle drei Walzen dasselbe Thema, Jackpot! Dann geht es direkt los.'],
      ['🏆', 'Wer zuerst 5 gewinnt', 'Neuer Spielmodus: Statt fester Runden gewinnt, wer zuerst 3, 5, 7 oder 10 Runden geholt hat.'],
      ['🎧', 'Hörrunde vor dem Urteil', 'Bevor die Jury etwas verrät, läuft jeder Song 10 Sekunden. Zeit zum Diskutieren, wer gewinnt.'],
      ['📝', 'Ausführliche Sieger-Begründung', 'Beim Gewinner-Song steht jetzt genau, warum er die Runde holt, und mit wie vielen Punkten Vorsprung.'],
      ['🔥', '137 Themen', 'Viele neue Themen für Deutschrap, französischen und niederländischen Rap, Drill, UK & US, Russisch, Türkisch, Balkan, Albanisch und mehr. K-Pop, Anime und Schlager sind raus.'],
    ],
  },
  {
    version: 6,
    date: '2026-12-10',
    title: 'Cover für alle Songs',
    items: [
      ['🖼️', 'Jeder Song mit Cover', 'Fehlt bei einem Song das Cover oder lädt es nicht, sucht die App es automatisch nach. Cover jetzt in größerer Auflösung.'],
      ['🏆', 'Cover im Endergebnis', 'Bei den Rundensiegern siehst du jetzt den Gewinner-Song mit Cover.'],
    ],
  },
  {
    version: 5,
    date: '2026-12-10',
    title: 'Suche funktioniert überall',
    items: [
      ['🔎', 'Song-Suche repariert', 'Auf dem iPhone kam oft „Suche gerade nicht erreichbar“. Jetzt sucht die App über mehrere Wege gleichzeitig im weltweiten Musikkatalog. Findest du einen Song nicht direkt bei Apple, kommt er automatisch aus der zweiten Quelle, mit Cover und Hörprobe.'],
      ['🌍', 'Alle Songs', 'Deutschrap, Französisch, Niederländisch, Türkisch, Hip-Hop, Pop und alles andere: einfach Titel oder Artist eintippen.'],
    ],
  },
  {
    version: 4,
    date: '2026-12-10',
    title: 'Updates wie eine echte App',
    items: [
      ['✨', 'Automatische Updates', 'Neue Versionen laden still im Hintergrund. Beim nächsten Öffnen ist alles aktuell, ohne neu installieren. Läuft gerade ein Spiel, wartet das Update, bis es vorbei ist.'],
      ['📰', 'Was ist neu', 'Nach jedem Update siehst du hier, was sich geändert hat. Unter Einstellungen jederzeit nochmal ansehen oder nach Updates suchen.'],
    ],
  },
  {
    version: 3,
    date: '2026-12-10',
    title: 'Beitreten klappt zuverlässig',
    items: [
      ['📡', 'Neue Verbindung', 'Kein „Lost connection“ mehr: Das Spiel läuft jetzt über stabile Server statt direkt von Handy zu Handy. Funktioniert auch im Mobilfunknetz.'],
      ['🔁', 'Automatisch wieder drin', 'App gewechselt, Bildschirm aus oder Funkloch? Du landest automatisch wieder im laufenden Spiel, auch nach dem Neuladen.'],
      ['🟡', 'Verbindungs-Hinweis', 'Eine gelbe Leiste zeigt, wenn die Verbindung kurz weg ist oder der Host gerade nicht erreichbar ist.'],
    ],
  },
  {
    version: 2,
    date: '2026-12-10',
    title: 'Allein testen',
    items: [
      ['🧪', 'Zwei Tabs, zwei Spieler', 'Jeder Browser-Tab ist ein eigener Spieler. So kannst du am Laptop gegen dich selbst testen.'],
    ],
  },
  {
    version: 1,
    date: '2026-12-10',
    title: 'Song Battle ist da',
    items: [
      ['🎤', 'Song Battle', 'Thema, Song aus Apple Music, Jury: Wer hat den besseren Geschmack?'],
    ],
  },
];

export const WELCOME = {
  title: 'Willkommen bei Song Battle',
  items: [
    ['🎤', 'Raum erstellen', 'Spiel erstellen und Freunde per Code oder Einladungslink holen.'],
    ['🎧', 'Song wählen', 'Zu jedem Thema heimlich einen Song aus dem ganzen Apple-Music-Katalog aussuchen, mit Hörprobe.'],
    ['🏆', 'Jury entscheidet', 'Jeder Song bekommt 0–100 Punkte. Aufgedeckt wird einer nach dem anderen, der Sieger zum Schluss.'],
    ['📲', 'Als App', 'In Safari: Teilen → „Zum Home-Bildschirm“. Updates kommen dann automatisch.'],
  ],
};
