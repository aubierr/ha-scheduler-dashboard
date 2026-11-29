"""Config flow: nothing to fill in, one confirmation. Options: the title of the panel."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback

from .const import CONF_TITLE, DOMAIN, SCHEDULER_DOMAIN
from .frontend import default_title


class SchedulerDashboardConfigFlow(ConfigFlow, domain=DOMAIN):
    """Add the dashboard. `single_config_entry` in the manifest allows only one."""

    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """Settings shown by the Configure button of the integration."""
        return SchedulerDashboardOptionsFlow()

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Check that Scheduler is there, then ask for confirmation."""
        if SCHEDULER_DOMAIN not in self.hass.config.components:
            return self.async_abort(reason="scheduler_missing")
        if user_input is None:
            return self.async_show_form(step_id="user")
        return self.async_create_entry(title="Scheduler Dashboard", data={})


class SchedulerDashboardOptionsFlow(OptionsFlow):
    """Title of the panel in the sidebar. Empty: the title in the language of the server."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        if user_input is not None:
            title = user_input.get(CONF_TITLE, "").strip()
            # The field shows the default title: sent back unchanged, it must keep following the language.
            custom = title and title != default_title(self.hass)
            return self.async_create_entry(data={CONF_TITLE: title} if custom else {})
        current = self.config_entry.options.get(CONF_TITLE) or default_title(self.hass)
        schema = vol.Schema(
            {vol.Optional(CONF_TITLE, description={"suggested_value": current}): str}
        )
        return self.async_show_form(step_id="init", data_schema=schema)
