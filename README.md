# Scheduler Dashboard

**English** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md)

[![CI](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml)
[![Marketplace Custom](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A full Home Assistant dashboard to manage the schedules of the
[Scheduler component](https://github.com/nielsfaber/scheduler-component).

[![Open in the Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=plugin)

> [!WARNING]
> **Early version.** It has only been tested with mock data, not yet on a real Home Assistant instance.
> Back up your configuration and try it on a schedule you can afford to lose.
> Feedback is welcome in the [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Week view](docs/screenshots/week.png)

*Screenshots show the French interface with demo data.*

## Features

- **Today:** schedules planned today and upcoming triggers.
- **Week:** every schedule together, day by day, with week navigation and filters. Click a slot to edit it.
- **All schedules:** search, filter by room, type and tag, sort, enable or disable.
- **Editor:** draggable 24-hour timeline, fixed or sun-relative times, weekdays, conditions, date range,
  tags, duplicate, run now and delete.
- Follows the Home Assistant light or dark theme. Works on phones and desktops.
- Interface in English, French, German, Spanish, Italian and Dutch.

| Today | Editor |
|---|---|
| ![Today view](docs/screenshots/today.png) | ![Editor](docs/screenshots/editor.png) |

![All schedules, dark theme](docs/screenshots/all-dark.png)

## Requirements

- Home Assistant with the [Scheduler component](https://github.com/nielsfaber/scheduler-component) installed.
  This project is only a user interface for it.

## Installation

### With the Marketplace (recommended)

Home Assistant 2026.11 or later has a built-in Marketplace, which replaces HACS. Click the button:

[![Open in the Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=plugin)

Or add it by hand:

1. **Settings → Marketplace → Add from link**.
2. Enter `https://github.com/aubierr/ha-scheduler-dashboard` and select **Add**. If asked for a type, choose **Dashboard**.
3. Open **Scheduler Dashboard** and install it.
4. Reload the browser page.

Adding a repository from a link requires [connecting GitHub](https://www.home-assistant.io/integrations/marketplace/#connecting-github) to the Marketplace.
If your dashboard resources are managed in YAML, add the resource line shown during installation.

**Older Home Assistant with HACS:** the same button opens HACS. By hand: HACS → ⋮ → **Custom repositories**,
then add the address above with the type **Dashboard**.

### Manual

1. Download `ha-scheduler-dashboard.js` from the [releases](https://github.com/aubierr/ha-scheduler-dashboard/releases)
   (or from [`dist/`](dist)) into `config/www/`.
2. **Settings → Dashboards → ⋮ → Resources**: add `/local/ha-scheduler-dashboard.js` as a **JavaScript module**.
   You may need *Advanced mode* in your user profile to see this menu.
3. Reload the browser page.

## Usage

### As a dedicated dashboard

Open your dashboards to add an empty one:

[![Open your dashboards](https://my.home-assistant.io/badges/lovelace_dashboards.svg)](https://my.home-assistant.io/redirect/lovelace_dashboards/)

Create an empty dashboard, open the raw configuration editor and replace its content with:

```yaml
strategy:
  type: custom:scheduler-planner
```

An optional `title:` can be set next to `type:`.

### As a card

Best in a view of type *Panel*:

```yaml
type: custom:scheduler-planner
view: week # optional: today (default), week or all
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
- Actions the editor cannot represent are kept as they are and shown as *custom*.

## Roadmap

- Compact card
- Detection of conflicting schedules

## Development

Requires Node.js 22.12 or later.

```sh
npm ci
npm run dev     # demo with mock data; add ?dark, ?lang=en or ?view=week to the address
npm test
npm run build   # writes dist/ha-scheduler-dashboard.js
```

See [CONTRIBUTING.md](CONTRIBUTING.md), including how to add a language.

## Credits

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), which does the actual scheduling.
- Design ideas from [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) and
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Icons from [Material Design Icons](https://pictogrammers.com/library/mdi/).

This project is not affiliated with those projects.

## License

[MIT](LICENSE)
