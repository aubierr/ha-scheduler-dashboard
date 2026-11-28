"""Config flow: nothing to fill in, one confirmation."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult

from .const import DOMAIN, SCHEDULER_DOMAIN


class SchedulerDashboardConfigFlow(ConfigFlow, domain=DOMAIN):
    """Add the dashboard. `single_config_entry` in the manifest allows only one."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Check that Scheduler is there, then ask for confirmation."""
        if SCHEDULER_DOMAIN not in self.hass.config.components:
            return self.async_abort(reason="scheduler_missing")
        if user_input is None:
            return self.async_show_form(step_id="user")
        return self.async_create_entry(title="Scheduler Dashboard", data={})
