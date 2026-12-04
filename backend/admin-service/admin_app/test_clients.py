import os
import unittest
from unittest.mock import Mock, call, patch

from admin_app.clients.event_client import EventClient
from admin_app.clients.organizer_client import OrganizerClient


class EventClientTests(unittest.TestCase):
    @patch.dict(os.environ, {"EVENT_SERVICE_URL": "http://events.test"})
    @patch("admin_app.clients.event_client.requests.post")
    def test_approval_uses_event_moderation_route_and_admin_token(self, post):
        response = Mock()
        response.json.return_value = {"id": 12, "statut": "APPROUVEE"}
        post.return_value = response

        result = EventClient().update_event_status(12, "APPROUVEE", "admin.jwt")

        self.assertEqual(result, (True, {"id": 12, "statut": "APPROUVEE"}))
        post.assert_called_once_with(
            "http://events.test/api/events/moderation/12/approve/",
            headers={"Authorization": "Bearer admin.jwt"},
            timeout=5,
        )

    @patch("admin_app.clients.event_client.requests.post")
    def test_event_moderation_requires_an_admin_token(self, post):
        result = EventClient().update_event_status(12, "APPROUVEE")

        self.assertFalse(result[0])
        post.assert_not_called()


class OrganizerClientTests(unittest.TestCase):
    @patch.dict(
        os.environ,
        {
            "AUTH_SERVICE_URL": "http://auth.test",
            "ORGANIZER_SERVICE_URL": "http://organizer.test",
            "INTERNAL_API_KEY": "shared-test-key",
        },
    )
    @patch("admin_app.clients.organizer_client.requests.patch")
    def test_approval_updates_auth_and_organizer_profile(self, patch_request):
        auth_response = Mock()
        auth_response.json.return_value = {"verification_status": "APPROVED"}
        profile_response = Mock()
        profile_response.json.return_value = {"verification_status": "verified"}
        patch_request.side_effect = [auth_response, profile_response]

        result = OrganizerClient().update_organizer_status(12, "VALIDE")

        self.assertEqual(result, (True, {"verification_status": "verified"}))
        self.assertEqual(
            patch_request.call_args_list,
            [
                call(
                    "http://auth.test/api/auth/organizers/12/status/",
                    json={"status": "VALIDE"},
                    headers={"X-Internal-Key": "shared-test-key"},
                    timeout=5,
                ),
                call(
                    "http://organizer.test/api/internal/organizers/12/status/",
                    json={"status": "verified"},
                    headers={"X-Internal-Key": "shared-test-key"},
                    timeout=5,
                ),
            ],
        )
