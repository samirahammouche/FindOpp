"""Calls from the other services (header X-Internal-Key)."""
from django.shortcuts import get_object_or_404
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.response import Response

from organizer import services
from organizer.models import Organization, Publication
from organizer.permissions import IsInternalService
from organizer.serializers import (
    OrganizationRegistrationSerializer,
    OrganizationSerializer,
    OrganizationVerificationStatusSerializer,
    PublicationSerializer,
    StatusUpdateSerializer,
)


class InternalOrganizationViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    """POST /api/internal/organizers/  (header X-Internal-Key)

    The Auth service sends the "Create account" information and the profile is created.
    """

    permission_classes = [IsInternalService]
    authentication_classes = []
    serializer_class = OrganizationRegistrationSerializer
    queryset = Organization.objects.all()

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        # update_or_create: the user_id may already exist if the request was sent twice
        serializer.fields["user_id"].validators = []
        serializer.is_valid(raise_exception=True)
        organization, created = services.register_organization(serializer.validated_data)
        return Response(OrganizationSerializer(organization).data,
                        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


@api_view(["PATCH"])
@authentication_classes([])
@permission_classes([IsInternalService])
def internal_organization_status(request, user_id):
    """PATCH /api/internal/organizers/{user_id}/status/ with a verification status."""
    organization = get_object_or_404(Organization, user_id=user_id)
    serializer = OrganizationVerificationStatusSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    organization.verification_status = serializer.validated_data["status"]
    organization.save(update_fields=["verification_status", "updated_at"])
    return Response(OrganizationSerializer(organization).data)


@api_view(["POST"])
@authentication_classes([])
@permission_classes([IsInternalService])
def internal_publication_status(request, pk):
    """POST /api/internal/publications/{id}/status/  {"status": "approved"|"rejected", "reason": ""}

    Decision of the Admin service (approve / reject a pending publication).
    """
    publication = get_object_or_404(Publication, pk=pk)
    if publication.status != Publication.Status.PENDING:
        return Response({"detail": "Only a pending publication can be approved or rejected."},
                        status=status.HTTP_400_BAD_REQUEST)
    serializer = StatusUpdateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    services.apply_moderation_decision(publication, serializer.validated_data["status"],
                                       serializer.validated_data.get("reason", ""))
    return Response(PublicationSerializer(publication).data)
