"""Helpers shared by the views."""
from rest_framework.exceptions import NotFound

from organizer.models import Organization


def get_organization(request):
    """Profile of the organizer who owns the token."""
    try:
        return Organization.objects.get(user_id=request.user.id)
    except Organization.DoesNotExist:
        if request.user.role.upper() == "ADMIN":
            # the administrator publishes under the name "FindOpp"
            return Organization.objects.create(
                user_id=request.user.id, name="FindOpp", org_type="company", city="Alger",
                contact_email=request.user.email or "admin@findopp.dz", verification_status="verified",
            )
        raise NotFound("No organizer profile for this account. Create the account first.")
