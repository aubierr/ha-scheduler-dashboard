"""Serve the frontend file, add the sidebar panel and register the dashboard card."""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.components import frontend
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration

from .const import (
    DOMAIN,
    FRONTEND_DIR,
    LANGUAGE_ALIASES,
    MODULE_URL,
    PANEL_ELEMENT,
    PANEL_ICON,
    PANEL_TITLES,
    PANEL_URL,
    STATIC_URL,
)

_LOGGER = logging.getLogger(__name__)


async def async_module_url(hass: HomeAssistant) -> str:
    """URL of the script. The version makes browsers fetch the file again after an update.

    The panel and the card use the very same URL, so that the browser loads the module only once.
    """
    integration = await async_get_integration(hass, DOMAIN)
    return f"{MODULE_URL}?v={integration.version}"


def default_title(hass: HomeAssistant) -> str:
    """Title of the panel in the language of the server."""
    language = hass.config.language
    if language in PANEL_TITLES:  # pt-BR, zh-Hans
        return PANEL_TITLES[language]
    base = language.split("-")[0].lower()
    return PANEL_TITLES.get(LANGUAGE_ALIASES.get(base, base), PANEL_TITLES["en"])


async def async_register_panel(hass: HomeAssistant, module_url: str, title: str | None = None) -> None:
    """Serve the script and add the panel to the sidebar.

    The panel receives the installed version: an outdated page (mobile app, old tab) can then ask to reload.
    Home Assistant shows custom panel titles as they are, so the title is a setting of the integration.
    """
    integration = await async_get_integration(hass, DOMAIN)
    data = hass.data.setdefault(DOMAIN, {})
    if not data.get("static_registered"):
        # A static path can only be registered once per run.
        await hass.http.async_register_static_paths(
            [StaticPathConfig(STATIC_URL, str(FRONTEND_DIR), True)]
        )
        data["static_registered"] = True

    frontend.async_register_built_in_panel(
        hass,
        component_name="custom",
        sidebar_title=(title or "").strip() or default_title(hass),
        sidebar_icon=PANEL_ICON,
        frontend_url_path=PANEL_URL,
        require_admin=False,
        config={
            "_panel_custom": {
                "name": PANEL_ELEMENT,
                "module_url": module_url,
                "embed_iframe": False,
                "trust_external": False,
                # The panel applies the phone safe areas itself: without this, Home Assistant
                # (2026.x and later) pads the panel too and the top margin is doubled.
                "handle_safe_area": True,
            },
            "version": str(integration.version),
        },
        update=True,
    )


def async_remove_panel(hass: HomeAssistant) -> None:
    """Remove the panel from the sidebar."""
    frontend.async_remove_panel(hass, PANEL_URL)


def _storage_resources(hass: HomeAssistant) -> Any | None:
    """Return the dashboard resources when they are managed from the UI, else None."""
    lovelace = hass.data.get("lovelace")
    if lovelace is None:
        return None
    if isinstance(lovelace, dict):  # before Home Assistant 2025.2
        mode = lovelace.get("resource_mode", lovelace.get("mode"))
        resources = lovelace.get("resources")
    else:
        mode = getattr(lovelace, "resource_mode", getattr(lovelace, "mode", None))
        resources = getattr(lovelace, "resources", None)
    return resources if mode == "storage" else None


def _is_ours(url: str) -> bool:
    return url.split("?")[0] == MODULE_URL


async def async_register_card(hass: HomeAssistant, module_url: str) -> None:
    """Make the card available on every dashboard."""
    resources = _storage_resources(hass)
    if resources is None:
        # Resources in YAML mode: load the script on every page instead.
        data = hass.data.setdefault(DOMAIN, {})
        if data.get("extra_js") != module_url:
            frontend.add_extra_js_url(hass, module_url)
            data["extra_js"] = module_url
        return
    try:
        await resources.async_get_info()  # loads the collection
        ours = [item for item in resources.async_items() if _is_ours(item.get("url", ""))]
        if not ours:
            await resources.async_create_item({"res_type": "module", "url": module_url})
            return
        first, *duplicates = ours
        if first["url"] != module_url:
            await resources.async_update_item(
                first["id"], {"res_type": "module", "url": module_url}
            )
        for item in duplicates:
            await resources.async_delete_item(item["id"])
    except Exception:  # noqa: BLE001 - the panel must work even if the card cannot be added
        _LOGGER.exception("Could not add the card to the dashboard resources")


async def async_remove_card(hass: HomeAssistant) -> None:
    """Remove the card from the dashboard resources, or stop loading the script on every page."""
    data = hass.data.setdefault(DOMAIN, {})
    if extra_js := data.pop("extra_js", None):
        frontend.remove_extra_js_url(hass, extra_js)
    if (resources := _storage_resources(hass)) is None:
        return
    try:
        await resources.async_get_info()
        for item in list(resources.async_items()):
            if _is_ours(item.get("url", "")):
                await resources.async_delete_item(item["id"])
    except Exception:  # noqa: BLE001 - removing the integration must not fail because of the card
        _LOGGER.exception("Could not remove the card from the dashboard resources")
