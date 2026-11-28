"""Tests run against a real Home Assistant core (see .github/workflows/ci.yml)."""

from homeassistant.components import frontend
from homeassistant.config_entries import SOURCE_USER
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.setup import async_setup_component

from custom_components.scheduler_dashboard.const import (
    DOMAIN,
    MODULE_URL,
    PANEL_ELEMENT,
    PANEL_URL,
)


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


async def _our_resources(hass: HomeAssistant) -> list[str]:
    resources = hass.data["lovelace"].resources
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
