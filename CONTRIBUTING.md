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

## Adding or fixing a language

French (`src/i18n/fr.ts`) is the reference.

1. Copy `src/i18n/en.ts` to `src/i18n/<code>.ts` (two-letter code) and translate the values.
2. Register it in `LANGUAGES` in `src/i18n/index.ts`.
3. `npm run build` fails if a key is missing; `npm test` also checks for empty values.

Fixes from native speakers are especially appreciated.
