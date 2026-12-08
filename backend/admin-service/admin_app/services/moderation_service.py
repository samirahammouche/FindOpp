from pika.exceptions import AMQPError

from ..models import JournalActivite
from ..clients.organizer_client import OrganizerClient
from ..messaging import publish_event_status


class ModerationService:
    def __init__(self, admin_user, admin_token=None):
        self.admin = admin_user
        self.admin_token = admin_token
        self.organizer_client = OrganizerClient()

    def _request_event_status(self, event_id, status):
        """Depose la demande dans la file RabbitMQ (slide 15 du cours)."""
        try:
            publish_event_status(event_id, status, self.admin.id)
        except (AMQPError, OSError) as error:
            return False, f"Message broker unavailable: {error}"
        return True, None

    def approve_event(self, event_id):
        ok, error = self._request_event_status(event_id, "APPROUVEE")
        if not ok:
            return False, error

        self._log_action(
            action='APPROVE_EVENT',
            target_type='EVENT',
            target_id=event_id,
            details=f"Approval requested for event {event_id}"
        )
        return True, "Approval sent, the event service will apply it"

    def reject_event(self, event_id):
        ok, error = self._request_event_status(event_id, "REJETEE")
        if not ok:
            return False, error

        self._log_action(
            action='REJECT_EVENT',
            target_type='EVENT',
            target_id=event_id,
            details=f"Rejection requested for event {event_id}"
        )
        return True, "Rejection sent, the event service will apply it"

    def validate_organizer(self, organizer_id):
        success, response_data = self.organizer_client.update_organizer_status(organizer_id, "VALIDE")
        if not success:
            return False, f"Organizer Service error: {response_data}"

        self._log_action(
            action='VALIDATE_ORGANIZER',
            target_type='ORGANIZER',
            target_id=organizer_id,
            details=f"Validated organizer {organizer_id}"
        )
        return True, "Organizer validated successfully"

    def reject_organizer(self, organizer_id):
        success, response_data = self.organizer_client.update_organizer_status(
            organizer_id,
            "REJETEE",
        )
        if not success:
            return False, f"Organizer Service error: {response_data}"

        self._log_action(
            action="REJECT_ORGANIZER",
            target_type="ORGANIZER",
            target_id=organizer_id,
            details=f"Rejected organizer {organizer_id}",
        )
        return True, "Organizer rejected successfully"

    def suspend_organizer(self, organizer_id):
        success, response_data = self.organizer_client.update_organizer_status(organizer_id, "SUSPENDU")
        if not success:
            return False, f"Organizer Service error: {response_data}"

        self._log_action(
            action='SUSPEND_ORGANIZER',
            target_type='ORGANIZER',
            target_id=organizer_id,
            details=f"Suspended organizer {organizer_id}"
        )
        return True, "Organizer suspended successfully"

    def reactivate_organizer(self, organizer_id):
        success, response_data = self.organizer_client.update_organizer_status(organizer_id, "ACTIF")
        if not success:
            return False, f"Organizer Service error: {response_data}"

        self._log_action(
            action='REACTIVATE_ORGANIZER',
            target_type='ORGANIZER',
            target_id=organizer_id,
            details=f"Reactivated organizer {organizer_id}"
        )
        return True, "Organizer reactivated successfully"

    def _log_action(self, action, target_type, target_id, details):
        """Helper method to write to the database."""
        JournalActivite.objects.create(
            admin_user_id=self.admin.id,
            admin_email=getattr(self.admin, 'email', ''),
            action=action,
            target_type=target_type,
            target_id=target_id,
            details=details,
        )
