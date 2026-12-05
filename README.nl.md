# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · **Nederlands** · [Polski](README.pl.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.nb.md) · [Čeština](README.cs.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [简体中文](README.zh-Hans.md)

Een volledig Home Assistant-dashboard om de schema’s van de
[Scheduler-component](https://github.com/nielsfaber/scheduler-component) te beheren.

[![Openen in de Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Integratie toevoegen](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[Probeer de online demo](https://aubierr.github.io/ha-scheduler-dashboard/?lang=nl)**: het dashboard en de kaarten met nepgegevens,
> direct in je browser ([kaarten](https://aubierr.github.io/ha-scheduler-dashboard/?card&lang=nl)). Wijzigingen gaan verloren bij herladen.

> [!NOTE]
> **Jong project.** Maak een back-up van je configuratie voordat je het probeert, en meld problemen in de [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Weekweergave](docs/screenshots/week.png)

*De schermafbeeldingen tonen de Franse interface met demogegevens.*

## Functies

- **Vandaag:** de schema’s van vandaag en de volgende uitvoeringen.
- **Week:** alle schema’s samen, dag per dag, met navigatie en filters. Klik op een tijdvak om het te bewerken.
- **Live status:** elk schema toont of het **Actief** is, geblokkeerd door zijn voorwaarden (en welke), in **Afwijking** met het apparaat, of in **Conflict** met een ander schema dat hetzelfde apparaat aanstuurt.
- **Alle schema’s:** zoeken, filteren op ruimte, type en tag, sorteren, in- en uitschakelen.
- **Editor:** versleepbare 24-uurs tijdlijn, vaste of zon-gebonden tijden, weekdagen, voorwaarden, periode,
  tags, dupliceren, nu uitvoeren en verwijderen.
- Volgt het lichte of donkere thema van Home Assistant. Werkt op telefoon en computer.
- Interface in 16 talen: Nederlands, Engels, Frans, Duits, Spaans, Italiaans, Pools, Portugees (Portugal en Brazilië), Zweeds, Deens, Noors, Tsjechisch, Russisch, Oekraïens en vereenvoudigd Chinees.

## Vereisten

- Home Assistant met de [Scheduler-component](https://github.com/nielsfaber/scheduler-component) geïnstalleerd.
  Dit project is daar alleen een gebruikersinterface voor.

## Installatie

Installeer eerst de [Scheduler-component](https://github.com/nielsfaber/scheduler-component) en voeg hem toe via
**Instellingen → Apparaten en diensten**.

### 1. Downloaden uit de Marketplace

[![Openen in de Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Klik op de knop, dan op **Installeren**, en **herstart Home Assistant**.

Handmatig: **Instellingen → Marketplace → Toevoegen via link**, vul `https://github.com/aubierr/ha-scheduler-dashboard` in,
kies het type **Integratie**, open **Scheduler Dashboard** en installeer het. Een repository via een link toevoegen vereist
[GitHub koppelen](https://www.home-assistant.io/integrations/marketplace/#connecting-github). Gebruik vóór Home Assistant 2026.11
**HACS → ⋮ → Aangepaste repositories** met het type **Integratie**.

### 2. De integratie toevoegen

[![Integratie toevoegen](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

Of **Instellingen → Apparaten en diensten → Integratie toevoegen → Scheduler Dashboard**, en bevestig.

Klaar: **Schema’s** verschijnt in de zijbalk en de kaart wordt automatisch geregistreerd. Verschijnt de pagina niet,
herlaad dan de browser (of herstart de mobiele app).

### Zonder de Marketplace

Download `scheduler_dashboard.zip` uit de [laatste release](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest), pak het uit in
`config/custom_components/scheduler_dashboard/`, herstart Home Assistant en voer stap 2 uit.

## Gebruik

Open **Schema’s** in de zijbalk om alles te beheren.

Voeg op je dashboards de **compacte kaart** toe (*Scheduler Dashboard – compact*, met visuele editor). Ze toont de
schema’s van een ruimte, een tag of een apparaattype, met de huidige modus, de dag in één oogopslag en schakelaars.
Alle instellingen zijn optioneel:

```yaml
type: custom:scheduler-planner-card
area: living_room # id van de ruimte
tag: heating      # tag van het schema
domain: climate   # apparaattype
hide_disabled: true
```

De hele interface is ook beschikbaar als kaart (*Scheduler Dashboard – full*), over de volle breedte; gebruik een
weergave van het type *Paneel* om de pagina te vullen:

```yaml
type: custom:scheduler-planner
view: week # optioneel: today (standaard), week of all
```

## Goed om te weten

- Een actie wordt uitgevoerd aan het **begin** van haar tijdvak. Het einde van een tijdvak draait niets terug: voeg
  een tijdvak toe dat op dat moment begint om opnieuw van toestand te wisselen.
- Weekdagen gelden voor alle tijdvakken van een schema (datamodel van de component).
- ‘Werkdagen’ wordt weergegeven als maandag tot en met vrijdag: feestdagen worden op het scherm niet meegenomen.
- In de weekweergave zijn tijden ten opzichte van de zon elke dag gelijk (benadering), en een eenmalig schema
  verschijnt op elke geplande dag.
- Een schema hernoemen maakt zijn entiteit opnieuw aan. Een verwant probleem is gemeld in
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- Het paneel en de kaarten staan open voor alle gebruikers, niet alleen beheerders: zoals elke Home Assistant-gebruiker
  kunnen ze de Scheduler-acties al aanroepen. Een tijdvak kan over middernacht gaan (22:00 → 02:00).
- De titel in de zijbalk volgt de taal van de server. Wijzigen: **Instellingen → Apparaten & services →
  Scheduler Dashboard → Configureren**.
- Acties die de editor niet kan weergeven, blijven ongewijzigd behouden en worden als *aangepast* getoond.

## Gepland

Ideeën en verzoeken zijn welkom in de [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

## Ontwikkeling

Vereist Node.js 22.12 of nieuwer.

```sh
npm ci
npm run dev     # demo met nepgegevens; voeg ?dark, ?lang=nl of ?view=week toe aan het adres
npm test
npm run build   # schrijft naar custom_components/scheduler_dashboard/frontend/
```

Zie [CONTRIBUTING.md](CONTRIBUTING.md) (in het Engels), ook om een taal toe te voegen.

## Met dank aan

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), dat het eigenlijke plannen doet.
- Ontwerpideeën van [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) en
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Pictogrammen van [Material Design Icons](https://pictogrammers.com/library/mdi/).

Dit project is niet verbonden aan die projecten.

## Licentie

[MIT](LICENSE)
