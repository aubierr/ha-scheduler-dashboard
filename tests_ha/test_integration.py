"""Tests run against a real Home Assistant core (see .github/workflows/ci.yml)."""

import json
from pathlib import Path
from unittest.mock import patch

import pytest
from homeassistant.components import frontend
from homeassistant.config_entries import SOURCE_USER, ConfigEntryDisabler
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.setup import async_setup_component

from custom_components.scheduler_dashboard.const import (
    DOMAIN,
    MODULE_URL,
    PANEL_ELEMENT,
    PANEL_TITLES,
    PANEL_URL,
)
from custom_components.scheduler_dashboard.frontend import default_title

FRONTEND = "custom_components.scheduler_dashboard.frontend"


async def _start_flow(hass: HomeAssistant):
    return await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})


async def _install(hass: HomeAssistant):
    assert await async_setup_component(hass, "lovelace", {})
    hass.config.components.add("scheduler")
    result = await _start_flow(hass)
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    return result["result"]


def _resources(hass: HomeAssistant):
    lovelace = hass.data["lovelace"]
    # Un dict avant Home Assistant 2025.2 (version minimale testée par la CI).
    return lovelace["resources"] if isinstance(lovelace, dict) else lovelace.resources


async def _our_resources(hass: HomeAssistant) -> list[str]:
    resources = _resources(hass)
    await resources.async_get_info()
    return [i["url"] for i in resources.async_items() if i["url"].startswith(MODULE_URL)]


async def test_requires_scheduler(hass: HomeAssistant) -> None:
    result = await _start_flow(hass)
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "scheduler_missing"


async def test_adds_panel_and_card(hass: HomeAssistant) -> None:
    await _install(hass)

    panel = hass.data[frontend.DATA_PANELS][PANEL_URL]
    custom = panel.config["_panel_custom"]
    assert custom["name"] == PANEL_ELEMENT
    # same URL for the panel and the card: the browser loads the module once
    assert await _our_resources(hass) == [custom["module_url"]]
    assert custom["module_url"].startswith(f"{MODULE_URL}?v=")
    assert custom["module_url"].endswith(f"?v={panel.config['version']}")


async def test_script_is_served(hass: HomeAssistant, hass_client) -> None:
    await _install(hass)
    client = await hass_client()

    response = await client.get(MODULE_URL)

    assert response.status == 200
    assert "scheduler-planner-panel" in await response.text()


async def test_only_one_entry(hass: HomeAssistant) -> None:
    await _install(hass)

    result = await _start_flow(hass)

    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "single_instance_allowed"


async def test_reload_keeps_one_card(hass: HomeAssistant) -> None:
    entry = await _install(hass)

    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()

    assert PANEL_URL in hass.data[frontend.DATA_PANELS]
    assert len(await _our_resources(hass)) == 1


async def test_removal_cleans_up(hass: HomeAssistant) -> None:
    entry = await _install(hass)

    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()

    assert PANEL_URL not in hass.data[frontend.DATA_PANELS]
    assert await _our_resources(hass) == []


async def test_update_fixes_the_url_and_removes_duplicates(hass: HomeAssistant) -> None:
    assert await async_setup_component(hass, "lovelace", {})
    resources = _resources(hass)
    await resources.async_get_info()
    for version in ("0.0.1", "0.0.2"):
        await resources.async_create_item({"res_type": "module", "url": f"{MODULE_URL}?v={version}"})

    await _install(hass)

    panel = hass.data[frontend.DATA_PANELS][PANEL_URL]
    assert await _our_resources(hass) == [panel.config["_panel_custom"]["module_url"]]


def _extra_modules(hass: HomeAssistant) -> set[str]:
    return set(hass.data[frontend.DATA_EXTRA_MODULE_URL].urls)


async def test_yaml_resources_load_the_script_on_every_page(hass: HomeAssistant) -> None:
    with patch(f"{FRONTEND}._storage_resources", return_value=None):
        entry = await _install(hass)
        module_url = hass.data[frontend.DATA_PANELS][PANEL_URL].config["_panel_custom"]["module_url"]
        assert module_url in _extra_modules(hass)

        await hass.config_entries.async_remove(entry.entry_id)
        await hass.async_block_till_done()

    assert module_url not in _extra_modules(hass)


async def test_disabling_removes_the_card(hass: HomeAssistant) -> None:
    entry = await _install(hass)

    await hass.config_entries.async_set_disabled_by(entry.entry_id, ConfigEntryDisabler.USER)
    await hass.async_block_till_done()

    assert PANEL_URL not in hass.data[frontend.DATA_PANELS]
    assert await _our_resources(hass) == []


async def test_removal_survives_a_resource_error(hass: HomeAssistant) -> None:
    entry = await _install(hass)

    with patch.object(type(_resources(hass)), "async_delete_item", side_effect=RuntimeError("boom")):
        await hass.config_entries.async_remove(entry.entry_id)
        await hass.async_block_till_done()

    assert PANEL_URL not in hass.data[frontend.DATA_PANELS]


async def _set_title(hass: HomeAssistant, entry, title: str) -> None:
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.options.async_configure(result["flow_id"], {"title": title})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()


async def test_title_can_be_chosen_in_the_options(hass: HomeAssistant) -> None:
    entry = await _install(hass)
    assert hass.data[frontend.DATA_PANELS][PANEL_URL].sidebar_title == "Schedules"

    await _set_title(hass, entry, "  Chauffage  ")
    assert entry.options == {"title": "Chauffage"}
    assert hass.data[frontend.DATA_PANELS][PANEL_URL].sidebar_title == "Chauffage"
    assert len(await _our_resources(hass)) == 1

    # Vide : retour au titre dans la langue du serveur.
    await _set_title(hass, entry, "")
    assert entry.options == {}
    assert hass.data[frontend.DATA_PANELS][PANEL_URL].sidebar_title == "Schedules"


async def test_default_title_sent_back_keeps_following_the_language(hass: HomeAssistant) -> None:
    entry = await _install(hass)

    # The field is filled with the default title: confirming it unchanged stores nothing.
    await _set_title(hass, entry, "Schedules")
    assert entry.options == {}

    hass.config.language = "fr"
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.data[frontend.DATA_PANELS][PANEL_URL].sidebar_title == "Plannings"


@pytest.mark.parametrize(
    ("language", "title"),
    [
        ("pt-BR", "Agendamentos"),
        ("de-CH", "Zeitpläne"),
        ("no", "Tidsplaner"),
        ("zh-Hans", "计划"),
        ("zh-Hant", "计划"),
        ("ja", "Schedules"),
    ],
)
async def test_default_title_follows_the_language(hass: HomeAssistant, language: str, title: str) -> None:
    hass.config.language = language
    assert default_title(hass) == title


def _keys(tree: dict, prefix: str = "") -> set[str]:
    return {
        key
        for name, value in tree.items()
        for key in (_keys(value, f"{prefix}{name}.") if isinstance(value, dict) else {prefix + name})
    }


def test_every_language_has_every_string_and_a_title() -> None:
    folder = Path(__file__).parent.parent / "custom_components" / "scheduler_dashboard" / "translations"
    reference = _keys(json.loads((folder / "en.json").read_text(encoding="utf-8")))
    for path in folder.glob("*.json"):
        assert _keys(json.loads(path.read_text(encoding="utf-8"))) == reference, path.name
        assert path.stem in PANEL_TITLES, path.name
