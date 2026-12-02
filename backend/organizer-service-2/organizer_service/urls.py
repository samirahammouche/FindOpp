"""Organizer microservice: REST API only.

    /api/organizer/...              API of the organizer space (JWT of an organizer)
    /api/publications/<id>/track/   events of the public site
    /api/internal/...               calls from the other services (header X-Internal-Key)
    /organizer-media/...            uploaded images (logo, covers)
    /health/                        health check
    /admin/                         Django admin
"""
from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

from organizer.views.health import health

urlpatterns = [
    path("admin/", admin.site.urls),
    path("health/", health, name="health"),
    path("api/", include("organizer.urls")),
    re_path(r"^organizer-media/(?P<path>.*)$", serve, {"document_root": settings.MEDIA_ROOT}),
]
