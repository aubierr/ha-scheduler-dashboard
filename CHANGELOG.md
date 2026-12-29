# Changelog

This project follows [Semantic Versioning](https://semver.org/).

## [0.9.3] - 2026-12-29

### Added

- The integration declares its category (*Helpers*), so it can be found by category in the Marketplace.

### Changed

- The Marketplace page (Home Assistant 2026.12 and later) no longer shows the parts of the README meant for GitHub:
  badges, installation and development.
- The script is built with TypeScript 7.1.2 and Vite 8.4.6.

## [0.9.2] - 2026-12-09

### Changed

- Performance: the dashboard and the card no longer redraw when an entity unrelated to the schedules changes (Home
  Assistant sends every state change to the page), and no longer redraw every 30 seconds in a hidden tab. The current
  time in the Home Assistant time zone is computed once per second instead of dozens of times per redraw. The script
  is also fully minified (238 kB instead of 267 kB).

## [0.9.1] - 2026-12-09

### Fixed

- Schedule list and card: a switch could show another schedule's state after a schedule was enabled, disabled or
  moved by the sort order. Rows are now keyed by schedule and the switch always follows the real state.

## [0.9.0] - 2026-12-05

### Added

- Interface, integration settings and README in Polish, Portuguese (Portugal and Brazil), Swedish, Danish, Norwegian,
  Czech, Russian, Ukrainian and Simplified Chinese: 16 languages in all. Other regional variants follow the closest
  language (de-CH → German, no and nn → Norwegian Bokmål, zh-Hant → Simplified Chinese).

## [0.8.9] - 2026-12-05

### Changed

- Build tools and workflow actions updated (Vite 8.4.1, setup-node 7.2.0, setup-python 7.1.0, upload-pages-artifact 5.0.0,
  deploy-pages 5.0.1). No change to the integration or the dashboard.

## [0.8.8] - 2026-11-29

### Fixed

- Editor: the end of a slot that touches a slot crossing midnight (08:00 → 22:00, then 22:00 → 06:00) can be dragged again.
- Editor: the warning about schedules driving the same device at the same time puts the morning part of a slot
  that crosses midnight on the next day (no false warning on the same day, no missed one on the next).
- A room, type or tag filter whose value no longer exists (its last schedule was deleted) no longer empties the list.
- The header of the panel shows the title chosen in the options of the integration.
- Confirming the options without changing the suggested title keeps the title in the language of the server.
- The "now" line is drawn on the 24-hour bar while a slot started the day before is running.
- When following the changes of the schedules fails, the error and the Retry button stay visible.

### Changed

- Every workflow action is pinned to a commit.

## [0.8.7] - 2026-11-29

### Added

- The title of the panel in the sidebar can be changed: **Settings → Devices & services → Scheduler Dashboard →
  Configure**. Left empty, it stays in the language of the server.

### Changed

- The demo workflow gives write access to GitHub Pages only to its deployment job.

## [0.8.6] - 2026-11-29

### Fixed

- Week view: the morning part of a slot that crosses midnight (00:00 → 02:00 for 22:00 → 02:00) is drawn on the
  next day, where it happens, and only when the schedule was planned the day before.

### Added

- Tests of the editor, the compact card and the full card in a simulated browser (happy-dom).

## [0.8.5] - 2026-11-29

### Added

- Slots that cross midnight (22:00 → 02:00), which the Scheduler component accepts, are drawn as two pieces, count
  as running after midnight when the schedule was planned the day before, and can be saved. A slot that ends at the
  time it starts is still refused.
- The editor warns when the schedule was changed or deleted elsewhere since it was opened; saving over the other
  changes needs a second click.
- Clearing the name of a schedule removes it (the component gives back its default name).

### Fixed

- The time of Home Assistant is read field by field in its time zone, instead of parsing a localized text, which
  depends on the browser.
- Two identical actions written with their settings in another order are no longer reported as a conflict.
- **Fill gaps** no longer covers a one-time trigger, which made the schedule impossible to save.
- An end tied to the sun that falls at midnight is no longer read as the end of the day.
- **Add time** no longer freezes the page when every whole hour is taken.
- The side editor reopens if the browser closes it with unsaved changes (repeated Escape), and no longer leaves the
  card stuck otherwise. It also keeps clear of the notch on the left in landscape.
- **Retry** subscribes to schedule changes again if that failed; the compact card has a **Retry** button too; the
  card editor tries again to read the schedules after a failure.
- The Week view follows the width of the window when it is resized; an unknown `view` in the card configuration
  is ignored.
- Removing the integration no longer fails because of the dashboard resources, also stops loading the script on
  every page when resources are managed in YAML, and disabling the integration removes the card.
- Options given by a device as something other than a list no longer break the editor.

## [0.8.4] - 2026-11-29

### Fixed

- Mobile app: no more empty space at the top of the dashboard. Recent Home Assistant versions add the phone's
  safe-area margin around custom panels, on top of the one the panel already applies; the panel now tells Home
  Assistant it handles it, including the side margins (notch in landscape).
- Mobile app: when scrolling, the sticky headers (table, full-page editor) stop below the status bar instead of
  sliding under it.
- Mobile app: the side editor opened from the compact card no longer goes under the status bar or the bottom bar.
- Opening a schedule scrolls only the dashboard to the editor, no longer the whole Home Assistant page, which could
  push the top margin out of view.

## [0.8.3] - 2026-11-28

### Changed

- A slot held back only because condition sensors have no value yet ("unknown" or "unavailable", typically right
  after a Home Assistant restart) shows a grey **Waiting for sensors** badge instead of the orange "Conditions not
  met", and is not counted in **to check**. A missing entity, or a known condition that fails, still shows as blocked.

## [0.8.2] - 2026-11-28

### Changed

- Editor: "Also driven by" is now a discreet grey note, since sharing a device is normal (weekday and weekend
  schedules, override with conditions). An orange warning is added only for schedules that drive the device on the
  same days and at the same times with no condition, where the last one triggered wins.
- A slot blocked by its conditions reads "Off (not applied)" instead of looking like it is applied.
- Counters at the top: **to check** (blocked, mismatched, in conflict) next to **active**; click one to show only
  those schedules in the Today view.
- Editor: condition values offer the possible states of the entity (on / off, list options, thermostat modes,
  preset modes…); free typing still works.
- Editor: the list of entities is kept between updates instead of being rebuilt several times per second, which
  makes the editor lighter on installations with thousands of entities.

### Repository

- README in Italian and Dutch.
- Demo footer in the chosen language, with links to switch languages.
- GitHub Actions: `actions/checkout` and `actions/setup-node` 7.

## [0.8.1] - 2026-11-28

### Changed

- Editor: condition fields show the entity name instead of its ID (the ID moves to the line below). The name can be
  typed or picked from the list, which shows names in bold with the ID below, sorted by name; entities sharing a
  name are told apart by their ID.

## [0.8.0] - 2026-11-28

### Added

- Blocked schedules say which condition stops them, with its current and expected value
  (e.g. "Ventilation: on (expected: is off)").
- **Mismatch** badge (blue edge) when the device is not in the state the current slot asks for: manual change,
  unreachable device or another automation. Checked two minutes after the start of the slot.
- **Conflict** badge (red edge) when two active schedules ask different things of the same device, with the name of
  the other schedule. Also in the compact card, even if the other schedule is filtered out.
- The Week view marks today's schedules the same way, with the details in the tooltip.
- The editor warns when a device is already driven by other schedules, and the device search shows how many.
- When several conditions block a slot, "+N" opens the full list on click or with the keyboard.

### Changed

- "Running" becomes **Active**: an active schedule can be applying "Off".
- "Eco (now) · then Eco · Sun 00:00" becomes "Eco until Sun 00:00".
- Larger, more readable labels under the counters at the top of the dashboard; badges readable in the dark theme.
- Demo: devices follow the running slots, and the screenshots show the new badges.

### Repository

- Live demo on GitHub Pages (dashboard and cards with fake data), linked from the README.
- HACS and hassfest validation in a single **Validate** workflow, also run every night, with a badge.
- Guide for the submission to the default Marketplace repositories (`docs/marketplace.md`).

## [0.7.1] - 2026-11-28

### Fixed

- Conditions saved by the Scheduler card with `attribute: state` were read as a missing attribute, so most schedules
  showed "Conditions not met".

## [0.7.0] - 2026-11-28

### Added

- **Running** badge and green edge on schedules whose current slot is active with its conditions met; an orange
  "Conditions not met" badge when a slot is in progress but its conditions block it.
- The editor shows the current value of each condition entity and whether the condition is met.
- Mode names inside the timelines of the table.

### Changed

- Schedules without a room are grouped by their first tag (a "Salon" tag joins the Salon room).
- The Week view is grouped by room, with wider names and larger text.
- The dashboard uses the whole width of the screen.
- Editor: conditions moved to the middle column with the entity on its own line, explanation when the day is full,
  hour marks every 3 hours, "click" instead of "tap".

## [0.6.0] - 2026-11-28

### Changed

- Designed for a computer screen: schedules are shown as a table grouped by room, with a large timeline of the day.
- The schedule editor opens as a full page, with a large timeline, the list of slots and three columns.

### Removed

- The full-screen button added in 0.5.0.

## [0.5.0] - 2026-11-28

### Added

- The full card takes the whole width of a sections view, has a visual editor (view when opened) and a
  **full-screen** button.
- The panel asks to reload when the page still runs an older version than the installed one (for example the mobile
  app after an update).

## [0.4.0] - 2026-11-28

### Added

- **Compact card** `custom:scheduler-planner-card` with a visual editor: the schedules of a room, tag or device type,
  with the current mode, the day at a glance, on/off switches, editing, and a link to the full panel.

## [0.3.0] - 2026-11-28

### Added

- `select` entities (for example pilot-wire radiators) can be scheduled.
- Temperature and HVAC mode can be set together on a thermostat or heat pump.
- Slots are coloured by mode (off, eco, comfort, heating, cooling, fan), and standard modes are translated.

### Fixed

- "Fill gaps" now uses a real resting action: it could send an empty preset, or turn a water heater on.
- An unsupported device no longer shows "Pick a device first".

## [0.2.0] - 2026-11-28

### Changed

- **Breaking:** the project is now a Home Assistant **integration** instead of a dashboard (JavaScript) repository.
  Uninstall 0.1.0 in the Marketplace before installing this version.

### Added

- **Schedules** panel in the sidebar, with no YAML to write, and a button to open the Home Assistant menu on phones.
- The card is added to the dashboard resources automatically.
- Setup from *Devices & services*, integration icon, and tests against a real Home Assistant core.

[0.7.1]: https://github.com/aubierr/ha-scheduler-dashboard/releases/tag/v0.7.1
[0.7.0]: https://github.com/aubierr/ha-scheduler-dashboard/releases/tag/v0.7.0
[0.6.0]: https://github.com/aubierr/ha-scheduler-dashboard/releases/tag/v0.6.0
[0.5.0]: https://github.com/aubierr/ha-scheduler-dashboard/releases/tag/v0.5.0
[0.4.0]: https://github.com/aubierr/ha-scheduler-dashboard/releases/tag/v0.4.0
[0.3.0]: https://github.com/aubierr/ha-scheduler-dashboard/releases/tag/v0.3.0
[0.2.0]: https://github.com/aubierr/ha-scheduler-dashboard/releases/tag/v0.2.0

## [0.1.0] - 2026-11-28

First public version. Tested with mock data only.

### Added

- Dashboard with **Today**, **Week** and **All schedules** views.
- Schedule editor with a draggable 24-hour timeline, sun-relative times, conditions, date range and tags.
- Dashboard strategy (`custom:scheduler-planner`) and card of the same name.
- Interface in English, French, German, Spanish, Italian and Dutch.

[0.1.0]: https://github.com/aubierr/ha-scheduler-dashboard/releases/tag/v0.1.0
