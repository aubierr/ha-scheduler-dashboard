# Changelog

This project follows [Semantic Versioning](https://semver.org/).

## [0.2.0] - 2026-11-28

### Changed

- **Breaking:** the project is now a Home Assistant **integration** instead of a dashboard (JavaScript) repository.
  Uninstall 0.1.0 in the Marketplace before installing this version.

### Added

- **Schedules** panel in the sidebar, with no YAML to write, and a button to open the Home Assistant menu on phones.
- The card is added to the dashboard resources automatically.
- Setup from *Devices & services*, integration icon, and tests against a real Home Assistant core.

[0.2.0]: https://github.com/aubierr/ha-scheduler-dashboard/releases/tag/v0.2.0

## [0.1.0] - 2026-11-28

First public version. Tested with mock data only.

### Added

- Dashboard with **Today**, **Week** and **All schedules** views.
- Schedule editor with a draggable 24-hour timeline, sun-relative times, conditions, date range and tags.
- Dashboard strategy (`custom:scheduler-planner`) and card of the same name.
- Interface in English, French, German, Spanish, Italian and Dutch.

[0.1.0]: https://github.com/aubierr/ha-scheduler-dashboard/releases/tag/v0.1.0
