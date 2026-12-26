import pytest
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.catalog.models import Business, BusinessLocation
from .models import BusinessEnquiry


@pytest.fixture
def approved_branch(db):
    owner = User.objects.create_user(
        email="provider@example.com",
        password="A-strong-provider-password-2026",
    )
    business = Business.objects.create(
        owner=owner,
        name="Lake View Lodge",
        slug="lake-view-lodge",
        category=Business.Category.ACCOMMODATION,
        status=Business.ReviewStatus.APPROVED,
    )
    branch = BusinessLocation.objects.create(
        business=business,
        name="Main branch",
        slug="main",
        address="Cape Maclear",
        is_published=True,
    )
    return owner, business, branch


@pytest.mark.django_db
def test_public_enquiry_requires_privacy_consent(approved_branch):
    _, _, branch = approved_branch
    response = APIClient().post(
        "/api/v1/enquiries/",
        {
            "branch": str(branch.pk),
            "name": "Traveller",
            "email": "traveller@example.com",
            "message": "Do you have rooms available?",
            "privacy_consent": False,
        },
        format="json",
    )
    assert response.status_code == 400
    assert BusinessEnquiry.objects.count() == 0


@pytest.mark.django_db
def test_public_enquiry_is_saved_for_the_selected_business(approved_branch):
    _, business, branch = approved_branch
    response = APIClient().post(
        "/api/v1/enquiries/",
        {
            "branch": str(branch.pk),
            "name": "Traveller",
            "email": "traveller@example.com",
            "phone": "+265 999 000 000",
            "message": "Please share your rates.",
            "privacy_consent": True,
        },
        format="json",
    )
    assert response.status_code == 201
    enquiry = BusinessEnquiry.objects.get(pk=response.data["id"])
    assert enquiry.branch.business_id == business.pk
    assert enquiry.expires_at is not None


@pytest.mark.django_db
def test_only_business_owner_can_read_enquiry_inbox(approved_branch):
    owner, business, branch = approved_branch
    BusinessEnquiry.objects.create(
        branch=branch,
        sender_name="Traveller",
        sender_email="traveller@example.com",
        message="Hello",
        privacy_consent=True,
        expires_at=__import__("django.utils.timezone", fromlist=["now"]).now(),
    )
    owner_client = APIClient()
    owner_client.force_authenticate(owner)
    response = owner_client.get(f"/api/v1/businesses/{business.pk}/enquiries/")
    assert response.status_code == 200
    assert len(response.data) == 1

    other = User.objects.create_user(
        email="other@example.com",
        password="A-strong-other-password-2026",
    )
    other_client = APIClient()
    other_client.force_authenticate(other)
    assert other_client.get(
        f"/api/v1/businesses/{business.pk}/enquiries/"
    ).status_code == 404
