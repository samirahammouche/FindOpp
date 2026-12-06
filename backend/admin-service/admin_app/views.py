from django.http import JsonResponse
from django.contrib.auth import authenticate
from rest_framework import viewsets, mixins, status
from rest_framework.decorators import (
    api_view, authentication_classes, permission_classes,
)
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Admin, JournalActivite
from .permissions import IsAdminRole, HasInternalKey
from .serializers import AdminSerializer, JournalActiviteSerializer
from .services.moderation_service import ModerationService


# ---------- Lecture seule ----------

class AdminViewSet(mixins.ListModelMixin,
                   mixins.RetrieveModelMixin,
                   viewsets.GenericViewSet):
    """Liste des admins (lecture seule, réservée aux admins)."""
    queryset = Admin.objects.all().order_by('id')
    serializer_class = AdminSerializer
    permission_classes = [IsAdminRole]


class JournalActiviteViewSet(mixins.ListModelMixin,
                             mixins.RetrieveModelMixin,
                             viewsets.GenericViewSet):
    """Journal d'activité (lecture seule, réservé aux admins)."""
    queryset = JournalActivite.objects.all().order_by('-date_action')
    serializer_class = JournalActiviteSerializer
    permission_classes = [IsAdminRole]


# ---------- Modération des événements ----------

class ApproveEventView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, event_id):
        token = str(request.auth) if request.auth is not None else None
        service = ModerationService(admin_user=request.user, admin_token=token)
        success, message = service.approve_event(event_id)
        if success:
            return Response({"message": message}, status=status.HTTP_202_ACCEPTED)
        return Response({"error": message}, status=status.HTTP_503_SERVICE_UNAVAILABLE)


class RejectEventView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, event_id):
        token = str(request.auth) if request.auth is not None else None
        service = ModerationService(admin_user=request.user, admin_token=token)
        success, message = service.reject_event(event_id)
        if success:
            return Response({"message": message}, status=status.HTTP_202_ACCEPTED)
        return Response({"error": message}, status=status.HTTP_503_SERVICE_UNAVAILABLE)


# ---------- Modération des organisateurs ----------

class ValidateOrganizerView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, organizer_id):
        service = ModerationService(admin_user=request.user)
        success, message = service.validate_organizer(organizer_id)
        if success:
            return Response({"message": message}, status=status.HTTP_200_OK)
        return Response({"error": message}, status=status.HTTP_503_SERVICE_UNAVAILABLE)


class RejectOrganizerView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, organizer_id):
        service = ModerationService(admin_user=request.user)
        success, message = service.reject_organizer(organizer_id)
        if success:
            return Response({"message": message}, status=status.HTTP_200_OK)
        return Response({"error": message}, status=status.HTTP_503_SERVICE_UNAVAILABLE)


class SuspendOrganizerView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, organizer_id):
        service = ModerationService(admin_user=request.user)
        success, message = service.suspend_organizer(organizer_id)
        if success:
            return Response({"message": message}, status=status.HTTP_200_OK)
        return Response({"error": message}, status=status.HTTP_503_SERVICE_UNAVAILABLE)


class ReactivateOrganizerView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, organizer_id):
        service = ModerationService(admin_user=request.user)
        success, message = service.reactivate_organizer(organizer_id)
        if success:
            return Response({"message": message}, status=status.HTTP_200_OK)
        return Response({"error": message}, status=status.HTTP_503_SERVICE_UNAVAILABLE)


# ---------- Appel interne (auth-service uniquement) ----------

class VerifyAdminView(APIView):
    authentication_classes = []
    permission_classes = [HasInternalKey]

    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')

        if not email or not password:
            return Response({"error": "Email and password required"},
                            status=status.HTTP_400_BAD_REQUEST)

        user = authenticate(username=email, password=password)

        if user is not None and user.is_staff:
            return Response({
                "id": user.id,
                "email": user.email,
                "is_active": user.is_active,
            }, status=status.HTTP_200_OK)
        return Response({"error": "Invalid credentials"},
                        status=status.HTTP_401_UNAUTHORIZED)


# ---------- Santé (étape 4) ----------

@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def health(request):
    return JsonResponse({"status": "ok", "service": "admin-service"})