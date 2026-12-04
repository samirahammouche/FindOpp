"""Organization profile and space settings."""
from rest_framework import generics

from organizer.permissions import IsOrganizer
from organizer.serializers import OrganizationSerializer, SettingsSerializer

from .common import get_organization


class ProfileView(generics.RetrieveUpdateAPIView):
    """GET / PATCH /api/organizer/profile/  -> Organization profile."""

    serializer_class = OrganizationSerializer
    permission_classes = [IsOrganizer]

    def get_object(self):
        return get_organization(self.request)


class SettingsView(generics.RetrieveUpdateAPIView):
    """GET / PATCH /api/organizer/settings/  -> Space settings."""

    serializer_class = SettingsSerializer
    permission_classes = [IsOrganizer]

    def get_object(self):
        return get_organization(self.request)
