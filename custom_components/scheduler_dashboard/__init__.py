"""Scheduler Dashboard: a sidebar panel to manage the schedules of the Scheduler component."""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.start import async_at_started

from .const import CONF_TITLE, DOMAIN
from .frontend import (
    async_module_url,
    async_register_card,
    async_register_panel,
    async_remove_card,
    async_remove_panel,
)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Add the panel, then the card once Home Assistant has started."""
    module_url = await async_module_url(hass)
    await async_register_panel(hass, module_url, entry.options.get(CONF_TITLE))
    # Un nouveau titre choisi dans les options : le panneau est ajouté de nouveau.
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))

    async def _register_card(hass: HomeAssistant) -> None:
        await async_register_card(hass, module_url)

    entry.async_on_unload(async_at_started(hass, _register_card))
    return True


async def _async_options_updated(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Remove the panel. The card stays during a reload, but goes when the integration is disabled:
    the script is no longer served after a restart, and the dashboards would show broken cards."""
    async_remove_panel(hass)
    if entry.disabled_by is not None:
        await async_remove_card(hass)
    return True


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """The integration is deleted: remove the card too."""
    await async_remove_card(hass)
