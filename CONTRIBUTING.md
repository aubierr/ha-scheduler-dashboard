# Contributing

Thanks for helping! Bug reports, ideas, translations and pull requests are welcome, in English or French.

## Reporting a bug

Use the bug report template. Include your Home Assistant version, the Scheduler component version,
a screenshot and the browser console errors. Remove personal data from logs and screenshots.

## Development

Requires Node.js 22.12 or later.

```sh
npm ci
npm run dev    # demo with mock data
npm test
npm run build
npm run build:demo   # static demo published on GitHub Pages
```

| Folder | Content |
|---|---|
| `src/model/` | Pure logic (times, slots, actions), covered by tests |
| `src/components/` | Lit components |
| `src/i18n/` | One file per language |
| `demo/` | Mock `hass` object used by the demo |
| `custom_components/` | The integration (panel, card registration, setup) |
| `tests_ha/` | Integration tests, run by CI with a real Home Assistant core |

### Pull requests

- Keep each pull request focused on one change and add tests for logic in `src/model/`.
- Run `npm test` and `npm run build`, and commit the updated file in
  `custom_components/scheduler_dashboard/frontend/` with source changes.
- When calling `scheduler.edit`, always send `start_date` and `end_date`: the component clears omitted dates.
  Never send a `null` name.

## Releases

1. Bump the version in `package.json`, `package-lock.json` and `custom_components/scheduler_dashboard/manifest.json`,
   and add a section to `CHANGELOG.md`.
2. Push to `main` and wait for **CI** and **Validate** (HACS and hassfest) to pass.
3. Push a `vX.Y.Z` tag: the **Release** workflow runs every check again and publishes the release with
   `scheduler_dashboard.zip` and the notes of that version in `CHANGELOG.md`. A tag with a suffix (`v1.0.0-beta.1`) becomes a pre-release.

The live demo is redeployed from `main` by the **Demo** workflow. Inclusion in the default Marketplace
repositories is described in [docs/marketplace.md](docs/marketplace.md).

## Adding or fixing a language

French (`src/i18n/fr.ts`) is the reference.

1. Copy `src/i18n/en.ts` to `src/i18n/<code>.ts` and translate the values. Use the language code of Home Assistant
   (`de`, `pt-BR`, `zh-Hans`).
2. Register it in `LANGUAGES` in `src/i18n/index.ts`.
3. Add `custom_components/scheduler_dashboard/translations/<code>.json`, the panel title in `PANEL_TITLES`
   (`const.py`) and a `README.<code>.md`, then add the language to the bar at the top of every README.
4. `npm run build` fails if a key is missing; `npm test` also checks for empty values.

Fixes from native speakers are especially appreciated.
