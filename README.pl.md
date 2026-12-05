# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · **Polski** · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.nb.md) · [Čeština](README.cs.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [简体中文](README.zh-Hans.md)

[![CI](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml)
[![Validate](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml)
[![Demo](https://img.shields.io/badge/demo-live-41BDF5.svg)](https://aubierr.github.io/ha-scheduler-dashboard/?lang=pl)
[![Marketplace Custom](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Pełny panel Home Assistant do zarządzania harmonogramami
[komponentu Scheduler](https://github.com/nielsfaber/scheduler-component).

[![Otwórz w Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Dodaj integrację](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[Wypróbuj demo online](https://aubierr.github.io/ha-scheduler-dashboard/?lang=pl)**: panel i karty z fikcyjnymi danymi, bezpośrednio
> w przeglądarce ([karty](https://aubierr.github.io/ha-scheduler-dashboard/?card&lang=pl)). Zmiany znikają po odświeżeniu.

> [!NOTE]
> **Młody projekt.** Przed wypróbowaniem zrób kopię zapasową konfiguracji, a problemy zgłaszaj w [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Widok tygodnia](docs/screenshots/week.png)

*Zrzuty ekranu pokazują francuski interfejs z danymi demonstracyjnymi.*

## Funkcje

- **Dziś:** harmonogramy zaplanowane na dziś i najbliższe uruchomienia.
- **Tydzień:** wszystkie harmonogramy razem, dzień po dniu, z nawigacją między tygodniami i filtrami. Kliknij przedział, aby go edytować.
- **Stan na żywo:** każdy harmonogram pokazuje, czy jest **aktywny**, zablokowany przez swoje warunki (i który), w **rozbieżności** z urządzeniem lub w **konflikcie** z innym harmonogramem sterującym tym samym urządzeniem.
- **Wszystkie harmonogramy:** wyszukiwanie, filtrowanie według pomieszczenia, typu i tagu, sortowanie, włączanie i wyłączanie.
- **Edytor:** przeciągana 24-godzinna oś czasu, godziny stałe lub zależne od słońca, dni tygodnia, warunki, zakres dat,
  tagi, duplikowanie, uruchomienie od razu i usuwanie.
- Dopasowuje się do jasnego lub ciemnego motywu Home Assistant. Działa na telefonach i komputerach.
- Interfejs w 16 językach: polskim, angielskim, francuskim, niemieckim, hiszpańskim, włoskim, niderlandzkim, portugalskim (Portugalia i Brazylia), szwedzkim, duńskim, norweskim, czeskim, rosyjskim, ukraińskim i chińskim uproszczonym.

| Dziś | Edytor |
|---|---|
| ![Widok Dziś](docs/screenshots/today.png) | ![Edytor](docs/screenshots/editor.png) |

![Wszystkie harmonogramy, ciemny motyw](docs/screenshots/all-dark.png)

## Wymagania

- Home Assistant z zainstalowanym [komponentem Scheduler](https://github.com/nielsfaber/scheduler-component).
  Ten projekt to tylko interfejs użytkownika dla niego.

## Instalacja

Najpierw zainstaluj [komponent Scheduler](https://github.com/nielsfaber/scheduler-component) i dodaj go w
**Ustawienia → Urządzenia i usługi**.

### 1. Pobierz z Marketplace

[![Otwórz w Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Kliknij przycisk, potem **Zainstaluj** i **uruchom ponownie Home Assistant**.

Ręcznie: **Ustawienia → Marketplace → Dodaj z linku**, wpisz `https://github.com/aubierr/ha-scheduler-dashboard`, wybierz typ **Integracja**, a następnie otwórz
**Scheduler Dashboard** i zainstaluj. Dodanie repozytorium z linku wymaga
[połączenia z GitHubem](https://www.home-assistant.io/integrations/marketplace/#connecting-github). Przed Home Assistant 2026.11 użyj **HACS → ⋮ → Niestandardowe repozytoria** z typem
**Integracja**.

### 2. Dodaj integrację

[![Dodaj integrację](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

Albo **Ustawienia → Urządzenia i usługi → Dodaj integrację → Scheduler Dashboard**, a następnie potwierdź.

Gotowe: **Harmonogramy** pojawiają się na pasku bocznym, a karta jest rejestrowana automatycznie. Jeśli strona się nie
pojawia, odśwież przeglądarkę (lub uruchom ponownie aplikację mobilną).

> **Przechodzisz z 0.1.0?** To było repozytorium typu dashboard (JavaScript). W Marketplace odinstaluj je i usuń
> link do repozytorium, usuń zasoby dodane ręcznie, a następnie wykonaj powyższe kroki.

### Bez Marketplace

Pobierz `scheduler_dashboard.zip` z [najnowszego wydania](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest), rozpakuj do
`config/custom_components/scheduler_dashboard/`, uruchom ponownie Home Assistant i wykonaj krok 2.

## Użycie

Otwórz **Harmonogramy** na pasku bocznym, aby zarządzać wszystkim.

Na swoich dashboardach dodaj **kartę kompaktową** (*Scheduler Dashboard – compact*, z edytorem wizualnym). Pokazuje
harmonogramy pomieszczenia, tagu lub typu urządzenia, z bieżącym trybem, podglądem dnia i przełącznikami. Dotknij
harmonogramu, aby go edytować; strzałka otwiera pełny panel. Wszystkie ustawienia są opcjonalne:

```yaml
type: custom:scheduler-planner-card
area: living_room # identyfikator obszaru
tag: heating      # tag harmonogramu
domain: climate   # typ urządzenia
hide_disabled: true
```

Cały interfejs jest też dostępny jako karta (*Scheduler Dashboard – full*). Zajmuje pełną szerokość widoku
sekcji; aby wypełnić stronę, użyj widoku typu *Panel*:

```yaml
type: custom:scheduler-planner
view: week # opcjonalnie: today (domyślnie), week lub all
```

Albo jako osobny dashboard, w edytorze surowej konfiguracji pustego dashboardu:

```yaml
strategy:
  type: custom:scheduler-planner
```

## Dobrze wiedzieć

- Akcja jest wykonywana na **początku** przedziału. Koniec przedziału niczego nie cofa: aby ponownie zmienić stan,
  dodaj przedział zaczynający się o tej godzinie.
- Dni tygodnia dotyczą wszystkich przedziałów harmonogramu (model danych komponentu).
- „Dni robocze” są wyświetlane jako poniedziałek–piątek: święta nie są uwzględniane na ekranie.
- W widoku tygodnia godziny zależne od słońca są takie same każdego dnia (przybliżenie), a harmonogram jednorazowy
  pojawia się w każdym zaplanowanym dniu.
- Zmiana nazwy harmonogramu tworzy jego encję od nowa. Powiązany problem zgłoszono w
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- Panel i karty są dostępne dla wszystkich użytkowników, nie tylko administratorów: jak każdy użytkownik Home Assistant
  mogą oni już wywoływać akcje Scheduler. Przedział może przechodzić przez północ (22:00 → 02:00).
- Tytuł na pasku bocznym jest w języku serwera. Aby go zmienić: **Ustawienia → Urządzenia i usługi →
  Scheduler Dashboard → Konfiguruj**.
- Akcje, których edytor nie potrafi przedstawić, są zachowywane bez zmian i oznaczane jako *niestandardowe*.

## Plany

Pomysły i prośby są mile widziane w [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

## Rozwój

Wymaga Node.js 22.12 lub nowszego.

```sh
npm ci
npm run dev     # demo z fikcyjnymi danymi; dodaj ?dark, ?lang=pl lub ?view=week do adresu
npm test
npm run build   # tworzy custom_components/scheduler_dashboard/frontend/
```

Zobacz [CONTRIBUTING.md](CONTRIBUTING.md) (po angielsku), także w sprawie dodania języka.

## Podziękowania

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), który wykonuje właściwe planowanie.
- Pomysły na wygląd z [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) i
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Ikony z [Material Design Icons](https://pictogrammers.com/library/mdi/).

Ten projekt nie jest powiązany z tymi projektami.

## Licencja

[MIT](LICENSE)
