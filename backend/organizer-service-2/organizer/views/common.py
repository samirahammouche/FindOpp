"""Helpers shared by the views."""
from rest_framework.exceptions import NotFound

from organizer.models import Organization


def get_organization(request):
    """Profile of the organizer who owns the token."""
    try:
        return Organization.objects.get(user_id=request.user.id)
    except Organization.DoesNotExist:
        raise NotFound("No organizer profile for this account. Create the account first.")
