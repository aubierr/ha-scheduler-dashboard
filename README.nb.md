# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · **Norsk** · [Čeština](README.cs.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [简体中文](README.zh-Hans.md)

[![CI](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml)
[![Validate](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml)
[![Demo](https://img.shields.io/badge/demo-live-41BDF5.svg)](https://aubierr.github.io/ha-scheduler-dashboard/?lang=nb)
[![Marketplace Custom](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Et komplett Home Assistant-dashbord for å administrere tidsplanene i
[Scheduler-komponenten](https://github.com/nielsfaber/scheduler-component).

[![Åpne i Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Legg til integrasjonen](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[Prøv livedemoen](https://aubierr.github.io/ha-scheduler-dashboard/?lang=nb)**: dashbordet og kortene med fiktive data, rett
> i nettleseren ([kort](https://aubierr.github.io/ha-scheduler-dashboard/?card&lang=nb)). Endringer går tapt ved ny innlasting.

> [!NOTE]
> **Ungt prosjekt.** Ta sikkerhetskopi av konfigurasjonen før du prøver det, og meld problemer under [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Ukevisning](docs/screenshots/week.png)

*Skjermbildene viser det franske grensesnittet med demodata.*

## Funksjoner

- **I dag:** tidsplaner som er planlagt i dag og kommende starter.
- **Uke:** alle tidsplaner samlet, dag for dag, med ukenavigasjon og filtre. Klikk på et tidsrom for å redigere det.
- **Sanntidsstatus:** hver tidsplan viser om den er **aktiv**, blokkert av betingelsene sine (og hvilken), har **avvik** fra enheten eller er i **konflikt** med en annen tidsplan som styrer samme enhet.
- **Alle tidsplaner:** søk, filtrer på rom, type og etikett, sorter, aktiver eller deaktiver.
- **Redigering:** dragbar 24-timers tidslinje, faste tider eller tider i forhold til solen, ukedager, betingelser, datoperiode,
  etiketter, dupliser, kjør nå og slett.
- Følger det lyse eller mørke temaet i Home Assistant. Fungerer på telefoner og datamaskiner.
- Grensesnitt på 16 språk: norsk, engelsk, fransk, tysk, spansk, italiensk, nederlandsk, polsk, portugisisk (Portugal og Brasil), svensk, dansk, tsjekkisk, russisk, ukrainsk og forenklet kinesisk.

| I dag | Redigering |
|---|---|
| ![Visningen I dag](docs/screenshots/today.png) | ![Redigering](docs/screenshots/editor.png) |

![Alle tidsplaner, mørkt tema](docs/screenshots/all-dark.png)

## Krav

- Home Assistant med [Scheduler-komponenten](https://github.com/nielsfaber/scheduler-component) installert.
  Dette prosjektet er bare et brukergrensesnitt for den.

## Installasjon

Installer først [Scheduler-komponenten](https://github.com/nielsfaber/scheduler-component) og legg den til under
**Innstillinger → Enheter og tjenester**.

### 1. Last ned fra Marketplace

[![Åpne i Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Klikk på knappen, deretter **Installer**, og **start Home Assistant på nytt**.

Manuelt: **Innstillinger → Marketplace → Legg til fra lenke**, skriv inn `https://github.com/aubierr/ha-scheduler-dashboard`, velg typen **Integrasjon**, åpne deretter
**Scheduler Dashboard** og installer den. Å legge til et repository fra en lenke krever at du
[kobler til GitHub](https://www.home-assistant.io/integrations/marketplace/#connecting-github). Før Home Assistant 2026.11, bruk **HACS → ⋮ → Egendefinerte repositorier** med typen
**Integrasjon**.

### 2. Legg til integrasjonen

[![Legg til integrasjonen](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

Eller **Innstillinger → Enheter og tjenester → Legg til integrasjon → Scheduler Dashboard**, og bekreft.

Ferdig: **Tidsplaner** vises i sidepanelet, og kortet registreres automatisk. Hvis siden ikke
vises, last inn nettleseren på nytt (eller start mobilappen på nytt).

> **Kommer du fra 0.1.0?** Det var et repository av typen dashbord (JavaScript). Avinstaller det i Marketplace, fjern
> repository-lenken, slett ressurser du har lagt til manuelt, og følg deretter trinnene over.

### Uten Marketplace

Last ned `scheduler_dashboard.zip` fra den [nyeste utgivelsen](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest), pakk den ut i
`config/custom_components/scheduler_dashboard/`, start Home Assistant på nytt og gjør trinn 2.

## Bruk

Åpne **Tidsplaner** i sidepanelet for å administrere alt.

Legg til det **kompakte kortet** (*Scheduler Dashboard – compact*, med visuell redigering) på dashbordene dine. Det viser
tidsplanene for et rom, en etikett eller en enhetstype, med gjeldende modus, dagen i et blikk og brytere. Trykk på en
tidsplan for å redigere den; pilen åpner hele panelet. Alle innstillinger er valgfrie:

```yaml
type: custom:scheduler-planner-card
area: living_room # områdets id
tag: heating      # tidsplanens etikett
domain: climate   # enhetstype
hide_disabled: true
```

Hele grensesnittet finnes også som kort (*Scheduler Dashboard – full*). Det tar hele bredden i en seksjonsvisning;
bruk en visning av typen *Panel* for å fylle siden:

```yaml
type: custom:scheduler-planner
view: week # valgfritt: today (standard), week eller all
```

Eller som et eget dashbord, i den rå konfigurasjonsredigeringen for et tomt dashbord:

```yaml
strategy:
  type: custom:scheduler-planner
```

## Greit å vite

- En handling kjøres når tidsrommet **begynner**. Slutten av et tidsrom angrer ingenting: for å bytte tilstand igjen,
  legg til et tidsrom som begynner på det tidspunktet.
- Ukedagene gjelder alle tidsrom i en tidsplan (komponentens datamodell).
- «Hverdager» vises som mandag til fredag: helligdager tas ikke med på skjermen.
- I ukevisningen er soltider de samme hver dag (tilnærming), og en engangstidsplan
  vises på hver planlagt dag.
- Å gi en tidsplan nytt navn oppretter entiteten på nytt. Et relatert problem er rapportert i
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- Panelet og kortene er åpne for alle brukere, ikke bare administratorer: som enhver Home Assistant-bruker
  kan de allerede kalle Scheduler-handlingene. Et tidsrom kan gå over midnatt (22:00 → 02:00).
- Tittelen i sidepanelet følger serverens språk. For å endre den: **Innstillinger → Enheter og tjenester →
  Scheduler Dashboard → Konfigurer**.
- Handlinger som redigeringen ikke kan vise, beholdes som de er og vises som *egendefinerte*.

## Planer

Ideer og ønsker er velkomne under [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

## Utvikling

Krever Node.js 22.12 eller nyere.

```sh
npm ci
npm run dev     # demo med fiktive data; legg til ?dark, ?lang=nb eller ?view=week i adressen
npm test
npm run build   # skriver custom_components/scheduler_dashboard/frontend/
```

Se [CONTRIBUTING.md](CONTRIBUTING.md) (på engelsk), blant annet om hvordan man legger til et språk.

## Takk til

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), som står for selve planleggingen.
- Designideer fra [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) og
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Ikoner fra [Material Design Icons](https://pictogrammers.com/library/mdi/).

Dette prosjektet er ikke tilknyttet disse prosjektene.

## Lisens

[MIT](LICENSE)
