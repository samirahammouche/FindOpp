from django.conf import settings
from rest_framework.permissions import BasePermission


class IsAdminUser(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == "ADMIN"
        )


class IsOrganizer(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == "ORGANIZER"
        )


class IsAdminOrInternalService(BasePermission):
    """Allow requests from an authenticated ADMIN user or a trusted internal service."""

    def has_permission(self, request, view):
        if (
            request.user
            and request.user.is_authenticated
            and request.user.role == "ADMIN"
        ):
            return True

        internal_key = getattr(settings, "INTERNAL_API_KEY", "")
        provided_key = request.headers.get("X-Internal-Key", "")
        return bool(internal_key and provided_key == internal_key)