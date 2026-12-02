"""Views of the organizer API, one file per topic.

    dashboard.py     Overview (KPIs + chart)
    profile.py       Organization profile + space settings
    publications.py  My publications (ModelViewSet + actions)
    public.py        events of the public site (views / saves)
    internal.py      calls from the other services (Auth, Admin)
    health.py        health check
"""
from .dashboard import dashboard
from .health import health
from .internal import InternalOrganizationViewSet, internal_publication_status
from .profile import ProfileView, SettingsView
from .public import track
from .publications import PublicationViewSet

__all__ = [
    "dashboard", "health", "InternalOrganizationViewSet", "internal_publication_status",
    "ProfileView", "SettingsView", "track", "PublicationViewSet",
]
