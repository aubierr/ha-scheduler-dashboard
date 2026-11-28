# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · **Deutsch** · [Español](README.es.md)

Ein vollständiges Home-Assistant-Dashboard zur Verwaltung der Zeitpläne der
[Scheduler-Komponente](https://github.com/nielsfaber/scheduler-component).

[![Im Marketplace öffnen](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=plugin)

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

### Über den Marketplace (empfohlen)

Ab Home Assistant 2026.11 ersetzt der integrierte Marketplace HACS. Klicke auf den Button:

[![Im Marketplace öffnen](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=plugin)

Oder füge das Repository manuell hinzu:

1. **Einstellungen → Marketplace → Über Link hinzufügen** (*Add from link*).
2. `https://github.com/aubierr/ha-scheduler-dashboard` eingeben und bestätigen. Falls nach einem Typ gefragt wird, **Dashboard** wählen.
3. **Scheduler Dashboard** öffnen und installieren.
4. Browserseite neu laden.

Dafür muss [GitHub mit dem Marketplace verbunden](https://www.home-assistant.io/integrations/marketplace/#connecting-github) werden.
Werden Ressourcen in YAML verwaltet, die bei der Installation angezeigte Zeile hinzufügen.

**Älteres Home Assistant mit HACS:** Derselbe Button öffnet HACS. Manuell: HACS → ⋮ → **Benutzerdefinierte Repositories**,
dann die obige Adresse mit dem Typ **Dashboard** hinzufügen.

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
