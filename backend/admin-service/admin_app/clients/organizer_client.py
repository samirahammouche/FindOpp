import os
import requests
from requests.exceptions import RequestException

class OrganizerClient:
    def __init__(self):
        self.auth_service_url = os.getenv(
            "AUTH_SERVICE_URL",
            "http://127.0.0.1:8001",
        ).rstrip("/")
        self.organizer_service_url = os.getenv(
            "ORGANIZER_SERVICE_URL",
            "http://127.0.0.1:8004",
        ).rstrip("/")
        self.internal_api_key = os.getenv("INTERNAL_API_KEY", "")
        self.timeout = 5

    def update_organizer_status(self, organizer_id, new_status):
        """Update auth access and synchronize the organizer profile's verification."""
        if not self.internal_api_key:
            return False, "INTERNAL_API_KEY is not configured."

        auth_url = (
            f"{self.auth_service_url}/api/auth/organizers/"
            f"{organizer_id}/status/"
        )
        payload = {"status": new_status}
        headers = {"X-Internal-Key": self.internal_api_key}

        try:
            response = requests.patch(
                auth_url,
                json=payload,
                headers=headers,
                timeout=self.timeout,
            )
            response.raise_for_status()
            account = response.json()

            verification_status = account.get("verification_status")
            profile_status = {
                "PENDING": "pending",
                "APPROVED": "verified",
                "REJECTED": "rejected",
            }.get(verification_status)
            if profile_status:
                profile_response = requests.patch(
                    f"{self.organizer_service_url}/api/internal/organizers/"
                    f"{organizer_id}/status/",
                    json={"status": profile_status},
                    headers=headers,
                    timeout=self.timeout,
                )
                profile_response.raise_for_status()
                return True, profile_response.json()

            return True, account
        except RequestException as error:
            return False, str(error)