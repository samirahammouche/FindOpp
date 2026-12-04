import os
import requests
from requests.exceptions import RequestException

class EventClient:
    def __init__(self):
        self.base_url = os.getenv(
            "EVENT_SERVICE_URL",
            "http://127.0.0.1:8003",
        ).rstrip("/")
        self.timeout = 5

    def update_event_status(self, event_id, new_status, access_token=None):
        """Call the event service moderation endpoint using the admin JWT."""
        action = {
            "APPROUVEE": "approve",
            "REJETEE": "reject",
        }.get(new_status.upper())
        if not action:
            return False, f"Unsupported event status: {new_status}"
        if not access_token:
            return False, "An admin access token is required."

        url = f"{self.base_url}/api/events/moderation/{event_id}/{action}/"
        try:
            response = requests.post(
                url,
                headers={"Authorization": f"Bearer {access_token}"},
                timeout=self.timeout,
            )
            response.raise_for_status()
            return True, response.json()
        except RequestException as error:
            return False, str(error)