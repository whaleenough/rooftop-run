# Rooftop Run

Ein First-Person-Parkour-Spiel im Browser, inspiriert von Mirror's Edge: über die Dächer einer futuristischen, monumentalen Megastadt rennen, springen, klettern und rutschen.

**Spielen:** https://whaleenough.github.io/rooftop-run/

Läuft in jedem aktuellen Desktop-Browser mit Maus und Tastatur. Keine Installation nötig.

## Steuerung

| Taste | Aktion |
|---|---|
| W A S D | Laufen – geradeaus rennen baut Tempo auf |
| Maus | Umsehen |
| Leertaste | Springen, Hochziehen, Wall-Climb, Wall-Jump |
| Shift / C | Rutschen (ohne Tempoverlust, solange gehalten), Ducken, beim Landen: Abrollen |
| Q | 180°-Drehung |
| E F X V | In der Luft: Salto vorwärts, Rückwärtssalto, Schraube, Seitsalto |
| R · G · M · N | Checkpoint · Geist an/aus · Musik an/aus · nächster Track |
| Esc | Pause |

## Inhalt

- 11 lange Level: Tutorial, Kräne, Verfolgungsjagd, Trick-Park, vier nicht-lineare Megacity-Level (Gassen, Schlucht, Hochbahn, Abstieg), Aufwind, Atrium und Funkenflug – jedes mit Abbiegungen, Kletterwänden, Wallruns und Seilrutschen
- Wallrun, Wall-Climb, Wall-Run-Ketten, Seilrutschen, Sprungpads, Speed-Booster, Aufwind-Schächte, Schwingstangen, zerbrechende Glasdächer, Grind-Rails, Tricks mit Kombos, Drohne als Verfolger, Geist der eigenen Bestzeit
- Stimmungen: Tag, Sonnenuntergang, Nacht, Bernstein-Smog, Abenddämmerung
- Sechs Liquid-/Ambient-Drum-and-Bass-Tracks (174 BPM), komplett live im Browser synthetisiert: Skyline Drift, Glass Rain, Amber Haze, Night Lights, Dusk Bloom, Weightless – warmes E-Piano, Flächen, Chor, Flötenmelodie, runder Sub-Bass, jazzige Akkorde mit sauberer Stimmführung. Jedes Level hat seinen eigenen Track.
- Landungen kosten kein Tempo – egal aus welcher Höhe

## Technik

- [three.js](https://threejs.org/) r128 (per CDN) für die 3D-Grafik
- Web Audio API für Musik und Soundeffekte, ohne Audiodateien
- Alle Texturen und Gebäude werden prozedural erzeugt

| Datei | Inhalt |
|---|---|
| `index.html` | Seite, HUD, Einbindung der Skripte |
| `css/style.css` | Gestaltung von HUD und Menüs |
| `js/levels.js` | Leveldaten und automatische Dachdekoration |
| `js/graphics.js` | Renderer, Stadt, Licht, Nebel, Verkehr, Postprocessing |
| `js/audio.js` | Soundtrack und Soundeffekte |
| `js/game.js` | Physik, Moves, Checkpoints, Menüs |

Bestzeiten, Style-Punkte und Geister werden nur lokal im Browser gespeichert.
