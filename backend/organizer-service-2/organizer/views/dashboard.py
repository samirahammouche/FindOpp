"""Overview of the organizer space."""
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from organizer import services
from organizer.permissions import IsOrganizer

from .common import get_organization


@api_view(["GET"])
@permission_classes([IsOrganizer])
def dashboard(request):
    """GET /api/organizer/dashboard/?days=30  -> Overview (KPIs + views chart)."""
    try:
        days = min(max(int(request.query_params.get("days", 30)), 7), 365)
    except ValueError:
        days = 30
    return Response(services.dashboard_data(get_organization(request), days))
