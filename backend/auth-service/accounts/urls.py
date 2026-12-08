
from django.urls import path
from .health import health
from .views import (
    AdminOnlyView,
    ChangePasswordView,
    LoginView,
    LogoutView,
    MeView,
    OrganizerDetailView,
    OrganizerListView,
    OrganizerOnlyView,
    OrganizerStatusUpdateView,
    PublicOrganizerDetailView,
    RefreshTokenView,
    RegisterView,
)

urlpatterns = [
    path("health/", health, name="health"),
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("refresh/", RefreshTokenView.as_view(), name="refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("me/", MeView.as_view(), name="me"),
    path(
        "password/change/",
        ChangePasswordView.as_view(),
        name="change-password"
    ),
    path("organizers/", OrganizerListView.as_view(), name="organizer-list"),
    path(
        "organizers/<int:organizer_id>/",
        OrganizerDetailView.as_view(),
        name="organizer-detail",
    ),
    path(
        "organizers/<int:organizer_id>/status/",
        OrganizerStatusUpdateView.as_view(),
        name="organizer-status",
    ),
    path(
        "organizers/public/<int:organizer_id>/",
        PublicOrganizerDetailView.as_view(),
        name="organizer-public-detail",
    ),
    path("admin-only/", AdminOnlyView.as_view(), name="admin-only"),
    path("organizer-only/", OrganizerOnlyView.as_view(), name="organizer-only"),
]
