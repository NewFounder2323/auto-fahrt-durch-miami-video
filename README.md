# auto-fahrt-durch-miami-video

**Night Rides**: animierte Nachtfahrten durch Städte als Hochkant-Video für TikTok, YouTube Shorts und Instagram Reels.
Man sieht ein rotes Cabrio von hinten, das immer geradeaus fährt. Rechts stehen Gebäude mit leuchtenden Bannern.
Jedes Video: 1080x1920, 60 Bilder pro Sekunde, genau 1:01 Minuten (die ersten bis 28.12.2026: 1:02), ohne Ton.

## Ordner

- `projekt/`: die 3D-Szene und das Startskript. Städte stehen in `cities.js`, Wahrzeichen in `landmarks.js`.
- `staedteplan/`: Seite mit dem Plan, welche Stadt wann kommt.
- `logo/`: Logo und Schriftzug als Bild, dazu die Skripte, die sie erzeugen.
- `musik/`: Skript für einen eigenen Synthwave-Track (wird in den Videos nicht verwendet).
- `archiv/miami/`: die Originalfassung des ersten Miami-Videos.

## Video erstellen

Benötigt werden Node.js, ffmpeg und Playwright mit Chromium.

```bash
cd projekt
node run.js setup          # Pakete installieren
node run.js still tokio    # drei Standbilder zur Kontrolle
node run.js voll tokio     # ganzes Video, etwa eine Stunde
```

Das fertige Video liegt danach als `night-rides-tokio.mp4` im Hauptordner. `node run.js heute` nennt die Stadt, die laut Plan dran ist.

## Neue Stadt

In `projekt/cities.js` einen Eintrag nach dem Muster der anderen anhängen, vor `miami`. Arabische Schrift nur auf waagerechten Bannern verwenden.

Fertige Videos sind nicht im Repository: Sie sind jeweils rund 150 MB groß, GitHub erlaubt höchstens 100 MB pro Datei.
