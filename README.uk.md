# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.nb.md) · [Čeština](README.cs.md) · [Русский](README.ru.md) · **Українська** · [简体中文](README.zh-Hans.md)

[![CI](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/ci.yml)
[![Validate](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml/badge.svg)](https://github.com/aubierr/ha-scheduler-dashboard/actions/workflows/validate.yml)
[![Demo](https://img.shields.io/badge/demo-live-41BDF5.svg)](https://aubierr.github.io/ha-scheduler-dashboard/?lang=uk)
[![Marketplace Custom](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Повноцінна панель Home Assistant для керування розкладами
[компонента Scheduler](https://github.com/nielsfaber/scheduler-component).

[![Відкрити в Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Додати інтеграцію](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[Спробувати онлайн-демо](https://aubierr.github.io/ha-scheduler-dashboard/?lang=uk)**: панель і картки з вигаданими даними, просто
> в браузері ([картки](https://aubierr.github.io/ha-scheduler-dashboard/?card&lang=uk)). Зміни втрачаються після оновлення сторінки.

> [!NOTE]
> **Молодий проєкт.** Перед спробою зробіть резервну копію конфігурації, а про проблеми повідомляйте в [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Вигляд «Тиждень»](docs/screenshots/week.png)

*На знімках екрана — французький інтерфейс із демонстраційними даними.*

## Можливості

- **Сьогодні:** розклади на сьогодні та найближчі запуски.
- **Тиждень:** усі розклади разом, по днях, із переходом між тижнями та фільтрами. Натисніть на інтервал, щоб змінити його.
- **Стан у реальному часі:** кожен розклад показує, чи він **активний**, чи заблокований своїми умовами (і якою), чи має **розбіжність** із пристроєм або **конфлікт** з іншим розкладом, що керує тим самим пристроєм.
- **Усі розклади:** пошук, фільтри за приміщенням, типом і міткою, сортування, увімкнення та вимкнення.
- **Редактор:** 24-годинна шкала з перетягуванням, фіксований час або час за сонцем, дні тижня, умови, діапазон дат,
  мітки, дублювання, запуск зараз і видалення.
- Дотримується світлої або темної теми Home Assistant. Працює на телефонах і комп’ютерах.
- Інтерфейс 16 мовами: українською, англійською, французькою, німецькою, іспанською, італійською, нідерландською, польською, португальською (Португалія та Бразилія), шведською, данською, норвезькою, чеською, російською та спрощеною китайською.

| Сьогодні | Редактор |
|---|---|
| ![Вигляд «Сьогодні»](docs/screenshots/today.png) | ![Редактор](docs/screenshots/editor.png) |

![Усі розклади, темна тема](docs/screenshots/all-dark.png)

## Вимоги

- Home Assistant із встановленим [компонентом Scheduler](https://github.com/nielsfaber/scheduler-component).
  Цей проєкт — лише інтерфейс користувача для нього.

## Встановлення

Спершу встановіть [компонент Scheduler](https://github.com/nielsfaber/scheduler-component) і додайте його в розділі
**Налаштування → Пристрої та служби**.

### 1. Завантаження з Marketplace

[![Відкрити в Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Натисніть кнопку, потім **Встановити** і **перезапустіть Home Assistant**.

Вручну: **Налаштування → Marketplace → Додати за посиланням**, введіть `https://github.com/aubierr/ha-scheduler-dashboard`, виберіть тип **Інтеграція**, потім відкрийте
**Scheduler Dashboard** і встановіть його. Для додавання репозиторію за посиланням потрібно
[під’єднати GitHub](https://www.home-assistant.io/integrations/marketplace/#connecting-github). До Home Assistant 2026.11 використовуйте **HACS → ⋮ → Користувацькі репозиторії** з типом
**Інтеграція**.

### 2. Додавання інтеграції

[![Додати інтеграцію](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

Або **Налаштування → Пристрої та служби → Додати інтеграцію → Scheduler Dashboard**, потім підтвердьте.

Готово: пункт **Розклади** з’явиться на бічній панелі, а картка зареєструється автоматично. Якщо сторінка не
з’являється, оновіть браузер (або перезапустіть мобільний застосунок).

> **Переходите з 0.1.0?** Це був репозиторій типу dashboard (JavaScript). У Marketplace видаліть його та приберіть
> посилання на репозиторій, видаліть ресурси, додані вручну, і виконайте кроки вище.

### Без Marketplace

Завантажте `scheduler_dashboard.zip` з [останнього випуску](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest), розпакуйте в
`config/custom_components/scheduler_dashboard/`, перезапустіть Home Assistant і виконайте крок 2.

## Використання

Відкрийте **Розклади** на бічній панелі, щоб керувати всім.

Додайте на свої панелі **компактну картку** (*Scheduler Dashboard – compact*, із візуальним редактором). Вона показує
розклади приміщення, мітки або типу пристрою, з поточним режимом, оглядом дня та перемикачами. Натисніть на
розклад, щоб змінити його; стрілка відкриває повну панель. Усі параметри необов’язкові:

```yaml
type: custom:scheduler-planner-card
area: living_room # id зони
tag: heating      # мітка розкладу
domain: climate   # тип пристрою
hide_disabled: true
```

Увесь інтерфейс доступний і як картка (*Scheduler Dashboard – full*). Вона займає всю ширину вигляду з
розділами; щоб заповнити сторінку, використовуйте вигляд типу *Панель*:

```yaml
type: custom:scheduler-planner
view: week # необов’язково: today (типово), week або all
```

Або як окрема панель, у редакторі вихідної конфігурації порожньої панелі:

```yaml
strategy:
  type: custom:scheduler-planner
```

## Корисно знати

- Дія виконується на **початку** свого інтервалу. Кінець інтервалу нічого не скасовує: щоб знову змінити стан,
  додайте інтервал, що починається в цей час.
- Дні тижня застосовуються до всіх інтервалів розкладу (модель даних компонента).
- «Робочі дні» відображаються як понеділок–п’ятниця: свята на екрані не враховуються.
- У вигляді «Тиждень» час за сонцем однаковий щодня (наближення), а одноразовий розклад
  показується в кожен запланований день.
- Перейменування розкладу створює його об’єкт заново. Пов’язану проблему описано в
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- Панель і картки доступні всім користувачам, а не лише адміністраторам: як будь-який користувач Home Assistant,
  вони й так можуть викликати дії Scheduler. Інтервал може переходити через північ (22:00 → 02:00).
- Заголовок на бічній панелі відповідає мові сервера. Щоб змінити його: **Налаштування → Пристрої та служби →
  Scheduler Dashboard → Налаштувати**.
- Дії, які редактор не може відобразити, зберігаються без змін і показуються як *користувацькі*.

## Плани

Ідеї та побажання вітаються в [issues](https://github.com/aubierr/ha-scheduler-dashboard/issues).

## Розробка

Потрібен Node.js 22.12 або новіший.

```sh
npm ci
npm run dev     # демо з вигаданими даними; додайте до адреси ?dark, ?lang=uk або ?view=week
npm test
npm run build   # створює custom_components/scheduler_dashboard/frontend/
```

Див. [CONTRIBUTING.md](CONTRIBUTING.md) (англійською), зокрема про додавання мови.

## Подяки

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), який і виконує планування.
- Ідеї дизайну з [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) та
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Значки з [Material Design Icons](https://pictogrammers.com/library/mdi/).

Цей проєкт не пов’язаний із зазначеними проєктами.

## Ліцензія

[MIT](LICENSE)
