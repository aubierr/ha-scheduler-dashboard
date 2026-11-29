"""Constants of the Scheduler Dashboard integration."""

from pathlib import Path

DOMAIN = "scheduler_dashboard"
SCHEDULER_DOMAIN = "scheduler"

FRONTEND_DIR = Path(__file__).parent / "frontend"
FRONTEND_FILE = "ha-scheduler-dashboard.js"
STATIC_URL = f"/{DOMAIN}_static"
MODULE_URL = f"{STATIC_URL}/{FRONTEND_FILE}"

PANEL_URL = "scheduler-dashboard"
PANEL_ELEMENT = "scheduler-planner-panel"
PANEL_ICON = "mdi:calendar-clock"
# Option : titre du panneau choisi par l'utilisateur. Absent : titre dans la langue du serveur.
CONF_TITLE = "title"
PANEL_TITLES = {
    "de": "Zeitpläne",
    "en": "Schedules",
    "es": "Programaciones",
    "fr": "Plannings",
    "it": "Programmazioni",
    "nl": "Schema’s",
}
