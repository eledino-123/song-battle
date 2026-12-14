# Song Battle – Arbeitsregeln

- Es gibt genau **ein** Projekt: dieses Repository `eledino-123/song-battle`. Änderungen sind immer **Updates** der bestehenden App, nie ein neues Projekt, neues Repository oder ein neuer Link.
- Die App ist live unter https://eledino-123.github.io/song-battle/. Jeder Push auf `main` veröffentlicht automatisch (`.github/workflows/deploy.yml`). Nach dem Push prüfen, ob der Workflow-Lauf grün ist.
- **Jedes Update mit neuen oder geänderten Funktionen bekommt einen neuen Eintrag oben in `js/changelog.js`** mit der nächsthöheren `version`, Datum und kurzen, verständlichen Punkten auf Deutsch. Die App zeigt ihn beim nächsten Öffnen unter „Was ist neu“.
- Neue Dateien, die offline verfügbar sein sollen, in die `FILES`-Liste in `sw.js` aufnehmen. `VERSION` in `sw.js` wird beim Deployment automatisch gesetzt, nicht von Hand ändern.
- Der Benutzer möchte, dass alles selbstständig erledigt wird (Code, Tests, Push, Deployment prüfen). Nur nachfragen, wenn etwas wirklich nur der Benutzer tun kann.
- Sprache in der App und in Commit-Nachrichten: Deutsch.
- Vor dem Push testen: Playwright mit zwei Browser-Kontexten (Host + Gast), iTunes-Suche gemockt, lokaler MQTT-Broker über `?broker=ws://127.0.0.1:9001/mqtt`.

## Konten
- `js/accounts.js`: Konten (Username + PBKDF2-Passwort-Hash) liegen im localStorage des Geräts, kein Server.
- Ewige Bilanz = Liste von Spielen je Gegner (`Spiel-ID → Gewinner-Username | '_' | '='`). Am Spielende tauschen die Geräte sie über den Host aus (`h2h`-Nachricht, `game.h2h`) und führen sie per Vereinigung zusammen. So zählt nichts doppelt und eine Neuinstallation wird vom Gegner wiederhergestellt.
- Für Konten über mehrere Geräte hinweg bräuchte es eine Datenbank (z. B. Supabase). Dafür müsste der Nutzer ein kostenloses Projekt anlegen.

## Themen-Pakete
- `themes.js`: `RAP_THEMES` (Paket rap), `POP_THEMES` (Paket pop, Helfer `P(e,t,g,d,o)`), `THEMES` = alle. `themesFor(pack)`, `randomTheme(used, pack)`, `PACKS` für die Lobby. Einstellung `settings.pack` (rap|pop|mix).

## Bieterduell (zweites Spiel)
- Auswahl über ☰ auf dem Startbildschirm (`cfg.game`: song|auction). Raum hat `g.kind`.
- `js/auction.js` (`initAuction(ctx)`: Host-Logik, Ansichten, tick), Themen in `js/auction-themes.js` (Gegenstand: [Emoji, Name, Wert 1–10]).
- Phasen: lobby → bid → sold → … → ajudge → final. Gast schickt `{t:"bid",amount}` / `{t:"pass"}`. Bewertung: `judgeLoadouts` in judge.js (KI oder App-Jury) + `saveBonus` (max. 20).

## Errate den Song (drittes Spiel)
- `cfg.game`/`g.kind` = `quiz`. `js/quiz.js` (`initQuiz(ctx)`). Phasen: lobby → qpick (nur Modus „Spieler wählen“) → qload → qguess → qreveal → … → final.
- Der echte Song bleibt beim Host geheim (`secret`, wird über `persist()` als `quiz` gespeichert); im Spielstand steht beim Raten nur die Hörprobe.
- Gast schickt `{t:"qpick",song}`, `{t:"qunpick"}`, `{t:"guess",song}`. Treffer = gleiche ID oder gleicher normalisierter Titel + Artist (`sameSong`).

## Song-Battle-Extras
- Publikumsvoting (`settings.vote`, ab 4 Spielern): Phase `vote`, `{t:"vote",p}`; Jury und Publikum je 50 % (`mergeVotes`).
- Joker (`settings.jokers`): `{t:"joker",k}` mit x2, thief, spy, reroll; jeder einmal pro Spiel (`p.jk`).
- Teams (`settings.teams`, genau 4 Spieler): `g.teams`, Rundensieg nach Teamsumme. Teamspiele zählen nicht in die ewige Bilanz.
- Live-Reaktionen: Gast schickt `{t:"react",e}` an den Host. Der Host verteilt sie über den nicht gespeicherten MQTT-Kanal `<CODE>/fx`.
- Saison & Erfolge: `js/season.js`, lokal pro Konto. Saisonstand wird am Ende über `{t:"season"}` / `g.season` ausgetauscht.

## Tasten-Duell (viertes Spiel)
- `g.kind` = `tiles`, `js/tiles.js` (`initTiles(ctx)`). Phasen: lobby → tpick → tload → tplay → tresult → … → final.
- tpick: `{t:"tprop",song}` schlägt ein Lied vor, `{t:"tok"}` nimmt es an. Gestartet wird, wenn alle angenommen haben.
- Der Host baut die Tasten: `decodeMono` aus music.js, dann `analyze` (Onset-Kurve, BPM per Autokorrelation, Phase, Schläge an echte Anschläge angedockt) und `makeChart` (Raster Schlag/Achtel/Sechzehntel je nach Schwierigkeit, lange Tasten dort, wo es weiterklingt, Doppeltasten auf Schwer). Das Ergebnis steht in `g.t.chart.notes` ([ms, Spur] oder [ms, Spur, Haltedauer ms]). Geht das Dekodieren nicht, gibt es ein 120-BPM-Raster. `segs[].bpm` = erkanntes Tempo.
- Abschnitte: `g.t.chart.segs` ([{song,start,dur}]), `settings.tLen` (1–5 × 30 s) und `settings.tMode` (`medley` = weitere Lieder vom selben Artist, `loop` = gleiches Lied, jedes Mal dichter). Volle Lieder gibt es nicht: Apple und Deezer liefern nur 30-s-Hörproben, YouTube ist ungeeignet (keine Audio-Analyse, Werbung bricht den Takt, Suche braucht API-Key).
- Getippt wird direkt auf die Taste (Treffer über Spur + y-Position), ohne Linie; die unterste passende Taste zählt. PERFEKT (+50), wenn sie gerade unten ankommt (±0,13 s). Lange Tasten: pointerdown startet, pointerup/cancel beendet (pro pointerId), Punkte fürs Halten + Bonus; früh loslassen (`rel`) ist ohne Abzug und ohne Combo-Verlust. Treffer-/Combo-Anzeige klein oben im Spielfeld. Tempo: `travelAt(diff, t)` wird im Lauf bis 30 % schneller. `deck.pos()` zieht die Audio-Ausgabelatenz ab. Verpasst = unten aus dem Bild.
- Gespielt wird lokal auf einem Canvas, ab `g.t.startsAt`. Die Clients schicken `{t:"tscore",…}` etwa alle 0,7 s und am Ende `fin:true`. Rangfolge: Liedsiege, dann Punkte.

## Solo-Modus
- `g.solo` (gesetzt beim Start, wenn nur 1 Spieler; Startseite: Knopf `data-act="solo"` erstellt den Raum mit `g.solo=true`). `soloOk(g)` in app.js: Tasten-Duell immer, Quiz nur mit `qSource` ≠ `players`.
- Solo zählt nicht für die Saison (`seasonTrack` bricht ab), keine Reaktionsleiste, kein Sieg (`r.win=false`).
- Tasten-Duell: Rekorde in localStorage `sb-tbest` (Schlüssel Lied|Schwierigkeit|Länge|Modus), `g.t.rec = {prev,isNew}`, HUD zeigt den Rekord, Ergebnis mit Sternen (65/85/97 %).
- Quiz `qSource` `drap` = Deutschrap: zuerst kuratierte Hitliste `C_DRAP` ([Titel, Artist], wie Klassiker), nur falls zu wenige gefunden: Reserve `DRAP` (Top-Artists, je einer der 5 bekanntesten Treffer); Artist muss genau passen (`exactArtist`, z. B. Capo ≠ Capo Plaza).
- Quiz `drap` heißt in der UI „🔥 Rap“; Einstellung `rapLand` (all|de|fr|nl, Standard all). Mix: 50 % DE, 30 % FR, 20 % NL (`landSplit`). Pro Land `RAP_LANDS[land] = [Hitliste, Artist-Reserve]` (C_DRAP/DRAP, C_FRAP/FRAP, C_NLRAP/NLRAP); bei FR/NL nur ~60 % aus der (kleinen) Hitliste, Rest Top-Songs der Artists; fehlt etwas, wird mit Deutschrap aufgefüllt. `ALIAS` für andere Schreibweisen (Gims = Maître Gims).
- Song Battle Auswahl: `pickStatus(g)` (id `pstat`, Chips wie Quiz `.qstatus`) zeigt allen, wer abgegeben hat; wird im Same-Key-Render neben `doneBar` aktualisiert.
- Jackpot (Zufallsthema): Runde startet `JP_WAIT` (10 s) nach dem letzten Walzenstopp, mit Balken `.jp-bar`, damit man noch den 🎰-Joker ziehen kann.
- Deutschrap: keine Rapperinnen (`FEMALE` in quiz.js, auch als Feature im Artist/Titel ausgeschlossen).

## Uhr & Wiederherstellen
- Gast-Uhr: `clockSample(g.ts)` nimmt das Minimum von (jetzt − ts) der letzten 2 Minuten (alte/gespeicherte Nachrichten sind nur „zu spät“), `S.clock` = 0 unter 800 ms.
- Start: automatisch ins Spiel nur nach Neuladen (`performance` navigation type `reload` oder Flag `KEY.reload`, gesetzt vor `location.reload()`). Nach komplettem Schließen: Startseite mit Karte „Fortsetzen“ (`S.resume`, max. 30 Min., nicht nach `final`).
- Deutschrap-Namensvettern: `rapOk` (quiz.js) lehnt Nicht-Rap-Genres ab (iTunes) und verlangt bei `DOUBLE`-Namen (Luciano, Capo, …) ohne Genre (Deezer) „Explicit“ oder ein Feature. Hitliste und Reserve prüfen den Artist mit `exactArtist`.

## Apple-Music-Links
- `appleLink(s)` (app.js) gibt den direkten Link zurück, wenn bekannt (`s.url` von Apple oder Cache `appleCached`), sonst die Apple-Suche. `fixAppleLinks()` in `afterRender` löst Such-Links im Hintergrund auf (`appleUrl` in music.js, in app.js importiert als `resolveApple`: erst iTunes-Suche Titel+Artist, sonst song.link mit dem Deezer-Link) und ersetzt das href. Cache in localStorage `sb-amlinks`.

## Gerade online (Einstellungen)
- `js/presence.js`: eigene MQTT-Verbindung zum ersten Broker, retained `songbattle-eledino/v1/presence/<zufalls-id>` = `{t, g, s}` (s: menu|lobby|game), alle 45 s und bei Änderung; im Hintergrund/beim Schließen leer (löscht), sonst über das MQTT-Testament. `setPresence` wird in `afterRender` gesetzt, `watchPresence` zählt nur, solange die Einstellungen offen sind. Keine Namen.
