# Song Battle

Online-Partyspiel als Web-App (PWA) im Hochformat. Läuft im Browser und lässt sich am iPhone wie eine App installieren.

## So läuft's

1. Eine Person tippt **Spiel erstellen** und bekommt einen 5-stelligen Raum-Code.
2. Die anderen treten mit dem Code oder über den Einladungslink bei. **Freunde einladen** öffnet am iPhone das Teilen-Menü (WhatsApp, iMessage …).
3. Jede Runde wählt der Host ein Thema: einen von drei Vorschlägen (über 35 Themen, z. B. „Aggressiver Rap – maximale Aura“, „Französischer Rap mit Gänsehaut“, „Niederländischer Banger“, „UK Drill“) oder ein eigenes Thema.
4. Alle suchen heimlich einen Song aus dem ganzen Apple-Music-Katalog, mit 30-Sekunden-Hörprobe, bevor der Timer abläuft.
5. Die Jury bewertet jeden Song mit 0–100 Punkten. Die Songs werden einzeln aufgedeckt, der schlechteste zuerst, der Sieger zum Schluss. Die Hörprobe läuft dabei auf allen Handys.
6. Nach 3–10 Runden gibt es ein Siegertreppchen. Gewonnen hat, wer die meisten Punkte hat.

## Jury

- **App-Jury** (Standard, kostenlos): bewertet nach Genre, Stichwörtern in Titel und Album, Sprache (Deutsch, Französisch, Niederländisch, Spanisch …), explizit oder clean, Erscheinungsjahr und einem festen „Aura-Bauchgefühl“ pro Song. Derselbe Song bekommt zum selben Thema immer dieselbe Punktzahl.
- **KI-Jury** (optional): Trägt der Host unter *Einstellungen* einen Anthropic-API-Key ein, bewertet Claude die Songs mit echtem Musikwissen und schreibt zu jedem einen kurzen Kommentar. Der Key bleibt nur auf dem Handy des Hosts. Klappt die KI-Bewertung nicht, übernimmt automatisch die App-Jury.

## Technik

- **Songs**: die offene iTunes Search API (kein Login, kein Key). Sie deckt den Apple-Music-Katalog ab, mit Cover und Hörprobe.
- **Online**: WebRTC über [PeerJS](https://peerjs.com). Das Handy des Hosts leitet das Spiel, alle verbinden sich direkt damit. Zum Finden der Geräte dient der freie PeerJS-Vermittlungsdienst. Ein eigener Server ist nicht nötig. Schließt der Host die App, endet das Spiel.
- **Hosting**: GitHub Pages, ohne Build-Schritt. Jeder Push auf `main` veröffentlicht die App über `.github/workflows/deploy.yml`.

```
index.html             App-Hülle
css/app.css            Design (dunkel, Neon, Hochformat)
js/app.js              Ansichten, Spielablauf, Host-Logik
js/net.js              Raum-Code, Verbindungen (PeerJS)
js/music.js            Apple-Music-Suche + Hörproben-Player
js/judge.js            App-Jury + KI-Jury (Claude)
js/themes.js           Themenliste und Themen-Profile
vendor/                PeerJS und Anthropic-SDK (für den Browser gebündelt)
```

## Veröffentlichen

1. Im Repository unter *Settings → Pages → Build and deployment → Source* **GitHub Actions** wählen.
2. Den Workflow *Deploy* starten (*Actions → Deploy → Run workflow*) oder einfach etwas auf `main` pushen.
3. Adresse: `https://eledino-123.github.io/song-battle/`. Am iPhone in Safari öffnen → Teilen → **Zum Home-Bildschirm**.

Hinweis: GitHub Pages ist für **private** Repositories nur mit GitHub Pro verfügbar. Mit dem kostenlosen Konto das Repository unter *Settings → General → Danger Zone* auf **public** stellen.

Testen mit eigenem PeerJS-Server: `?peer=host:port` an die URL hängen.
