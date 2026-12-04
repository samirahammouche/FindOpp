from django.urls import include, path
from rest_framework import routers

from .views.dashboard import dashboard
from .views.internal import (
    InternalOrganizationViewSet,
    internal_organization_status,
    internal_publication_status,
)
from .views.profile import ProfileView, SettingsView
from .views.public import track
from .views.publications import PublicationViewSet

router = routers.DefaultRouter()
router.register(r"organizer/publications", PublicationViewSet, basename="publication")
router.register(r"internal/organizers", InternalOrganizationViewSet, basename="internal-organizer")

urlpatterns = [
    # Organizer space (JWT token of an organizer)
    path("organizer/dashboard/", dashboard, name="dashboard"),
    path("organizer/profile/", ProfileView.as_view(), name="profile"),
    path("organizer/settings/", SettingsView.as_view(), name="settings"),
    # Public site
    path("publications/<int:pk>/track/", track, name="track"),
    # Other microservices (header X-Internal-Key)
    path("internal/organizers/<int:user_id>/status/", internal_organization_status,
         name="internal-organizer-status"),
    path("internal/publications/<int:pk>/status/", internal_publication_status,
         name="internal-publication-status"),
    path("", include(router.urls)),
]
