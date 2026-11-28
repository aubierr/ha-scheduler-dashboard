# Scheduler Dashboard

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Español**

Un panel completo de Home Assistant para gestionar las programaciones del
[componente Scheduler](https://github.com/nielsfaber/scheduler-component).

[![Abrir en el Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=plugin)

> [!WARNING]
> **Versión inicial.** Solo se ha probado con datos ficticios, todavía no en una instalación real de Home Assistant.
> Haz una copia de seguridad y pruébalo con una programación que puedas perder.
> Los comentarios son bienvenidos en las [incidencias](https://github.com/aubierr/ha-scheduler-dashboard/issues).

![Vista semanal](docs/screenshots/week.png)

*Las capturas muestran la interfaz en francés con datos de demostración.*

## Funciones

- **Hoy:** programaciones previstas hoy y próximas ejecuciones.
- **Semana:** todas las programaciones juntas, día a día, con navegación y filtros. Un clic en una franja abre el editor.
- **Todas las programaciones:** búsqueda, filtros por estancia, tipo y etiqueta, orden, activación.
- **Editor:** línea de 24 h arrastrable, horas fijas o según el sol, días, condiciones, periodo,
  etiquetas, duplicar, ejecutar ahora y eliminar.
- Sigue el tema claro u oscuro de Home Assistant. Para móvil y ordenador.
- Interfaz en español, inglés, francés, alemán, italiano y neerlandés.

## Requisitos

- Home Assistant con el [componente Scheduler](https://github.com/nielsfaber/scheduler-component).
  Este proyecto es solo su interfaz.

## Instalación

### Con el Marketplace (recomendado)

Desde Home Assistant 2026.11, el Marketplace integrado sustituye a HACS. Pulsa el botón:

[![Abrir en el Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=aubierr&repository=ha-scheduler-dashboard&category=plugin)

O añádelo a mano:

1. **Ajustes → Marketplace → Añadir desde un enlace** (*Add from link*).
2. Introduce `https://github.com/aubierr/ha-scheduler-dashboard` y confirma. Si pide un tipo, elige **Panel** (*Dashboard*).
3. Abre **Scheduler Dashboard** e instálalo.
4. Recarga la página del navegador.

Para añadir un repositorio desde un enlace hay que [conectar GitHub](https://www.home-assistant.io/integrations/marketplace/#connecting-github) al Marketplace.
Si los recursos se gestionan en YAML, añade la línea que se muestra durante la instalación.

**Home Assistant anterior con HACS:** el mismo botón abre HACS. A mano: HACS → ⋮ → **Repositorios personalizados**,
y añade la dirección anterior con el tipo **Panel** (*Dashboard*).

### Manual

1. Copia `ha-scheduler-dashboard.js` desde las [releases](https://github.com/aubierr/ha-scheduler-dashboard/releases)
   (o desde [`dist/`](dist)) en `config/www/`.
2. **Ajustes → Paneles de control → ⋮ → Recursos:** añade `/local/ha-scheduler-dashboard.js` como
   **módulo JavaScript**. Puede que necesites el *modo avanzado* de tu perfil.
3. Recarga la página del navegador.

## Uso

Como panel dedicado (crea un panel vacío y pega esto en el editor de configuración):

```yaml
strategy:
  type: custom:scheduler-planner
```

Como tarjeta, preferiblemente en una vista de tipo *Panel*:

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
- Las acciones que el editor no puede representar se conservan sin cambios.

## Desarrollo y licencia

Consulta el [README en inglés](README.md#development) y [CONTRIBUTING.md](CONTRIBUTING.md).
Licencia: [MIT](LICENSE). Este proyecto no está afiliado a los proyectos mencionados.
