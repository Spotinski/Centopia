# Der Schatz von Centopia

Ein Lernspiel für die 3. Klasse: Euro und Cent umrechnen. Zusammen mit dem Papagei Kiko segelt man über die Insel Centopia, löst an acht Stationen Aufgaben rund ums Geld und findet am Ende den Schatz der Kapitänin Goldzahn.

## Spielen

- **Im Browser:** Wenn GitHub Pages eingeschaltet ist, läuft das Spiel unter `https://<benutzername>.github.io/schatz-von-centopia/`.
- **Ohne Internetseite:** Alle Dateien in einen Ordner laden und `index.html` im Browser öffnen.

Das Spiel braucht keine Anmeldung und keinen Server. Der Spielstand wird nur im Browser des jeweiligen Geräts gespeichert.

## Die Stationen

| Nr. | Station | Spielart |
|---|---|---|
| 1 | Hafen Kupferbucht | Beträge mit Münzen und Scheinen passend legen |
| 2 | Markt von Bananien | Preisschilder in Cent und Euro zuordnen |
| 3 | Trollbrücke | Rätselfragen; jede richtige Antwort legt ein Brett |
| 4 | Krokodilfluss | Nur auf Steine mit dem richtigen Betrag springen |
| 5 | Oma Tildas Laden | Einkaufen und Rückgeld berechnen |
| 6 | Echohöhle | Zahlenschlösser auf den umgerechneten Betrag stellen |
| 7 | Leuchtturm | Eine Geheimbotschaft in Geldschrift entschlüsseln |
| 8 | Schatzinsel | Graben und Geldsäcke der Größe nach sortieren |

Die Aufgaben werden bei jedem Spiel neu erzeugt. Jede Station lässt sich wiederholen, um mehr Sterne zu sammeln. Am Ende gibt es eine Urkunde mit dem Namen des Kindes.

## Schwierigkeitsstufen

- **Leichtmatrose:** Beträge bis 5 €, meist runde Cent-Beträge
- **Matrose:** Beträge bis 10 €, mit Null-Fallen wie 3,05 €
- **Kapitän:** Beträge bis 20 €

## Hilfen im Spiel

- Bei Fehlern erklärt das Spiel die Lösung mit einer Stellenwerttafel (Euro | 10 ct | 1 ct).
- Der Spickzettel oben rechts zeigt die Umrechnungsregeln und alle Münzen und Scheine.
- „Vorlesen“ liest die Texte mit einer deutschen Stimme vor, sofern das Gerät eine hat.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Startseite |
| `style.css` | Aussehen |
| `sprites.js` | Figuren als SVG |
| `core.js` | Geld-Formate, Aufgaben-Generator, Töne, Speichern |
| `st-a.js` bis `st-d.js` | Die acht Stationen |
| `main.js` | Ablauf, Seekarte, Urkunde, Spickzettel |
