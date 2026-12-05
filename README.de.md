# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · **Deutsch** · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.nb.md) · [Čeština](README.cs.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [简体中文](README.zh-Hans.md)

Ein vollständiges Home-Assistant-Dashboard zur Verwaltung der Zeitpläne der
[Scheduler-Komponente](https://github.com/nielsfaber/scheduler-component).

[![Im Marketplace öffnen](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Integration hinzufügen](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[Live-Demo ausprobieren](https://aubierr.github.io/ha-scheduler-dashboard/?lang=de)**: Dashboard und Karten mit Testdaten direkt im Browser
> ([Karten](https://aubierr.github.io/ha-scheduler-dashboard/?card&lang=de)). Änderungen gehen beim Neuladen verloren.

> [!NOTE]
> **Junges Projekt.** Sichere vorher deine Konfiguration und melde Probleme in den [Issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Wochenansicht](docs/screenshots/week.png)

*Die Screenshots zeigen die französische Oberfläche mit Demodaten.*

## Funktionen

- **Heute:** heute geplante Zeitpläne und die nächsten Ausführungen.
- **Woche:** alle Zeitpläne gemeinsam, Tag für Tag, mit Wochennavigation und Filtern. Ein Klick auf ein Zeitfenster öffnet den Editor.
- **Live-Status:** jeder Zeitplan zeigt, ob er **Aktiv** ist, von seinen Bedingungen blockiert wird (und von welcher), eine **Abweichung** zum Gerät hat oder im **Konflikt** mit einem anderen Zeitplan für dasselbe Gerät steht.
- **Alle Zeitpläne:** Suche, Filter nach Raum, Typ und Tag, Sortierung, Aktivieren und Deaktivieren.
- **Editor:** ziehbare 24-Stunden-Leiste, feste oder sonnenabhängige Zeiten, Wochentage, Bedingungen,
  Zeitraum, Tags, Duplizieren, sofort ausführen und Löschen.
- Folgt dem hellen oder dunklen Design von Home Assistant. Für Smartphone und Computer.
- Oberfläche in 16 Sprachen: Deutsch, Englisch, Französisch, Spanisch, Italienisch, Niederländisch, Polnisch, Portugiesisch (Portugal und Brasilien), Schwedisch, Dänisch, Norwegisch, Tschechisch, Russisch, Ukrainisch und vereinfachtes Chinesisch.

## Voraussetzungen

- Home Assistant mit installierter [Scheduler-Komponente](https://github.com/nielsfaber/scheduler-component).
  Dieses Projekt ist nur deren Benutzeroberfläche.

## Installation

Installiere zuerst die [Scheduler-Komponente](https://github.com/nielsfaber/scheduler-component) und füge sie unter
**Einstellungen → Geräte & Dienste** hinzu.

### 1. Aus dem Marketplace herunterladen

[![Im Marketplace öffnen](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Klicke auf den Button, dann auf **Installieren**, und **starte Home Assistant neu**.

Manuell: **Einstellungen → Marketplace → Über Link hinzufügen** (*Add from link*), `https://github.com/aubierr/ha-scheduler-dashboard` eingeben, Typ
**Integration** wählen und **Scheduler Dashboard** installieren. Dafür muss [GitHub verbunden](https://www.home-assistant.io/integrations/marketplace/#connecting-github) werden.
Vor Home Assistant 2026.11: **HACS → ⋮ → Benutzerdefinierte Repositories**, Typ **Integration**.

### 2. Integration hinzufügen

[![Integration hinzufügen](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

Oder **Einstellungen → Geräte & Dienste → Integration hinzufügen → Scheduler Dashboard**.

Fertig: **Zeitpläne** erscheint in der Seitenleiste, die Karte wird automatisch registriert.

> **Von 0.1.0?** Das war ein Dashboard-Repository. Deinstalliere es im Marketplace, entferne den Repository-Link und
> manuell angelegte Ressourcen und folge dann den Schritten oben.

### Ohne Marketplace

Lade `scheduler_dashboard.zip` aus dem [neuesten Release](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest) herunter, entpacke es nach
`config/custom_components/scheduler_dashboard/`, starte Home Assistant neu und folge Schritt 2.

## Verwendung

Öffne **Zeitpläne** in der Seitenleiste, um alles zu verwalten.

Für Dashboards gibt es die **kompakte Karte** (*Scheduler Dashboard – compact*, mit visuellem Editor): Zeitpläne eines
Raums, Tags oder Gerätetyps mit aktuellem Modus, Tagesübersicht und Schaltern. Alle Einstellungen sind optional:

```yaml
type: custom:scheduler-planner-card
area: living_room # Raum-ID
tag: heating      # Tag
domain: climate   # Gerätetyp
hide_disabled: true
```

Die gesamte Oberfläche ist auch als Karte nutzbar:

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
- Panel und Karten stehen allen Benutzern offen, nicht nur Administratoren: wie jeder Home-Assistant-Benutzer
  können sie die Scheduler-Aktionen ohnehin aufrufen. Ein Zeitfenster kann über Mitternacht gehen (22:00 → 02:00).
- Der Titel in der Seitenleiste folgt der Sprache des Servers. Ändern: **Einstellungen → Geräte & Dienste →
  Scheduler Dashboard → Konfigurieren**.
- Aktionen, die der Editor nicht darstellen kann, bleiben unverändert erhalten.

## Geplant

Ideen und Wünsche sind in den [Issues](https://github.com/aubierr/ha-scheduler-dashboard/issues) willkommen.

## Entwicklung

Benötigt Node.js 22.12 oder neuer.

```sh
npm ci
npm run dev     # Demo mit Testdaten; ?dark, ?lang=de oder ?view=week an die Adresse anhängen
npm test
npm run build   # erzeugt custom_components/scheduler_dashboard/frontend/
```

Siehe [CONTRIBUTING.md](CONTRIBUTING.md) (auf Englisch), auch zum Hinzufügen einer Sprache.

## Danksagung

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), das die eigentliche Planung übernimmt.
- Designideen von [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) und
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Symbole von [Material Design Icons](https://pictogrammers.com/library/mdi/).

Dieses Projekt ist nicht mit diesen Projekten verbunden.

## Lizenz

[MIT](LICENSE)
