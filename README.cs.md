# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.nb.md) · **Čeština** · [Русский](README.ru.md) · [Українська](README.uk.md) · [简体中文](README.zh-Hans.md)

[![CI](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml)
[![Validate](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml)
[![Demo](https://img.shields.io/badge/demo-live-41BDF5.svg)](https://aubierr.github.io/ha-scheduler-dashboard/?lang=cs)
[![Marketplace Custom](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Kompletní ovládací panel Home Assistant pro správu plánů
[komponenty Scheduler](https://github.com/nielsfaber/scheduler-component).

[![Otevřít v Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Přidat integraci](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[Vyzkoušet online ukázku](https://aubierr.github.io/ha-scheduler-dashboard/?lang=cs)**: ovládací panel a karty s vymyšlenými daty, přímo
> v prohlížeči ([karty](https://aubierr.github.io/ha-scheduler-dashboard/?card&lang=cs)). Změny se po obnovení stránky ztratí.

> [!NOTE]
> **Mladý projekt.** Před vyzkoušením si zálohujte konfiguraci a problémy hlaste v [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Týdenní zobrazení](docs/screenshots/week.png)

*Snímky obrazovky ukazují francouzské rozhraní s ukázkovými daty.*

## Funkce

- **Dnes:** plány naplánované na dnešek a nejbližší spuštění.
- **Týden:** všechny plány pohromadě, den po dni, s přepínáním týdnů a filtry. Kliknutím na úsek jej upravíte.
- **Živý stav:** každý plán ukazuje, zda je **aktivní**, blokovaný svými podmínkami (a kterou), v **odchylce** od zařízení, nebo v **konfliktu** s jiným plánem, který ovládá stejné zařízení.
- **Všechny plány:** hledání, filtry podle místnosti, typu a štítku, řazení, zapnutí a vypnutí.
- **Editor:** přetahovatelná 24hodinová časová osa, pevné časy nebo časy podle slunce, dny v týdnu, podmínky, rozsah dat,
  štítky, duplikování, okamžité spuštění a mazání.
- Řídí se světlým nebo tmavým motivem Home Assistant. Funguje na telefonech i počítačích.
- Rozhraní v 16 jazycích: čeština, angličtina, francouzština, němčina, španělština, italština, nizozemština, polština, portugalština (Portugalsko a Brazílie), švédština, dánština, norština, ruština, ukrajinština a zjednodušená čínština.

| Dnes | Editor |
|---|---|
| ![Zobrazení Dnes](docs/screenshots/today.png) | ![Editor](docs/screenshots/editor.png) |

![Všechny plány, tmavý motiv](docs/screenshots/all-dark.png)

## Požadavky

- Home Assistant s nainstalovanou [komponentou Scheduler](https://github.com/nielsfaber/scheduler-component).
  Tento projekt je pro ni pouze uživatelským rozhraním.

## Instalace

Nejprve nainstalujte [komponentu Scheduler](https://github.com/nielsfaber/scheduler-component) a přidejte ji v
**Nastavení → Zařízení a služby**.

### 1. Stáhnout z Marketplace

[![Otevřít v Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Klikněte na tlačítko, pak na **Instalovat** a **restartujte Home Assistant**.

Ručně: **Nastavení → Marketplace → Přidat z odkazu**, zadejte `https://github.com/aubierr/ha-scheduler-dashboard`, zvolte typ **Integrace**, potom otevřete
**Scheduler Dashboard** a nainstalujte jej. Přidání repozitáře z odkazu vyžaduje
[propojení s GitHubem](https://www.home-assistant.io/integrations/marketplace/#connecting-github). Před Home Assistant 2026.11 použijte **HACS → ⋮ → Vlastní repozitáře** s typem
**Integrace**.

### 2. Přidat integraci

[![Přidat integraci](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

Nebo **Nastavení → Zařízení a služby → Přidat integraci → Scheduler Dashboard** a potvrďte.

Hotovo: **Plány** se objeví v postranním panelu a karta se zaregistruje automaticky. Pokud se stránka
nezobrazí, obnovte prohlížeč (nebo restartujte mobilní aplikaci).

> **Přecházíte z 0.1.0?** Šlo o repozitář typu dashboard (JavaScript). V Marketplace jej odinstalujte, odstraňte
> odkaz na repozitář, smažte ručně přidané prostředky a pak postupujte podle kroků výše.

### Bez Marketplace

Stáhněte `scheduler_dashboard.zip` z [nejnovějšího vydání](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest), rozbalte jej do
`config/custom_components/scheduler_dashboard/`, restartujte Home Assistant a proveďte krok 2.

## Použití

Otevřete **Plány** v postranním panelu a spravujte vše.

Na své ovládací panely přidejte **kompaktní kartu** (*Scheduler Dashboard – compact*, s vizuálním editorem). Zobrazuje
plány místnosti, štítku nebo typu zařízení, s aktuálním režimem, přehledem dne a přepínači. Klepnutím na
plán jej upravíte; šipka otevře celý panel. Všechna nastavení jsou volitelná:

```yaml
type: custom:scheduler-planner-card
area: living_room # id oblasti
tag: heating      # štítek plánu
domain: climate   # typ zařízení
hide_disabled: true
```

Celé rozhraní je k dispozici i jako karta (*Scheduler Dashboard – full*). Zabírá celou šířku zobrazení se
sekcemi; pro vyplnění stránky použijte zobrazení typu *Panel*:

```yaml
type: custom:scheduler-planner
view: week # volitelné: today (výchozí), week nebo all
```

Nebo jako samostatný ovládací panel, v editoru konfigurace prázdného panelu:

```yaml
strategy:
  type: custom:scheduler-planner
```

## Dobré vědět

- Akce se provede na **začátku** svého úseku. Konec úseku nic nevrací: chcete-li znovu změnit stav,
  přidejte úsek, který v tu dobu začíná.
- Dny v týdnu platí pro všechny úseky plánu (datový model komponenty).
- „Pracovní dny“ se zobrazují jako pondělí až pátek: svátky se na obrazovce nezohledňují.
- V týdenním zobrazení jsou časy podle slunce každý den stejné (přiblížení) a jednorázový plán
  se zobrazí v každém naplánovaném dni.
- Přejmenování plánu znovu vytvoří jeho entitu. Související problém je nahlášen v
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- Panel a karty jsou přístupné všem uživatelům, nejen správcům: jako každý uživatel Home Assistant
  už mohou volat akce Scheduler. Úsek může přesahovat přes půlnoc (22:00 → 02:00).
- Název v postranním panelu se řídí jazykem serveru. Změna: **Nastavení → Zařízení a služby →
  Scheduler Dashboard → Konfigurovat**.
- Akce, které editor neumí zobrazit, zůstávají beze změny a jsou označeny jako *vlastní*.

## Plány do budoucna

Nápady a požadavky jsou vítány v [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

## Vývoj

Vyžaduje Node.js 22.12 nebo novější.

```sh
npm ci
npm run dev     # ukázka s vymyšlenými daty; přidejte k adrese ?dark, ?lang=cs nebo ?view=week
npm test
npm run build   # vytvoří custom_components/scheduler_dashboard/frontend/
```

Viz [CONTRIBUTING.md](CONTRIBUTING.md) (anglicky), včetně postupu pro přidání jazyka.

## Poděkování

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), která provádí samotné plánování.
- Nápady na vzhled z [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) a
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Ikony z [Material Design Icons](https://pictogrammers.com/library/mdi/).

Tento projekt není s těmito projekty spojen.

## Licence

[MIT](LICENSE)
