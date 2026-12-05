# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.nb.md) · [Čeština](README.cs.md) · **Русский** · [Українська](README.uk.md) · [简体中文](README.zh-Hans.md)

[![CI](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml)
[![Validate](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml)
[![Demo](https://img.shields.io/badge/demo-live-41BDF5.svg)](https://aubierr.github.io/ha-scheduler-dashboard/?lang=ru)
[![Marketplace Custom](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Полноценная панель Home Assistant для управления расписаниями
[компонента Scheduler](https://github.com/nielsfaber/scheduler-component).

[![Открыть в Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Добавить интеграцию](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[Попробовать онлайн-демо](https://aubierr.github.io/ha-scheduler-dashboard/?lang=ru)**: панель и карточки с вымышленными данными, прямо
> в браузере ([карточки](https://aubierr.github.io/ha-scheduler-dashboard/?card&lang=ru)). Изменения теряются при обновлении страницы.

> [!NOTE]
> **Молодой проект.** Перед пробой сделайте резервную копию конфигурации, а о проблемах сообщайте в [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Вид «Неделя»](docs/screenshots/week.png)

*На снимках экрана — французский интерфейс с демонстрационными данными.*

## Возможности

- **Сегодня:** расписания на сегодня и ближайшие запуски.
- **Неделя:** все расписания вместе, по дням, с переходом между неделями и фильтрами. Нажмите на интервал, чтобы изменить его.
- **Состояние в реальном времени:** каждое расписание показывает, **активно** ли оно, заблокировано ли своими условиями (и каким), есть ли **расхождение** с устройством или **конфликт** с другим расписанием, управляющим тем же устройством.
- **Все расписания:** поиск, фильтры по помещению, типу и метке, сортировка, включение и отключение.
- **Редактор:** перетаскиваемая 24-часовая шкала, фиксированное время или время по солнцу, дни недели, условия, диапазон дат,
  метки, дублирование, запуск сейчас и удаление.
- Следует светлой или тёмной теме Home Assistant. Работает на телефонах и компьютерах.
- Интерфейс на 16 языках: русском, английском, французском, немецком, испанском, итальянском, нидерландском, польском, португальском (Португалия и Бразилия), шведском, датском, норвежском, чешском, украинском и упрощённом китайском.

| Сегодня | Редактор |
|---|---|
| ![Вид «Сегодня»](docs/screenshots/today.png) | ![Редактор](docs/screenshots/editor.png) |

![Все расписания, тёмная тема](docs/screenshots/all-dark.png)

## Требования

- Home Assistant с установленным [компонентом Scheduler](https://github.com/nielsfaber/scheduler-component).
  Этот проект — только пользовательский интерфейс для него.

## Установка

Сначала установите [компонент Scheduler](https://github.com/nielsfaber/scheduler-component) и добавьте его в разделе
**Настройки → Устройства и службы**.

### 1. Загрузка из Marketplace

[![Открыть в Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Нажмите кнопку, затем **Установить** и **перезапустите Home Assistant**.

Вручную: **Настройки → Marketplace → Добавить по ссылке**, введите `https://github.com/aubierr/ha-scheduler-dashboard`, выберите тип **Интеграция**, затем откройте
**Scheduler Dashboard** и установите его. Для добавления репозитория по ссылке нужно
[подключить GitHub](https://www.home-assistant.io/integrations/marketplace/#connecting-github). До Home Assistant 2026.11 используйте **HACS → ⋮ → Пользовательские репозитории** с типом
**Интеграция**.

### 2. Добавление интеграции

[![Добавить интеграцию](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

Или **Настройки → Устройства и службы → Добавить интеграцию → Scheduler Dashboard**, затем подтвердите.

Готово: пункт **Расписания** появится на боковой панели, а карточка зарегистрируется автоматически. Если страница не
появляется, обновите браузер (или перезапустите мобильное приложение).

> **Переходите с 0.1.0?** Это был репозиторий типа dashboard (JavaScript). В Marketplace удалите его и уберите
> ссылку на репозиторий, удалите ресурсы, добавленные вручную, и выполните шаги выше.

### Без Marketplace

Скачайте `scheduler_dashboard.zip` из [последнего выпуска](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest), распакуйте в
`config/custom_components/scheduler_dashboard/`, перезапустите Home Assistant и выполните шаг 2.

## Использование

Откройте **Расписания** на боковой панели, чтобы управлять всем.

Добавьте на свои панели **компактную карточку** (*Scheduler Dashboard – compact*, с визуальным редактором). Она показывает
расписания помещения, метки или типа устройства, с текущим режимом, обзором дня и переключателями. Нажмите на
расписание, чтобы изменить его; стрелка открывает полную панель. Все параметры необязательны:

```yaml
type: custom:scheduler-planner-card
area: living_room # id зоны
tag: heating      # метка расписания
domain: climate   # тип устройства
hide_disabled: true
```

Весь интерфейс доступен и в виде карточки (*Scheduler Dashboard – full*). Она занимает всю ширину вида с
разделами; чтобы заполнить страницу, используйте вид типа *Панель*:

```yaml
type: custom:scheduler-planner
view: week # необязательно: today (по умолчанию), week или all
```

Или как отдельная панель, в редакторе исходной конфигурации пустой панели:

```yaml
strategy:
  type: custom:scheduler-planner
```

## Полезно знать

- Действие выполняется в **начале** своего интервала. Конец интервала ничего не отменяет: чтобы снова изменить состояние,
  добавьте интервал, начинающийся в это время.
- Дни недели применяются ко всем интервалам расписания (модель данных компонента).
- «Рабочие дни» отображаются как понедельник–пятница: праздники на экране не учитываются.
- В виде «Неделя» время по солнцу одинаково каждый день (приближение), а разовое расписание
  показывается в каждый запланированный день.
- Переименование расписания пересоздаёт его объект. Связанная проблема описана в
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- Панель и карточки доступны всем пользователям, а не только администраторам: как любой пользователь Home Assistant,
  они и так могут вызывать действия Scheduler. Интервал может переходить через полночь (22:00 → 02:00).
- Заголовок на боковой панели следует языку сервера. Чтобы изменить его: **Настройки → Устройства и службы →
  Scheduler Dashboard → Настроить**.
- Действия, которые редактор не может отобразить, сохраняются без изменений и показываются как *пользовательские*.

## Планы

Идеи и пожелания приветствуются в [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

## Разработка

Требуется Node.js 22.12 или новее.

```sh
npm ci
npm run dev     # демо с вымышленными данными; добавьте к адресу ?dark, ?lang=ru или ?view=week
npm test
npm run build   # создаёт custom_components/scheduler_dashboard/frontend/
```

См. [CONTRIBUTING.md](CONTRIBUTING.md) (на английском), в том числе о добавлении языка.

## Благодарности

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), который и выполняет планирование.
- Идеи дизайна из [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) и
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Значки из [Material Design Icons](https://pictogrammers.com/library/mdi/).

Этот проект не связан с указанными проектами.

## Лицензия

[MIT](LICENSE)
