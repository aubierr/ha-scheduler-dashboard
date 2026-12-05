# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md) · **Svenska** · [Dansk](README.da.md) · [Norsk](README.nb.md) · [Čeština](README.cs.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [简体中文](README.zh-Hans.md)

[![CI](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml)
[![Validate](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml)
[![Demo](https://img.shields.io/badge/demo-live-41BDF5.svg)](https://aubierr.github.io/ha-scheduler-dashboard/?lang=sv)
[![Marketplace Custom](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

En komplett Home Assistant-instrumentpanel för att hantera scheman i
[Scheduler-komponenten](https://github.com/nielsfaber/scheduler-component).

[![Öppna i Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Lägg till integrationen](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[Prova livedemon](https://aubierr.github.io/ha-scheduler-dashboard/?lang=sv)**: instrumentpanelen och korten med påhittade data, direkt
> i webbläsaren ([kort](https://aubierr.github.io/ha-scheduler-dashboard/?card&lang=sv)). Ändringar försvinner när sidan laddas om.

> [!NOTE]
> **Ungt projekt.** Säkerhetskopiera din konfiguration innan du provar och rapportera problem under [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Veckovy](docs/screenshots/week.png)

*Skärmbilderna visar det franska gränssnittet med demodata.*

## Funktioner

- **Idag:** scheman som är planerade idag och kommande starter.
- **Vecka:** alla scheman tillsammans, dag för dag, med veckonavigering och filter. Klicka på en tidslucka för att redigera den.
- **Livestatus:** varje schema visar om det är **aktivt**, blockerat av sina villkor (och vilket), har en **avvikelse** mot enheten eller är i **konflikt** med ett annat schema som styr samma enhet.
- **Alla scheman:** sök, filtrera på rum, typ och tagg, sortera, aktivera eller inaktivera.
- **Redigerare:** dragbar 24-timmars tidslinje, fasta tider eller tider relativt solen, veckodagar, villkor, datumintervall,
  taggar, duplicera, kör nu och ta bort.
- Följer Home Assistants ljusa eller mörka tema. Fungerar på telefoner och datorer.
- Gränssnitt på 16 språk: svenska, engelska, franska, tyska, spanska, italienska, nederländska, polska, portugisiska (Portugal och Brasilien), danska, norska, tjeckiska, ryska, ukrainska och förenklad kinesiska.

| Idag | Redigerare |
|---|---|
| ![Vyn Idag](docs/screenshots/today.png) | ![Redigerare](docs/screenshots/editor.png) |

![Alla scheman, mörkt tema](docs/screenshots/all-dark.png)

## Krav

- Home Assistant med [Scheduler-komponenten](https://github.com/nielsfaber/scheduler-component) installerad.
  Det här projektet är bara ett användargränssnitt för den.

## Installation

Installera först [Scheduler-komponenten](https://github.com/nielsfaber/scheduler-component) och lägg till den under
**Inställningar → Enheter och tjänster**.

### 1. Hämta från Marketplace

[![Öppna i Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Klicka på knappen, sedan **Installera**, och **starta om Home Assistant**.

Manuellt: **Inställningar → Marketplace → Lägg till från länk**, ange `https://github.com/aubierr/ha-scheduler-dashboard`, välj typen **Integration**, öppna sedan
**Scheduler Dashboard** och installera den. Att lägga till ett repository från en länk kräver att du
[ansluter GitHub](https://www.home-assistant.io/integrations/marketplace/#connecting-github). Före Home Assistant 2026.11, använd **HACS → ⋮ → Anpassade repositorier** med typen
**Integration**.

### 2. Lägg till integrationen

[![Lägg till integrationen](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

Eller **Inställningar → Enheter och tjänster → Lägg till integration → Scheduler Dashboard** och bekräfta.

Klart: **Scheman** visas i sidofältet och kortet registreras automatiskt. Om sidan inte
visas, ladda om webbläsaren (eller starta om mobilappen).

> **Kommer du från 0.1.0?** Det var ett repository av typen dashboard (JavaScript). Avinstallera det i Marketplace och ta bort
> repository-länken, ta bort resurser du lagt till för hand och följ sedan stegen ovan.

### Utan Marketplace

Hämta `scheduler_dashboard.zip` från den [senaste versionen](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest), packa upp den i
`config/custom_components/scheduler_dashboard/`, starta om Home Assistant och gör steg 2.

## Användning

Öppna **Scheman** i sidofältet för att hantera allt.

Lägg till det **kompakta kortet** (*Scheduler Dashboard – compact*, med visuell redigerare) på dina instrumentpaneler. Det listar
scheman för ett rum, en tagg eller en enhetstyp, med aktuellt läge, dagen i korthet och reglage. Tryck på ett
schema för att redigera det; pilen öppnar hela panelen. Alla inställningar är valfria:

```yaml
type: custom:scheduler-planner-card
area: living_room # områdets id
tag: heating      # schemats tagg
domain: climate   # enhetstyp
hide_disabled: true
```

Hela gränssnittet finns också som kort (*Scheduler Dashboard – full*). Det tar hela bredden i en sektionsvy;
använd en vy av typen *Panel* för att fylla sidan:

```yaml
type: custom:scheduler-planner
view: week # valfritt: today (standard), week eller all
```

Eller som en egen instrumentpanel, i rå konfigurationsredigerare för en tom instrumentpanel:

```yaml
strategy:
  type: custom:scheduler-planner
```

## Bra att veta

- En åtgärd körs när dess tidslucka **börjar**. Slutet på en tidslucka ångrar ingenting: för att byta läge igen,
  lägg till en tidslucka som börjar vid den tiden.
- Veckodagarna gäller alla tidsluckor i ett schema (komponentens datamodell).
- ”Vardagar” visas som måndag till fredag: helgdagar tas inte med på skärmen.
- I veckovyn är soltider desamma varje dag (approximation), och ett engångsschema
  visas på varje planerad dag.
- Att byta namn på ett schema skapar dess entitet på nytt. Ett relaterat problem är rapporterat i
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- Panelen och korten är öppna för alla användare, inte bara administratörer: som alla Home Assistant-användare
  kan de redan anropa Scheduler-åtgärderna. En tidslucka kan gå över midnatt (22:00 → 02:00).
- Titeln i sidofältet följer serverns språk. För att ändra den: **Inställningar → Enheter och tjänster →
  Scheduler Dashboard → Konfigurera**.
- Åtgärder som redigeraren inte kan visa behålls som de är och visas som *anpassade*.

## Planer

Idéer och önskemål är välkomna under [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

## Utveckling

Kräver Node.js 22.12 eller senare.

```sh
npm ci
npm run dev     # demo med påhittade data; lägg till ?dark, ?lang=sv eller ?view=week i adressen
npm test
npm run build   # skriver custom_components/scheduler_dashboard/frontend/
```

Se [CONTRIBUTING.md](CONTRIBUTING.md) (på engelska), bland annat om hur man lägger till ett språk.

## Tack till

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), som sköter själva schemaläggningen.
- Designidéer från [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) och
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Ikoner från [Material Design Icons](https://pictogrammers.com/library/mdi/).

Det här projektet är inte knutet till de projekten.

## Licens

[MIT](LICENSE)
