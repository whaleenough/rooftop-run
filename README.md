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
| Shift / C | Rutschen (ohne Tempoverlust, solange gehalten), Ducken, kurz vor der Landung: Abrollen |
| Q | 180°-Drehung |
| E F X V | In der Luft: Salto vorwärts, Rückwärtssalto, Schraube, Seitsalto |
| R · G · M · Esc | Checkpoint · Geist an/aus · Musik an/aus · Pause |

## Inhalt

- 8 Level: Tutorial, Kräne, Verfolgungsjagd, Trick-Park und vier nicht-lineare Megacity-Level (Gassen, Schlucht, Hochbahn, Abstieg)
- Wallrun, Wall-Climb, Seilrutschen, Sprungpads, Tricks mit Kombos, Drohne als Verfolger, Geist der eigenen Bestzeit
- Stimmungen: Tag, Sonnenuntergang, Nacht, Bernstein-Smog, Abenddämmerung
- Adaptiver Soundtrack, komplett live im Browser synthetisiert, mit gelegentlichen Drum-and-Bass-Phasen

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
