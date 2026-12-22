import pytest
from django.db import IntegrityError, transaction

from apps.accounts.models import User

from .models import Business, BusinessLocation, Destination, District, Region


@pytest.mark.django_db
def test_geography_hierarchy_and_destination_slug():
    region = Region.objects.create(name="Southern Region", slug="southern-region")
    district = District.objects.create(
        region=region,
        name="Mangochi",
        slug="mangochi",
    )
    destination = Destination.objects.create(
        district=district,
        name="Cape Maclear",
        slug="cape-maclear",
    )

    assert destination.district.region == region
    assert str(district) == "Mangochi, Southern Region"


@pytest.mark.django_db
def test_business_supports_multiple_locations():
    owner = User.objects.create_user(
        email="owner@example.com",
        password="A-strong-test-password-2026",
    )
    business = Business.objects.create(
        owner=owner,
        name="Lake Shore Stays",
        slug="lake-shore-stays",
        category=Business.Category.ACCOMMODATION,
    )
    first = BusinessLocation.objects.create(
        business=business,
        name="Cape Maclear Branch",
        slug="cape-maclear",
        address="Cape Maclear, Mangochi",
        is_primary=True,
    )
    second = BusinessLocation.objects.create(
        business=business,
        name="Nkhata Bay Branch",
        slug="nkhata-bay",
        address="Nkhata Bay",
    )

    assert business.locations.count() == 2
    assert first.is_primary is True
    assert second.is_primary is False


@pytest.mark.django_db
def test_business_cannot_have_two_primary_locations():
    owner = User.objects.create_user(
        email="owner2@example.com",
        password="A-strong-test-password-2026",
    )
    business = Business.objects.create(
        owner=owner,
        name="Highland Adventures",
        slug="highland-adventures",
        category=Business.Category.EXPERIENCE,
    )
    BusinessLocation.objects.create(
        business=business,
        name="Mulanje",
        slug="mulanje",
        address="Mulanje",
        is_primary=True,
    )

    with pytest.raises(IntegrityError), transaction.atomic():
        BusinessLocation.objects.create(
            business=business,
            name="Zomba",
            slug="zomba",
            address="Zomba",
            is_primary=True,
        )
