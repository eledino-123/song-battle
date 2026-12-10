// „Was ist neu“: Neueste Version oben.
// REGEL: Jedes Update mit neuen/geänderten Funktionen bekommt einen NEUEN Eintrag mit höherer `version`.
// Die App zeigt beim nächsten Öffnen alle Einträge, die man noch nicht gesehen hat
// (und den obersten nochmals, falls sein Inhalt nachträglich geändert wurde).
// Jedes Item: [Emoji, Überschrift, Text]

export const CHANGELOG = [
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
