from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .models import Organization, User
from .permissions import IsAdminOrInternalService, IsAdminUser, IsOrganizer
from .serializers import (
    ORGANIZER_STATUS_TRANSITIONS,
    ChangePasswordSerializer,
    CustomTokenObtainPairSerializer,
    OrganizerAccountSerializer,
    OrganizerStatusUpdateSerializer,
    PublicOrganizationSerializer,
    RegisterSerializer,
    UserSerializer,
)


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class LoginView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class RefreshTokenView(TokenRefreshView):
    permission_classes = [AllowAny]


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get("refresh")

        if not refresh_token:
            return Response(
                {"error": "Refresh token is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            token = RefreshToken(refresh_token)
            token.blacklist()

            return Response(
                {"message": "Logout successful."},
                status=status.HTTP_200_OK
            )

        except TokenError:
            return Response(
                {"error": "Invalid or expired refresh token."},
                status=status.HTTP_400_BAD_REQUEST
            )


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data,
            context={"request": request}
        )

        serializer.is_valid(raise_exception=True)

        request.user.set_password(
            serializer.validated_data["new_password"]
        )
        request.user.save()

        return Response(
            {"message": "Password changed successfully."},
            status=status.HTTP_200_OK
        )


class AdminOnlyView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        return Response({
            "message": "Welcome Admin! You have access.",
            "role": request.user.role
        })


class OrganizerOnlyView(APIView):
    permission_classes = [IsOrganizer]

    def get(self, request):
        return Response({
            "message": "Welcome Organizer! You have access.",
            "role": request.user.role
        })


class OrganizerListView(generics.ListAPIView):
    """List organizer accounts for admin moderation (optionally filtered by ?status=)."""

    serializer_class = OrganizerAccountSerializer
    permission_classes = [IsAdminOrInternalService]

    def get_queryset(self):
        queryset = (
            User.objects.filter(role=User.Role.ORGANIZER)
            .select_related("organization")
            .order_by("-date_joined")
        )
        verification_status = self.request.query_params.get("status")
        if verification_status:
            queryset = queryset.filter(
                organization__verification_status=verification_status.strip().upper()
            )
        return queryset


class OrganizerDetailView(generics.RetrieveAPIView):
    """Retrieve a single organizer account for admin moderation."""

    serializer_class = OrganizerAccountSerializer
    permission_classes = [IsAdminOrInternalService]
    lookup_url_kwarg = "organizer_id"

    def get_queryset(self):
        return User.objects.filter(role=User.Role.ORGANIZER).select_related("organization")


class OrganizerStatusUpdateView(APIView):
    """Approve, reject, suspend, or reactivate an organizer account."""

    permission_classes = [IsAdminOrInternalService]

    @transaction.atomic
    def patch(self, request, organizer_id):
        organizer = get_object_or_404(
            User.objects.select_related("organization"),
            pk=organizer_id,
            role=User.Role.ORGANIZER,
        )
        serializer = OrganizerStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        target_status = serializer.validated_data["status"]
        verification_status, is_active = ORGANIZER_STATUS_TRANSITIONS[target_status]

        organizer.is_active = is_active
        organizer.save(update_fields=["is_active"])

        organization = getattr(organizer, "organization", None)
        if organization is not None:
            if verification_status is not None:
                organization.verification_status = verification_status
                organization.save(update_fields=["verification_status"])
            elif (
                is_active
                and organization.verification_status == Organization.VerificationStatus.PENDING
            ):
                organization.verification_status = Organization.VerificationStatus.APPROVED
                organization.save(update_fields=["verification_status"])

        return Response(OrganizerAccountSerializer(organizer).data, status=status.HTTP_200_OK)


class PublicOrganizerDetailView(generics.RetrieveAPIView):
    """Publicly expose non-sensitive profile fields for approved organizers."""

    serializer_class = PublicOrganizationSerializer
    permission_classes = [AllowAny]
    lookup_field = "organizer_id"
    lookup_url_kwarg = "organizer_id"

    def get_queryset(self):
        return Organization.objects.filter(
            verification_status=Organization.VerificationStatus.APPROVED,
            organizer__is_active=True,
        )

