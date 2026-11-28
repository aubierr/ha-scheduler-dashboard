"""Scheduler Dashboard: a sidebar panel to manage the schedules of the Scheduler component."""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.start import async_at_started

from .const import DOMAIN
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
    await async_register_panel(hass, module_url)

    async def _register_card(hass: HomeAssistant) -> None:
        await async_register_card(hass, module_url)

    entry.async_on_unload(async_at_started(hass, _register_card))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Remove the panel (disabled or reloaded integration)."""
    async_remove_panel(hass)
    return True


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """The integration is deleted: remove the card too."""
    await async_remove_card(hass)
