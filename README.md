# Compact Weather Card

Kompakte Lovelace-Wetterkarte für Home Assistant – nur das, was wirklich wichtig ist:

- **Wetterwarnungen** ([DWD Unwetterwarnungen](https://www.home-assistant.io/integrations/dwd_weather_warnings/)) – erscheinen nur, wenn eine Warnung aktiv oder angekündigt ist, und stehen dann ganz oben. Farbe je Warnstufe (gelb / orange / rot / violett), Tippen klappt Beschreibung und Verhaltenshinweise auf. Bei mehreren Warnungen steht die aktive, schwerste vorne, die übrigen als farbige Punkte mit „+N weitere“.
- **Aktuelles Wetter** – Wetter-Icon, Temperatur (optional vom eigenen Außensensor), Zustand, gefühlte Temperatur, heutige Tiefst-/Höchstwerte, Niederschlag und Wind.
- **UV-Index** ([OpenUV](https://www.home-assistant.io/integrations/openuv/)) – Badge in WHO-Farbe, darunter optional Tagesmaximum und Sonnenschutz-Zeitfenster.
- **Morgen** – eine Zeile mit Zustand, Tiefst-/Höchstwert, Niederschlag(-wahrscheinlichkeit) und Wind.

Keine Abhängigkeiten, Deutsch und Englisch, Hell- und Dunkelmodus, vollständig über den visuellen Editor konfigurierbar. Die Vorhersage kommt live per `weather/subscribe_forecast` – keine Template-Sensoren nötig. Funktioniert mit Tages-, Halbtages- oder reinen Stunden-Vorhersagen (z. B. Met.no, DWD, OpenWeatherMap).

## Installation

### HACS (benutzerdefiniertes Repository)

1. HACS → ⋮ → **Benutzerdefinierte Repositories** → `https://github.com/zulu101/ha-weather-card`, Typ **Dashboard**.
2. **Compact Weather Card** installieren und den Browser neu laden.

### Manuell

1. `compact-weather-card.js` nach `config/www/compact-weather-card.js` kopieren.
2. **Einstellungen → Dashboards → ⋮ → Ressourcen → Ressource hinzufügen**
   URL `/local/compact-weather-card.js`, Typ **JavaScript-Modul**.
3. Browser neu laden (ggf. Cache leeren).

## Konfiguration

Im Dashboard **Karte hinzufügen → Compact Weather Card**. Wetter-Entität, OpenUV und DWD werden automatisch vorausgewählt, alles Weitere stellst du im Editor ein.

Für OpenUV wählst du **einen** Sensor aus – UV-Maximum und Schutzfenster findet die Karte selbst über das Gerät der Integration. Bei DWD kannst du **mehrere Regionen** wählen (z. B. Kreis und Gemeinde): die Warnungen werden zusammengeführt, doppelte zusammengefasst, und in den Details steht die Region dazu.

| Option | Standard | Beschreibung |
| :--- | :--- | :--- |
| `entity` | – | Wetter-Entität (Pflicht) |
| `temperature_entity` | – | Eigener Temperatursensor statt der Temperatur der Wetter-Entität |
| `uv_entity` | – | OpenUV-Sensor „Aktueller UV-Index“ |
| `warning_entity` | – | DWD-Sensor(en) „Aktuelle Warnstufe“, eine Entität oder eine Liste |
| `show_details` | `true` | Regen & Wind anzeigen |
| `show_uv_details` | `true` | UV-Tagesmaximum und Sonnenschutz-Fenster anzeigen |
| `show_tomorrow` | `true` | Vorhersage für morgen anzeigen |
| `show_advance_warnings` | `true` | Auch angekündigte Warnungen anzeigen, die erst später beginnen (gestrichelter Rahmen, „ab 00:00 – 09:00“) |
| `title` | – | Überschrift der Karte |

Ein Tipp auf das aktuelle Wetter oder die Morgen-Zeile öffnet den Wetter-Dialog, ein Tipp auf das UV-Badge den UV-Sensor.

### DWD Unwetterwarnungen einrichten

**Einstellungen → Geräte & Dienste → Integration hinzufügen → DWD Weather Warnings**, dann deine Warncell-ID oder den Namen deines Kreises bzw. deiner Gemeinde eingeben ([Liste der Warncell-IDs](https://www.dwd.de/DE/leistungen/opendata/help/warnungen/cap_warncellids_csv.html)).

## Demo

`demo/index.html` zeigt die Karte mit Beispieldaten (Sturm, extremes Unwetter, Sommer mit hohem UV, …). Zum Ansehen im Projektordner einen lokalen Server starten, z. B. `python3 -m http.server`, und `http://localhost:8000/demo/` öffnen.
