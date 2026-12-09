# Fußball-Akademie

Trainings-App für Kinder, die zuhause besser Fußball spielen wollen: 176 Übungen in 10 Bereichen,
Winter- und Sommer-Modus, XP, Level, Abzeichen und ein Monatstest mit immer gleichem Aufbau.

Die App ist eine einzelne Webseite ohne Server und ohne Konto. Sie läuft über GitHub Pages,
lässt sich auf dem Tablet wie eine App installieren und funktioniert auch offline.

**Adresse:** https://chrisrich3105.github.io/fussball-akademie/

## Auf dem Tablet installieren

1. Die Adresse oben im Browser des Tablets öffnen.
2. **iPad (Safari):** Teilen-Symbol → „Zum Home-Bildschirm“.
   **Android (Chrome):** Menü ⋮ → „App installieren“ bzw. „Zum Startbildschirm hinzufügen“.
3. Ab jetzt immer über das Icon auf dem Home-Bildschirm starten. Dann behält das Gerät die Daten am zuverlässigsten.

## Wo liegen die Daten?

Nur auf dem Tablet, im Speicher des Browsers (`localStorage`, Schlüssel `fbt-akademie-v1`).
Im Repo und auf GitHub liegen **keine** Daten der Kinder.

Die Daten gehen verloren, wenn jemand in den Browser-Einstellungen die Website-Daten löscht,
die App vom Home-Bildschirm entfernt oder das Tablet zurücksetzt. Deshalb:
**Elternbereich → Sicherung herunterladen**, am besten nach jedem Monatstest.
Mit „Sicherung laden“ bzw. „Text einfügen“ kommt alles zurück, auch auf ein neues Gerät.

## Updates

1. Änderungen machen, dann die Versionsnummer erhöhen:
   ```bash
   ./tools/bump-version.sh 1.1.0
   git commit -am "Version 1.1.0: …" && git push
   ```
2. Die Action „Veröffentlichen (GitHub Pages)“ baut die Seite und veröffentlicht sie nach ca. 1–2 Minuten (Reiter „Actions“).
3. Beim nächsten Öffnen erscheint auf dem Tablet unten **„Neue Version verfügbar – Aktualisieren“**.
   Ein Tipp darauf lädt den neuen Code. Die Trainingsdaten bleiben unberührt.

Ohne neue Versionsnummer in `sw.js` sieht das Tablet kein Update.

### Regeln, damit beim Update nichts verloren geht

- Adresse nicht ändern (Repo-Name, Benutzername, eigene Domain): Der Speicher hängt an der Adresse.
- Den Speicher-Schlüssel `fbt-akademie-v1` nie umbenennen.
- Neue Felder nur ergänzen, nichts löschen. Wenn sich der Aufbau ändert: `SCHEMA` erhöhen
  und die Funktion `migrate()` in `index.html` erweitern.
- Übungs-IDs (`b1`, `d7` …) und Test-IDs (`T1` … `T15`) nie umbenennen oder neu vergeben.
  Daran hängen Rekorde, Verlauf und Monatstests.

## Aufbau

| Datei | Zweck |
|---|---|
| `index.html` | Die ganze App: Übungen, Tests, Oberfläche, Speichern |
| `sw.js` | Service Worker: offline, Update erst nach Tipp auf „Aktualisieren“ |
| `manifest.webmanifest` | Name, Farben und Icons für die Installation |
| `icons/icon.svg` | App-Icon; die PNG-Größen erzeugt die Action beim Veröffentlichen |
| `.github/workflows/pages.yml` | Veröffentlicht die App auf GitHub Pages |
| `tools/bump-version.sh` | Versionsnummer in `sw.js` und `index.html` setzen |

## GitHub Pages einschalten

Einmalig: Repo → Settings → Pages → Source: **GitHub Actions**.
Danach unter „Actions“ den Lauf „Veröffentlichen (GitHub Pages)“ einmal starten (Run workflow) – ab dann passiert das bei jedem Push automatisch.
