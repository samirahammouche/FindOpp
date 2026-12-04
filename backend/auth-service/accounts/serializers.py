
import logging

import requests
from django.core.exceptions import ValidationError as DjangoValidationError
from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.validators import FileExtensionValidator
from django.db import transaction
from rest_framework import serializers, status
from rest_framework.exceptions import APIException
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import Organization

User = get_user_model()
MAX_DOCUMENT_SIZE = 10 * 1024 * 1024
logger = logging.getLogger(__name__)


class OrganizerProfileUnavailable(APIException):
    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    default_detail = "Could not create the organizer profile. Please try again later."
    default_code = "organizer_profile_unavailable"


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    email = serializers.EmailField()
    organization_name = serializers.CharField(max_length=200, write_only=True)
    organization_type = serializers.ChoiceField(
        choices=Organization.Type.choices,
        write_only=True,
    )
    city = serializers.CharField(max_length=100, write_only=True)
    website = serializers.URLField(max_length=255, write_only=True)
    official_document = serializers.FileField(
        write_only=True,
        validators=[FileExtensionValidator(["pdf", "png", "jpg", "jpeg"])],
    )
    verification_status = serializers.CharField(
        source="organization.verification_status",
        read_only=True,
    )

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "password",
            "organization_name",
            "organization_type",
            "city",
            "website",
            "official_document",
            "verification_status",
        ]
        extra_kwargs = {
         "first_name": {
         "write_only": True,
         "required": False,
         },
         "last_name": {
         "write_only": True,
         "required": False,
         },
       }

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return value

    def validate_password(self, value):
        try:
            validate_password(value)
        except DjangoValidationError as error:
            raise serializers.ValidationError(error.messages) from error
        return value

    def validate_official_document(self, value):
        if value.size > MAX_DOCUMENT_SIZE:
            raise serializers.ValidationError(
                "The supporting document must be 10 MB or smaller."
            )
        return value

    @transaction.atomic
    def create(self, validated_data):
        organization_data = {
            "name": validated_data.pop("organization_name"),
            "organization_type": validated_data.pop("organization_type"),
            "city": validated_data.pop("city"),
            "website": validated_data.pop("website"),
            "official_document": validated_data.pop("official_document"),
        }
        user = User.objects.create_user(
            **validated_data,
            role=User.Role.ORGANIZER,
            is_active=False,
        )
        organization = Organization.objects.create(
            organizer=user,
            **organization_data,
        )
        self._sync_organizer_profile(user, organization)
        return user

    @staticmethod
    def _sync_organizer_profile(user, organization):
        internal_api_key = settings.INTERNAL_API_KEY
        if not internal_api_key:
            raise OrganizerProfileUnavailable(
                "Organizer profile service is not configured. Please try again later."
            )

        payload = {
            "user_id": user.pk,
            "name": organization.name,
            "org_type": organization.organization_type.lower(),
            "city": organization.city,
            "contact_email": user.email,
            "website": organization.website,
        }
        try:
            response = requests.post(
                f"{settings.ORGANIZER_SERVICE_URL}/api/internal/organizers/",
                json=payload,
                headers={"X-Internal-Key": internal_api_key},
                timeout=5,
            )
            response.raise_for_status()
        except requests.RequestException as error:
            logger.exception(
                "Failed to create organizer profile for user_id=%s",
                user.pk,
            )
            raise OrganizerProfileUnavailable(
                "Could not create the organizer profile. Please try again later."
            ) from error



class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "role",
            "date_joined",
        ]
        read_only_fields = ["id", "email", "role", "date_joined"]


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):

    def validate(self, attrs):
        email = attrs.get(self.username_field, "")
        password = attrs.get("password", "")
        candidate = User.objects.select_related("organization").filter(email__iexact=email).first()
        if (
            candidate is not None
            and not candidate.is_active
            and password
            and candidate.check_password(password)
        ):
            organization = getattr(candidate, "organization", None)
            if organization and organization.verification_status == Organization.VerificationStatus.PENDING:
                raise serializers.ValidationError(
                    {"detail": "Your account is awaiting admin verification."}
                )
            if organization and organization.verification_status == Organization.VerificationStatus.REJECTED:
                raise serializers.ValidationError(
                    {"detail": "Your organizer registration was rejected."}
                )
            raise serializers.ValidationError(
                {"detail": "Your account is currently suspended or inactive."}
            )
        return super().validate(attrs)

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        token["role"] = user.role
        token["email"] = user.email

        return token


class OrganizerAccountSerializer(serializers.ModelSerializer):
    """Admin view of an organizer user and their associated organization."""

    organization_id = serializers.IntegerField(source="organization.id", read_only=True)
    organization_name = serializers.CharField(source="organization.name", read_only=True)
    organization_type = serializers.CharField(source="organization.organization_type", read_only=True)
    city = serializers.CharField(source="organization.city", read_only=True)
    website = serializers.URLField(source="organization.website", read_only=True)
    verification_status = serializers.CharField(source="organization.verification_status", read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "first_name",
            "last_name",
            "role",
            "is_active",
            "date_joined",
            "organization_id",
            "organization_name",
            "organization_type",
            "city",
            "website",
            "verification_status",
        ]


class PublicOrganizationSerializer(serializers.ModelSerializer):
    """Publicly safe summary of a verified organization."""

    user_id = serializers.IntegerField(source="organizer_id", read_only=True)

    class Meta:
        model = Organization
        fields = [
            "user_id",
            "name",
            "organization_type",
            "city",
            "website",
            "verification_status",
        ]


ORGANIZER_STATUS_TRANSITIONS = {
    "APPROVED": (Organization.VerificationStatus.APPROVED, True),
    "VALIDE": (Organization.VerificationStatus.APPROVED, True),
    "ACTIVE": (None, True),
    "ACTIF": (None, True),
    "REJECTED": (Organization.VerificationStatus.REJECTED, False),
    "REJETE": (Organization.VerificationStatus.REJECTED, False),
    "REJETEE": (Organization.VerificationStatus.REJECTED, False),
    "SUSPENDED": (None, False),
    "SUSPENDU": (None, False),
    "PENDING": (Organization.VerificationStatus.PENDING, False),
}


class OrganizerStatusUpdateSerializer(serializers.Serializer):
    """Validates status transitions triggered by the Admin service."""

    status = serializers.CharField()

    def validate_status(self, value):
        normalized = value.strip().upper()
        if normalized not in ORGANIZER_STATUS_TRANSITIONS:
            allowed = ", ".join(sorted(ORGANIZER_STATUS_TRANSITIONS))
            raise serializers.ValidationError(f"Unsupported status '{value}'. Allowed: {allowed}.")
        return normalized


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    def validate_old_password(self, value):
        user = self.context["request"].user

        if not user.check_password(value):
            raise serializers.ValidationError(
                "The current password is incorrect."
            )

        return value
