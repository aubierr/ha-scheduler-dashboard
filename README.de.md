# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · **Deutsch** · [Español](README.es.md)

Ein vollständiges Home-Assistant-Dashboard zur Verwaltung der Zeitpläne der
[Scheduler-Komponente](https://github.com/nielsfaber/scheduler-component).

> [!WARNING]
> **Frühe Version.** Sie wurde bisher nur mit Testdaten geprüft, noch nicht auf einer echten Home-Assistant-Instanz.
> Sichere deine Konfiguration und probiere sie an einem entbehrlichen Zeitplan aus.
> Rückmeldungen sind in den [Issues](https://github.com/aubierr/ha-scheduler-dashboard/issues) willkommen.

![Wochenansicht](docs/screenshots/week.png)

*Die Screenshots zeigen die französische Oberfläche mit Demodaten.*

## Funktionen

- **Heute:** heute geplante Zeitpläne und die nächsten Ausführungen.
- **Woche:** alle Zeitpläne gemeinsam, Tag für Tag, mit Wochennavigation und Filtern. Ein Klick auf ein Zeitfenster öffnet den Editor.
- **Alle Zeitpläne:** Suche, Filter nach Raum, Typ und Tag, Sortierung, Aktivieren und Deaktivieren.
- **Editor:** ziehbare 24-Stunden-Leiste, feste oder sonnenabhängige Zeiten, Wochentage, Bedingungen,
  Zeitraum, Tags, Duplizieren, sofort ausführen und Löschen.
- Folgt dem hellen oder dunklen Design von Home Assistant. Für Smartphone und Computer.
- Oberfläche in Deutsch, Englisch, Französisch, Spanisch, Italienisch und Niederländisch.

## Voraussetzungen

- Home Assistant mit installierter [Scheduler-Komponente](https://github.com/nielsfaber/scheduler-component).
  Dieses Projekt ist nur deren Benutzeroberfläche.

## Installation

### HACS (benutzerdefiniertes Repository)

1. HACS → ⋮ → **Benutzerdefinierte Repositories**.
2. `https://github.com/aubierr/ha-scheduler-dashboard` mit dem Typ **Dashboard** hinzufügen.
3. **Scheduler Dashboard** herunterladen. Solange es nur Vorabversionen gibt, müssen eventuell Beta-Versionen erlaubt werden.
4. Browserseite neu laden.

### Manuell

1. `ha-scheduler-dashboard.js` aus den [Releases](https://github.com/aubierr/ha-scheduler-dashboard/releases)
   (oder aus [`dist/`](dist)) nach `config/www/` kopieren.
2. **Einstellungen → Dashboards → ⋮ → Ressourcen:** `/local/ha-scheduler-dashboard.js` als
   **JavaScript-Modul** hinzufügen. Dafür ist eventuell der *erweiterte Modus* im Benutzerprofil nötig.
3. Browserseite neu laden.

## Verwendung

Als eigenes Dashboard (leeres Dashboard anlegen und im Raw-Konfigurationseditor einfügen):

```yaml
strategy:
  type: custom:scheduler-planner
```

Als Karte, am besten in einer Ansicht vom Typ *Panel*:

```yaml
type: custom:scheduler-planner
view: week # optional: today (Standard), week oder all
```

## Gut zu wissen

- Eine Aktion wird zu **Beginn** ihres Zeitfensters ausgeführt. Das Ende macht nichts rückgängig:
  Zum erneuten Umschalten ein Zeitfenster hinzufügen, das dann beginnt.
- Die Wochentage gelten für alle Zeitfenster eines Zeitplans.
- „Werktage“ wird als Montag bis Freitag angezeigt, Feiertage werden in der Anzeige nicht berücksichtigt.
- In der Wochenansicht sind sonnenabhängige Zeiten an jedem Tag gleich (Näherung), und ein einmaliger
  Zeitplan erscheint an jedem geplanten Tag.
- Beim Umbenennen wird die Entität neu erstellt. Siehe
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- Aktionen, die der Editor nicht darstellen kann, bleiben unverändert erhalten.

## Entwicklung und Lizenz

Siehe das [englische README](README.md#development) und [CONTRIBUTING.md](CONTRIBUTING.md).
Lizenz: [MIT](LICENSE). Dieses Projekt ist nicht mit den genannten Projekten verbunden.
