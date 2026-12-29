# Scheduler Dashboard

**English** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.nb.md) · [Čeština](README.cs.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [简体中文](README.zh-Hans.md)

<!-- ha-marketplace:exclude-start -->

[![CI](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml)
[![Validate](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml)
[![Demo](https://img.shields.io/badge/demo-live-41BDF5.svg)](https://aubierr.github.io/ha-scheduler-dashboard/)
[![Marketplace Custom](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

<!-- ha-marketplace:exclude-end -->

A full Home Assistant dashboard to manage the schedules of the
[Scheduler component](https://github.com/nielsfaber/scheduler-component).

<!-- ha-marketplace:exclude-start -->

[![Open in the Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Add the integration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

<!-- ha-marketplace:exclude-end -->

> [!TIP]
> **[Try the live demo](https://aubierr.github.io/ha-scheduler-dashboard/)**: the dashboard and the cards with fake data, right in your browser
> ([cards](https://aubierr.github.io/ha-scheduler-dashboard/?card), [English](https://aubierr.github.io/ha-scheduler-dashboard/?lang=en)). Changes are lost when you reload.

> [!NOTE]
> **Young project.** Back up your configuration before trying it, and report problems in the [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Week view](docs/screenshots/week.png)

*Screenshots show the French interface with demo data.*

## Features

- **Today:** schedules planned today and upcoming triggers.
- **Week:** every schedule together, day by day, with week navigation and filters. Click a slot to edit it.
- **Live status:** each schedule shows whether it is **Active**, blocked by its conditions (and which one), in **Mismatch** with the device, or in **Conflict** with another schedule driving the same device.
- **All schedules:** search, filter by room, type and tag, sort, enable or disable.
- **Editor:** draggable 24-hour timeline, fixed or sun-relative times, weekdays, conditions, date range,
  tags, duplicate, run now and delete.
- Follows the Home Assistant light or dark theme. Works on phones and desktops.
- Interface in 16 languages: English, French, German, Spanish, Italian, Dutch, Polish, Portuguese (Portugal and Brazil), Swedish, Danish, Norwegian, Czech, Russian, Ukrainian and Simplified Chinese.

| Today | Editor |
|---|---|
| ![Today view](docs/screenshots/today.png) | ![Editor](docs/screenshots/editor.png) |

![All schedules, dark theme](docs/screenshots/all-dark.png)

## Requirements

- Home Assistant with the [Scheduler component](https://github.com/nielsfaber/scheduler-component) installed.
  This project is only a user interface for it.

<!-- ha-marketplace:exclude-start -->

## Installation

Install the [Scheduler component](https://github.com/nielsfaber/scheduler-component) first and add it in
**Settings → Devices & services**.

### 1. Download from the Marketplace

[![Open in the Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Click the button, then **Install**, and **restart Home Assistant**.

By hand: **Settings → Marketplace → Add from link**, enter `https://github.com/aubierr/ha-scheduler-dashboard`, choose the type **Integration**, then open
**Scheduler Dashboard** and install it. Adding a repository from a link requires
[connecting GitHub](https://www.home-assistant.io/integrations/marketplace/#connecting-github). Before Home Assistant 2026.11, use **HACS → ⋮ → Custom repositories** with the type
**Integration**.

### 2. Add the integration

[![Add the integration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

Or **Settings → Devices & services → Add integration → Scheduler Dashboard**, then confirm.

That's it: **Schedules** appears in the sidebar. The card is registered automatically. If the page does not show
up, reload the browser (or restart the mobile app).

> **Coming from 0.1.0?** It was a dashboard (JavaScript) repository. In the Marketplace, uninstall it and remove the
> repository link, delete any resource you added by hand, then follow the steps above.

### Without the Marketplace

Download `scheduler_dashboard.zip` from the [latest release](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest), extract it into
`config/custom_components/scheduler_dashboard/`, restart Home Assistant and do step 2.

<!-- ha-marketplace:exclude-end -->

## Usage

Open **Schedules** in the sidebar to manage everything.

On your dashboards, add the **compact card** (*Scheduler Dashboard – compact*, with a visual editor). It lists the
schedules of a room, a tag or a device type, with the current mode, the day at a glance and on/off switches. Tap a
schedule to edit it; the arrow opens the full panel. All settings are optional:

```yaml
type: custom:scheduler-planner-card
area: living_room # area id
tag: heating      # schedule tag
domain: climate   # device type
hide_disabled: true
```

The whole interface is also available as a card (*Scheduler Dashboard – full*). It takes the full width of a sections
view; to fill the page, use a view of type *Panel*:

```yaml
type: custom:scheduler-planner
view: week # optional: today (default), week or all
```

Or as a dashboard of its own, in the raw configuration editor of an empty dashboard:

```yaml
strategy:
  type: custom:scheduler-planner
```

## Good to know

- An action runs when its slot **starts**. The end of a slot reverts nothing: to change state again,
  add a slot starting at that time.
- Weekdays apply to all the slots of a schedule (component data model).
- “Workdays” is displayed as Monday to Friday: public holidays are not taken into account on screen.
- In the Week view, sun-relative times are the same every day (approximation), and a one-time schedule
  appears on each planned day.
- Renaming a schedule recreates its entity. A related problem is reported in
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- The panel and the cards are open to every user, not only administrators: like any Home Assistant user, they
  can already call the Scheduler actions. A schedule can cross midnight (22:00 → 02:00).
- The title in the sidebar follows the language of the server. To change it: **Settings → Devices & services →
  Scheduler Dashboard → Configure**.
- Actions the editor cannot represent are kept as they are and shown as *custom*.

## Roadmap

Ideas and requests are welcome in the [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

<!-- ha-marketplace:exclude-start -->

## Development

Requires Node.js 22.12 or later.

```sh
npm ci
npm run dev     # demo with mock data; add ?dark, ?lang=en or ?view=week to the address
npm test
npm run build   # writes custom_components/scheduler_dashboard/frontend/
```

See [CONTRIBUTING.md](CONTRIBUTING.md), including how to add a language.

<!-- ha-marketplace:exclude-end -->

## Credits

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), which does the actual scheduling.
- Design ideas from [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) and
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Icons from [Material Design Icons](https://pictogrammers.com/library/mdi/).

This project is not affiliated with those projects.

## License

[MIT](LICENSE)
