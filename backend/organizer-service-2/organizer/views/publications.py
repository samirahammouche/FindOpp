"""My publications: CRUD + actions (ModelViewSet)."""
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from organizer import services
from organizer.models import Publication
from organizer.permissions import IsOrganizer
from organizer.serializers import PublicationListSerializer, PublicationSerializer, check_ready_to_submit

from .common import get_organization


class PublicationViewSet(viewsets.ModelViewSet):
    """CRUD of the organizer's own publications.

    GET    /api/organizer/publications/?status=&category=&search=&ordering=
    POST   /api/organizer/publications/                 (Save draft)
    GET    /api/organizer/publications/{id}/
    PATCH  /api/organizer/publications/{id}/            (Edit)
    DELETE /api/organizer/publications/{id}/
    POST   /api/organizer/publications/{id}/submit/     (Submit for review)
    POST   /api/organizer/publications/{id}/duplicate/
    GET    /api/organizer/publications/counts/          (All · Approved · Pending ... tabs)
    """

    permission_classes = [IsOrganizer]

    def get_serializer_class(self):
        return PublicationListSerializer if self.action == "list" else PublicationSerializer

    def get_queryset(self):
        queryset = Publication.objects.filter(
            organization__user_id=self.request.user.id
        ).select_related("organization")
        params = self.request.query_params
        return services.filter_publications(
            queryset, params.get("status", ""), params.get("category", ""),
            params.get("search", ""), params.get("ordering", ""),
        )

    def perform_create(self, serializer):
        serializer.save(organization=get_organization(self.request), status=Publication.Status.DRAFT)

    def update(self, request, *args, **kwargs):
        publication = self.get_object()
        if publication.status == Publication.Status.EXPIRED:
            return Response({"detail": "An expired publication can no longer be edited."},
                            status=status.HTTP_400_BAD_REQUEST)
        return super().update(request, *args, **kwargs)

    def perform_update(self, serializer):
        was_status = serializer.instance.status
        services.after_update(serializer.save(), was_status)

    def perform_destroy(self, instance):
        services.delete_publication(instance)

    @action(detail=True, methods=["post"])
    def submit(self, request, pk=None):
        publication = self.get_object()
        if publication.status not in (Publication.Status.DRAFT, Publication.Status.REJECTED):
            return Response({"detail": f"A {publication.status} publication cannot be submitted."},
                            status=status.HTTP_400_BAD_REQUEST)
        errors = check_ready_to_submit(publication)
        if errors:
            return Response(errors, status=status.HTTP_400_BAD_REQUEST)
        services.submit_publication(publication)
        return Response(PublicationSerializer(publication, context={"request": request}).data)

    @action(detail=True, methods=["post"])
    def duplicate(self, request, pk=None):
        copy = services.duplicate_publication(self.get_object())
        return Response(PublicationSerializer(copy, context={"request": request}).data,
                        status=status.HTTP_201_CREATED)

    @action(detail=False, methods=["get"])
    def counts(self, request):
        return Response(services.status_counts(get_organization(request)))
