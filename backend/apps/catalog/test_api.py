import pytest
from rest_framework.test import APIClient

from apps.accounts.models import User

from .models import (
    AccommodationProfile,
    Business,
    BusinessLocation,
    Destination,
    District,
    ExperienceProfile,
    Region,
)


@pytest.fixture
def public_catalog():
    region = Region.objects.create(
        name="Southern Region",
        slug="southern-region",
        is_published=True,
    )
    district = District.objects.create(
        region=region,
        name="Mangochi",
        slug="mangochi",
        is_published=True,
    )
    destination = Destination.objects.create(
        district=district,
        name="Cape Maclear",
        slug="cape-maclear",
        summary="Lake Malawi shoreline",
        status=Destination.PublicationStatus.PUBLISHED,
        is_featured=True,
    )
    owner = User.objects.create_user(
        email="listing-owner@example.com",
        password="A-strong-test-password-2026",
    )
    business = Business.objects.create(
        owner=owner,
        name="Lake Shore Stays",
        slug="lake-shore-stays",
        category=Business.Category.ACCOMMODATION,
        status=Business.ReviewStatus.APPROVED,
    )
    location = BusinessLocation.objects.create(
        business=business,
        district=district,
        name="Cape Maclear Branch",
        slug="cape-maclear",
        address="Cape Maclear, Mangochi",
        is_primary=True,
        is_published=True,
    )
    AccommodationProfile.objects.create(
        location=location,
        accommodation_type=AccommodationProfile.AccommodationType.LODGE,
        room_count=12,
        amenities=["restaurant", "lake_access"],
    )
    return region, district, destination, business, location


@pytest.mark.django_db
def test_public_destination_endpoint_returns_only_published_records(public_catalog):
    client = APIClient()
    response = client.get("/api/v1/catalog/destinations/")

    assert response.status_code == 200
    assert response.data["count"] == 1
    assert response.data["results"][0]["slug"] == "cape-maclear"


@pytest.mark.django_db
def test_destination_filters_by_region_and_featured(public_catalog):
    client = APIClient()
    response = client.get(
        "/api/v1/catalog/destinations/?region=southern-region&featured=true"
    )

    assert response.status_code == 200
    assert response.data["count"] == 1


@pytest.mark.django_db
def test_public_business_endpoint_exposes_approved_listing_and_live_branch(
    public_catalog,
):
    client = APIClient()
    response = client.get("/api/v1/catalog/businesses/")

    assert response.status_code == 200
    assert response.data["count"] == 1
    listing = response.data["results"][0]
    assert listing["slug"] == "lake-shore-stays"
    assert len(listing["locations"]) == 1


@pytest.mark.django_db
def test_unapproved_business_is_not_public(public_catalog):
    _, district, _, _, _ = public_catalog
    owner = User.objects.create_user(
        email="pending-owner@example.com",
        password="A-strong-test-password-2026",
    )
    Business.objects.create(
        owner=owner,
        name="Unreviewed Lodge",
        slug="unreviewed-lodge",
        category=Business.Category.ACCOMMODATION,
        status=Business.ReviewStatus.PENDING,
    )

    response = APIClient().get("/api/v1/catalog/businesses/")
    assert response.status_code == 200
    assert response.data["count"] == 1
    assert district.slug == "mangochi"


@pytest.mark.django_db
def test_accommodation_endpoint_returns_published_branch_profile(public_catalog):
    response = APIClient().get("/api/v1/catalog/accommodations/")

    assert response.status_code == 200
    assert response.data["count"] == 1
    profile = response.data["results"][0]
    assert profile["accommodation_type"] == "lodge"
    assert profile["location"]["business_slug"] == "lake-shore-stays"
    assert profile["amenities"] == ["restaurant", "lake_access"]


@pytest.mark.django_db
def test_accommodation_endpoint_hides_unpublished_branch(public_catalog):
    _, _, _, _, location = public_catalog
    location.is_published = False
    location.save(update_fields=["is_published", "updated_at"])

    response = APIClient().get("/api/v1/catalog/accommodations/")
    assert response.status_code == 200
    assert response.data["count"] == 0


@pytest.mark.django_db
def test_experience_endpoint_filters_by_region_and_type(public_catalog):
    _, district, _, _, _ = public_catalog
    owner = User.objects.create_user(
        email="experience-owner@example.com",
        password="A-strong-test-password-2026",
    )
    business = Business.objects.create(
        owner=owner,
        name="Lake Adventures",
        slug="lake-adventures",
        category=Business.Category.EXPERIENCE,
        status=Business.ReviewStatus.APPROVED,
    )
    location = BusinessLocation.objects.create(
        business=business,
        district=district,
        name="Cape Maclear Trips",
        slug="cape-maclear-trips",
        address="Cape Maclear, Mangochi",
        is_published=True,
    )
    ExperienceProfile.objects.create(
        location=location,
        experience_type=ExperienceProfile.ExperienceType.WATER,
        duration_minutes=90,
        starting_price="25000.00",
        price_currency="MWK",
    )

    response = APIClient().get(
        "/api/v1/catalog/experiences/?region=southern-region&type=water"
    )
    assert response.status_code == 200
    assert response.data["count"] == 1
    assert response.data["results"][0]["duration_minutes"] == 90


@pytest.mark.django_db
def test_experience_endpoint_hides_unapproved_business(public_catalog):
    _, district, _, _, _ = public_catalog
    owner = User.objects.create_user(
        email="pending-experience@example.com",
        password="A-strong-test-password-2026",
    )
    business = Business.objects.create(
        owner=owner,
        name="Pending Trips",
        slug="pending-trips",
        category=Business.Category.EXPERIENCE,
        status=Business.ReviewStatus.PENDING,
    )
    location = BusinessLocation.objects.create(
        business=business,
        district=district,
        name="Pending Branch",
        slug="pending-branch",
        address="Mangochi",
        is_published=True,
    )
    ExperienceProfile.objects.create(
        location=location,
        experience_type=ExperienceProfile.ExperienceType.CULTURAL,
    )

    response = APIClient().get("/api/v1/catalog/experiences/")
    assert response.status_code == 200
    assert response.data["count"] == 0
