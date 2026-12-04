import requests
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase
from unittest.mock import patch

from .models import Organization, User


class OrganizerRegistrationTests(APITestCase):
    registration_url = "/api/auth/register/"
    password = "OrganizerPass!729"

    def registration_data(self, filename="verification.pdf", content=b"%PDF-1.4 test"):
        return {
            "email": "organizer@example.com",
            "first_name": "Amina",
            "last_name": "Benali",
            "password": self.password,
            "organization_name": "Algeria Startup Hub",
            "organization_type": Organization.Type.COMPANY,
            "city": "Alger",
            "website": "https://example.com",
            "official_document": SimpleUploadedFile(
                filename,
                content,
                content_type="application/pdf",
            ),
        }

    @override_settings(
        INTERNAL_API_KEY="test-internal-key",
        ORGANIZER_SERVICE_URL="http://organizer.test",
    )
    @patch("accounts.serializers.requests.post")
    def test_registration_creates_pending_organizer_and_organization(self, post):
        post.return_value.raise_for_status.return_value = None
        response = self.client.post(
            self.registration_url,
            self.registration_data(),
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        user = User.objects.get(email="organizer@example.com")
        organization = Organization.objects.get(organizer=user)
        self.assertFalse(user.is_active)
        self.assertEqual(user.role, User.Role.ORGANIZER)
        self.assertEqual(organization.name, "Algeria Startup Hub")
        self.assertEqual(
            organization.verification_status,
            Organization.VerificationStatus.PENDING,
        )
        self.assertEqual(response.data["verification_status"], "PENDING")
        post.assert_called_once_with(
            "http://organizer.test/api/internal/organizers/",
            json={
                "user_id": user.pk,
                "name": "Algeria Startup Hub",
                "org_type": "company",
                "city": "Alger",
                "contact_email": "organizer@example.com",
                "website": "https://example.com",
            },
            headers={"X-Internal-Key": "test-internal-key"},
            timeout=5,
        )
        organization.official_document.delete(save=False)

    @override_settings(
        INTERNAL_API_KEY="test-internal-key",
        ORGANIZER_SERVICE_URL="http://organizer.test",
    )
    @patch(
        "accounts.serializers.requests.post",
        side_effect=requests.ConnectionError("service unavailable"),
    )
    def test_registration_rolls_back_when_profile_sync_fails(self, _post):
        response = self.client.post(
            self.registration_url,
            self.registration_data(),
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertFalse(User.objects.filter(email="organizer@example.com").exists())

    @override_settings(INTERNAL_API_KEY="test-internal-key")
    def test_internal_approval_activates_organizer_account(self):
        user = User.objects.create_user(
            email="pending@example.com",
            password=self.password,
            role=User.Role.ORGANIZER,
            is_active=False,
        )
        organization = Organization.objects.create(
            organizer=user,
            name="Pending Organization",
            organization_type=Organization.Type.COMPANY,
            city="Alger",
            website="https://example.com",
            official_document=SimpleUploadedFile(
                "verification.pdf",
                b"%PDF-1.4 test",
                content_type="application/pdf",
            ),
        )

        response = self.client.patch(
            f"/api/auth/organizers/{user.pk}/status/",
            {"status": "VALIDE"},
            format="json",
            HTTP_X_INTERNAL_KEY="test-internal-key",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        user.refresh_from_db()
        organization.refresh_from_db()
        self.assertTrue(user.is_active)
        self.assertEqual(
            organization.verification_status,
            Organization.VerificationStatus.APPROVED,
        )
        organization.official_document.delete(save=False)

    def test_registration_rejects_unsupported_document_type(self):
        response = self.client.post(
            self.registration_url,
            self.registration_data(filename="verification.exe", content=b"test"),
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(User.objects.filter(email="organizer@example.com").exists())

    def test_registration_rejects_documents_over_10_megabytes(self):
        response = self.client.post(
            self.registration_url,
            self.registration_data(content=b"x" * (10 * 1024 * 1024 + 1)),
            format="multipart",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("10 MB or smaller", str(response.data))
        self.assertFalse(User.objects.filter(email="organizer@example.com").exists())
