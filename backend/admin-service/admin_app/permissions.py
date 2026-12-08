import hmac
import os
from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated
                    and getattr(user, 'role', '') == 'ADMIN')

class HasInternalKey(BasePermission):
    """Appels de service à service (en-tête X-Internal-Key)."""
    def has_permission(self, request, view):
        expected = os.getenv('INTERNAL_API_KEY', '')
        received = request.headers.get('X-Internal-Key', '')
        return bool(expected) and hmac.compare_digest(received, expected)