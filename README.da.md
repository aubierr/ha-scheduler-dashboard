# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md) · [Svenska](README.sv.md) · **Dansk** · [Norsk](README.nb.md) · [Čeština](README.cs.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [简体中文](README.zh-Hans.md)

[![CI](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml)
[![Validate](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml)
[![Demo](https://img.shields.io/badge/demo-live-41BDF5.svg)](https://aubierr.github.io/ha-scheduler-dashboard/?lang=da)
[![Marketplace Custom](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Et komplet Home Assistant-dashboard til at administrere tidsplanerne i
[Scheduler-komponenten](https://github.com/nielsfaber/scheduler-component).

[![Åbn i Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Tilføj integrationen](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[Prøv livedemoen](https://aubierr.github.io/ha-scheduler-dashboard/?lang=da)**: dashboardet og kortene med fiktive data, direkte
> i browseren ([kort](https://aubierr.github.io/ha-scheduler-dashboard/?card&lang=da)). Ændringer går tabt ved genindlæsning.

> [!NOTE]
> **Ungt projekt.** Tag en sikkerhedskopi af din konfiguration, før du prøver det, og rapportér problemer under [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Ugevisning](docs/screenshots/week.png)

*Skærmbillederne viser den franske brugerflade med demodata.*

## Funktioner

- **I dag:** tidsplaner planlagt i dag og kommende starter.
- **Uge:** alle tidsplaner samlet, dag for dag, med ugenavigation og filtre. Klik på et tidsrum for at redigere det.
- **Live-status:** hver tidsplan viser, om den er **aktiv**, blokeret af sine betingelser (og hvilken), har en **afvigelse** fra enheden eller er i **konflikt** med en anden tidsplan, der styrer samme enhed.
- **Alle tidsplaner:** søg, filtrer efter rum, type og tag, sorter, aktivér eller deaktiver.
- **Editor:** trækbar 24-timers tidslinje, faste tider eller tider i forhold til solen, ugedage, betingelser, datointerval,
  tags, dupliker, kør nu og slet.
- Følger Home Assistants lyse eller mørke tema. Virker på telefoner og computere.
- Brugerflade på 16 sprog: dansk, engelsk, fransk, tysk, spansk, italiensk, nederlandsk, polsk, portugisisk (Portugal og Brasilien), svensk, norsk, tjekkisk, russisk, ukrainsk og forenklet kinesisk.

| I dag | Editor |
|---|---|
| ![Visningen I dag](docs/screenshots/today.png) | ![Editor](docs/screenshots/editor.png) |

![Alle tidsplaner, mørkt tema](docs/screenshots/all-dark.png)

## Krav

- Home Assistant med [Scheduler-komponenten](https://github.com/nielsfaber/scheduler-component) installeret.
  Dette projekt er kun en brugerflade til den.

## Installation

Installer først [Scheduler-komponenten](https://github.com/nielsfaber/scheduler-component), og tilføj den under
**Indstillinger → Enheder og tjenester**.

### 1. Hent fra Marketplace

[![Åbn i Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Klik på knappen, derefter **Installer**, og **genstart Home Assistant**.

Manuelt: **Indstillinger → Marketplace → Tilføj fra link**, indtast `https://github.com/aubierr/ha-scheduler-dashboard`, vælg typen **Integration**, åbn derefter
**Scheduler Dashboard** og installer den. At tilføje et repository fra et link kræver, at du
[forbinder GitHub](https://www.home-assistant.io/integrations/marketplace/#connecting-github). Før Home Assistant 2026.11 skal du bruge **HACS → ⋮ → Brugerdefinerede repositories** med typen
**Integration**.

### 2. Tilføj integrationen

[![Tilføj integrationen](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

Eller **Indstillinger → Enheder og tjenester → Tilføj integration → Scheduler Dashboard**, og bekræft.

Færdig: **Tidsplaner** vises i sidepanelet, og kortet registreres automatisk. Hvis siden ikke
vises, så genindlæs browseren (eller genstart mobilappen).

> **Kommer du fra 0.1.0?** Det var et repository af typen dashboard (JavaScript). Afinstaller det i Marketplace, fjern
> repository-linket, slet ressourcer, du har tilføjet manuelt, og følg derefter trinene ovenfor.

### Uden Marketplace

Hent `scheduler_dashboard.zip` fra den [seneste udgivelse](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest), pak den ud i
`config/custom_components/scheduler_dashboard/`, genstart Home Assistant, og udfør trin 2.

## Brug

Åbn **Tidsplaner** i sidepanelet for at administrere det hele.

Tilføj det **kompakte kort** (*Scheduler Dashboard – compact*, med visuel editor) på dine dashboards. Det viser
tidsplanerne for et rum, et tag eller en enhedstype, med den aktuelle tilstand, dagen i overblik og kontakter. Tryk på en
tidsplan for at redigere den; pilen åbner hele panelet. Alle indstillinger er valgfrie:

```yaml
type: custom:scheduler-planner-card
area: living_room # områdets id
tag: heating      # tidsplanens tag
domain: climate   # enhedstype
hide_disabled: true
```

Hele brugerfladen findes også som kort (*Scheduler Dashboard – full*). Det fylder hele bredden i en sektionsvisning;
brug en visning af typen *Panel* for at fylde siden:

```yaml
type: custom:scheduler-planner
view: week # valgfri: today (standard), week eller all
```

Eller som sit eget dashboard, i den rå konfigurationseditor for et tomt dashboard:

```yaml
strategy:
  type: custom:scheduler-planner
```

## Godt at vide

- En handling udføres, når dens tidsrum **begynder**. Slutningen af et tidsrum fortryder intet: for at skifte tilstand igen,
  tilføj et tidsrum, der begynder på det tidspunkt.
- Ugedagene gælder for alle tidsrum i en tidsplan (komponentens datamodel).
- “Hverdage” vises som mandag til fredag: helligdage tages ikke i betragtning på skærmen.
- I ugevisningen er soltider de samme hver dag (tilnærmelse), og en engangstidsplan
  vises på hver planlagt dag.
- Omdøbning af en tidsplan genskaber dens entitet. Et relateret problem er rapporteret i
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- Panelet og kortene er åbne for alle brugere, ikke kun administratorer: som enhver Home Assistant-bruger
  kan de allerede kalde Scheduler-handlingerne. Et tidsrum kan gå over midnat (22:00 → 02:00).
- Titlen i sidepanelet følger serverens sprog. For at ændre den: **Indstillinger → Enheder og tjenester →
  Scheduler Dashboard → Konfigurer**.
- Handlinger, som editoren ikke kan vise, bevares, som de er, og vises som *brugerdefinerede*.

## Planer

Idéer og ønsker er velkomne under [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

## Udvikling

Kræver Node.js 22.12 eller nyere.

```sh
npm ci
npm run dev     # demo med fiktive data; tilføj ?dark, ?lang=da eller ?view=week til adressen
npm test
npm run build   # skriver custom_components/scheduler_dashboard/frontend/
```

Se [CONTRIBUTING.md](CONTRIBUTING.md) (på engelsk), blandt andet om hvordan man tilføjer et sprog.

## Tak til

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), som står for selve planlægningen.
- Designidéer fra [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) og
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Ikoner fra [Material Design Icons](https://pictogrammers.com/library/mdi/).

Dette projekt er ikke tilknyttet disse projekter.

## Licens

[MIT](LICENSE)
