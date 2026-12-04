"""Public site: events sent when a student opens or saves an opportunity."""
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from organizer import services
from organizer.models import Publication
from organizer.serializers import TrackSerializer


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def track(request, pk):
    """POST /api/publications/{id}/track/  {"event": "view" | "save"}

    Called by the public site when a student opens or saves an opportunity.
    Only approved publications are counted.
    """
    publication = get_object_or_404(Publication, pk=pk, status=Publication.Status.APPROVED)
    serializer = TrackSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    services.track_event(publication, serializer.validated_data["event"])
    return Response(status=status.HTTP_204_NO_CONTENT)
