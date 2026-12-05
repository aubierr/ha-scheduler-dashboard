# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Español** · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Português](README.pt.md) · [Português (Brasil)](README.pt-BR.md) · [Svenska](README.sv.md) · [Dansk](README.da.md) · [Norsk](README.nb.md) · [Čeština](README.cs.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [简体中文](README.zh-Hans.md)

Un panel completo de Home Assistant para gestionar las programaciones del
[componente Scheduler](https://github.com/nielsfaber/scheduler-component).

[![Abrir en el Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)
[![Añadir la integración](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

> [!TIP]
> **[Probar la demo en línea](https://aubierr.github.io/ha-scheduler-dashboard/?lang=es)**: el panel y las tarjetas con datos ficticios, directamente en tu
> navegador ([tarjetas](https://aubierr.github.io/ha-scheduler-dashboard/?card&lang=es)). Los cambios se pierden al recargar.

> [!NOTE]
> **Proyecto joven.** Haz una copia de seguridad antes de probarlo y comunica los problemas en las [incidencias](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Vista semanal](docs/screenshots/week.png)

*Las capturas muestran la interfaz en francés con datos de demostración.*

## Funciones

- **Hoy:** programaciones previstas hoy y próximas ejecuciones.
- **Semana:** todas las programaciones juntas, día a día, con navegación y filtros. Un clic en una franja abre el editor.
- **Estado en directo:** cada programación indica si está **Activa**, bloqueada por sus condiciones (y cuál), en **Desajuste** con el dispositivo o en **Conflicto** con otra programación que controla el mismo dispositivo.
- **Todas las programaciones:** búsqueda, filtros por estancia, tipo y etiqueta, orden, activación.
- **Editor:** línea de 24 h arrastrable, horas fijas o según el sol, días, condiciones, periodo,
  etiquetas, duplicar, ejecutar ahora y eliminar.
- Sigue el tema claro u oscuro de Home Assistant. Para móvil y ordenador.
- Interfaz en 16 idiomas: español, inglés, francés, alemán, italiano, neerlandés, polaco, portugués (Portugal y Brasil), sueco, danés, noruego, checo, ruso, ucraniano y chino simplificado.

## Requisitos

- Home Assistant con el [componente Scheduler](https://github.com/nielsfaber/scheduler-component).
  Este proyecto es solo su interfaz.

## Instalación

Instala primero el [componente Scheduler](https://github.com/nielsfaber/scheduler-component) y añádelo en
**Ajustes → Dispositivos y servicios**.

### 1. Descargar desde el Marketplace

[![Abrir en el Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=integration)

Pulsa el botón, luego **Instalar**, y **reinicia Home Assistant**.

A mano: **Ajustes → Marketplace → Añadir desde un enlace** (*Add from link*), introduce `https://github.com/aubierr/ha-scheduler-dashboard`, elige el tipo
**Integración** e instala **Scheduler Dashboard**. Para ello hay que [conectar GitHub](https://www.home-assistant.io/integrations/marketplace/#connecting-github).
Antes de Home Assistant 2026.11: **HACS → ⋮ → Repositorios personalizados**, tipo **Integración**.

### 2. Añadir la integración

[![Añadir la integración](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=scheduler_dashboard)

O bien **Ajustes → Dispositivos y servicios → Añadir integración → Scheduler Dashboard**.

Listo: **Programaciones** aparece en la barra lateral y la tarjeta se registra automáticamente.

> **¿Vienes de la 0.1.0?** Era un repositorio de tipo panel. Desinstálalo en el Marketplace, quita el enlace del
> repositorio y los recursos añadidos a mano, y sigue los pasos anteriores.

### Sin el Marketplace

Descarga `scheduler_dashboard.zip` desde la [última versión](https://github.com/aubierr/ha-scheduler-dashboard/releases/latest), descomprímelo en
`config/custom_components/scheduler_dashboard/`, reinicia Home Assistant y sigue el paso 2.

## Uso

Abre **Programaciones** en la barra lateral para gestionarlo todo.

En los paneles, añade la **tarjeta compacta** (*Scheduler Dashboard – compact*, con editor visual): programaciones de una
habitación, etiqueta o tipo de dispositivo, con el modo actual, el día de un vistazo e interruptores. Todos los ajustes
son opcionales:

```yaml
type: custom:scheduler-planner-card
area: living_room # id de la habitación
tag: heating      # etiqueta
domain: climate   # tipo de dispositivo
hide_disabled: true
```

La interfaz completa también puede usarse como tarjeta:

```yaml
type: custom:scheduler-planner
view: week # opcional: today (por defecto), week o all
```

## Conviene saber

- La acción se ejecuta al **inicio** de la franja. El final no deshace nada: para volver a cambiar de
  estado, añade una franja que empiece a esa hora.
- Los días se aplican a todas las franjas de una programación.
- «Días laborables» se muestra de lunes a viernes; los festivos no se tienen en cuenta en pantalla.
- En la vista semanal, las horas según el sol son iguales cada día (aproximación) y una programación
  de una sola vez aparece cada día previsto.
- Al cambiar el nombre se vuelve a crear la entidad. Véase
  [scheduler-card#1202](https://github.com/nielsfaber/scheduler-card/issues/1202).
- El panel y las tarjetas están abiertos a todos los usuarios, no solo a los administradores: como cualquier usuario
  de Home Assistant, ya pueden llamar a las acciones de Scheduler. Una franja puede pasar la medianoche (22:00 → 02:00).
- El título en la barra lateral sigue el idioma del servidor. Para cambiarlo: **Ajustes → Dispositivos y servicios →
  Scheduler Dashboard → Configurar**.
- Las acciones que el editor no puede representar se conservan sin cambios.

## Próximamente

Las ideas y sugerencias son bienvenidas en las [incidencias](https://github.com/aubierr/ha-scheduler-dashboard/issues).

## Desarrollo

Requiere Node.js 22.12 o posterior.

```sh
npm ci
npm run dev     # demo con datos de prueba; añade ?dark, ?lang=es o ?view=week a la dirección
npm test
npm run build   # genera custom_components/scheduler_dashboard/frontend/
```

Consulta [CONTRIBUTING.md](CONTRIBUTING.md) (en inglés), en particular para añadir un idioma.

## Créditos

- [nielsfaber/scheduler-component](https://github.com/nielsfaber/scheduler-component), que se encarga de la programación en sí.
- Ideas de diseño de [nielsfaber/scheduler-card](https://github.com/nielsfaber/scheduler-card) y
  [juju35/ha-scheduler-card](https://github.com/juju35/ha-scheduler-card).
- Iconos de [Material Design Icons](https://pictogrammers.com/library/mdi/).

Este proyecto no está afiliado a esos proyectos.

## Licencia

[MIT](LICENSE)
