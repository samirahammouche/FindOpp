import hmac
import os
from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    """Admin staff en base ET token émis avec le rôle admin."""
    def has_permission(self, request, view):
        token = request.auth
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
            and token is not None
            and token.get('role') == 'admin'
        )


class HasInternalKey(BasePermission):
    """Appels de service à service (en-tête X-Internal-Key)."""
    def has_permission(self, request, view):
        expected = os.getenv('INTERNAL_API_KEY', '')
        received = request.headers.get('X-Internal-Key', '')
        return bool(expected) and hmac.compare_digest(received, expected)