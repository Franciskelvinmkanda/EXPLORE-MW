import pytest
from rest_framework.test import APIClient

from apps.accounts.models import User

from .models import (
    AccommodationProfile,
    Business,
    BusinessLocation,
    Destination,
    DestinationImage,
    DestinationSource,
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
        destination_type=Destination.DestinationType.LAKESHORE,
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
def test_destination_filters_by_region_featured_and_type(public_catalog):
    client = APIClient()
    response = client.get(
        "/api/v1/catalog/destinations/?region=southern-region&featured=true&type=lakeshore"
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


@pytest.mark.django_db
def test_business_owner_can_create_and_update_own_listing():
    owner = User.objects.create_user(
        email="owner-create@example.com",
        password="A-strong-test-password-2026",
    )
    client = APIClient()
    client.force_authenticate(user=owner)

    created = client.post(
        "/api/v1/catalog/my/businesses/",
        {
            "name": "Mulanje Trails",
            "slug": "mulanje-trails",
            "category": "experience",
            "description": "Guided mountain experiences.",
            "public_phone": "+265 888 000 000",
        },
        format="json",
    )
    assert created.status_code == 201
    business_id = created.data["id"]
    business = Business.objects.get(pk=business_id)
    assert business.owner == owner
    assert business.status == Business.ReviewStatus.PENDING

    updated = client.patch(
        f"/api/v1/catalog/my/businesses/{business_id}/",
        {"description": "Guided hikes and nature experiences."},
        format="json",
    )
    assert updated.status_code == 200
    business.refresh_from_db()
    assert business.description == "Guided hikes and nature experiences."


@pytest.mark.django_db
def test_business_owner_cannot_read_another_owners_listing():
    owner = User.objects.create_user(
        email="listing-owner-a@example.com",
        password="A-strong-test-password-2026",
    )
    other_owner = User.objects.create_user(
        email="listing-owner-b@example.com",
        password="A-strong-test-password-2026",
    )
    business = Business.objects.create(
        owner=other_owner,
        name="Other Owner Lodge",
        slug="other-owner-lodge",
        category=Business.Category.ACCOMMODATION,
    )
    client = APIClient()
    client.force_authenticate(user=owner)

    response = client.get(f"/api/v1/catalog/my/businesses/{business.pk}/")
    assert response.status_code == 404


@pytest.mark.django_db
def test_business_owner_cannot_change_review_status():
    owner = User.objects.create_user(
        email="status-owner@example.com",
        password="A-strong-test-password-2026",
    )
    client = APIClient()
    client.force_authenticate(user=owner)

    response = client.post(
        "/api/v1/catalog/my/businesses/",
        {
            "name": "Self Approved Lodge",
            "slug": "self-approved-lodge",
            "category": "accommodation",
            "status": "approved",
        },
        format="json",
    )
    assert response.status_code == 201
    business = Business.objects.get(slug="self-approved-lodge")
    assert business.status == Business.ReviewStatus.PENDING


@pytest.mark.django_db
def test_business_owner_can_create_and_list_own_branches():
    owner = User.objects.create_user(
        email="branch-owner@example.com",
        password="A-strong-test-password-2026",
    )
    business = Business.objects.create(
        owner=owner,
        name="Lake Adventures",
        slug="lake-adventures-owner",
        category=Business.Category.EXPERIENCE,
    )
    client = APIClient()
    client.force_authenticate(user=owner)

    created = client.post(
        "/api/v1/catalog/my/locations/",
        {
            "business": str(business.pk),
            "name": "Cape Maclear Base",
            "slug": "cape-maclear-base",
            "address": "Cape Maclear, Mangochi",
            "is_primary": True,
        },
        format="json",
    )
    assert created.status_code == 201
    assert created.data["business"] == business.pk
    assert created.data["is_primary"] is True
    assert created.data.get("is_published") is None

    listed = client.get("/api/v1/catalog/my/locations/")
    assert listed.status_code == 200
    assert listed.data["count"] == 1


@pytest.mark.django_db
def test_business_owner_cannot_create_branch_for_another_owner():
    owner = User.objects.create_user(
        email="branch-owner-a@example.com",
        password="A-strong-test-password-2026",
    )
    other_owner = User.objects.create_user(
        email="branch-owner-b@example.com",
        password="A-strong-test-password-2026",
    )
    other_business = Business.objects.create(
        owner=other_owner,
        name="Private Lodge",
        slug="private-lodge",
        category=Business.Category.ACCOMMODATION,
    )
    client = APIClient()
    client.force_authenticate(user=owner)

    response = client.post(
        "/api/v1/catalog/my/locations/",
        {
            "business": str(other_business.pk),
            "name": "Unauthorised Branch",
            "slug": "unauthorised-branch",
            "address": "Mangochi",
        },
        format="json",
    )
    assert response.status_code == 400
    assert BusinessLocation.objects.count() == 0


@pytest.mark.django_db
def test_anonymous_user_cannot_access_owner_management_endpoints():
    response = APIClient().get("/api/v1/catalog/my/businesses/")
    assert response.status_code == 403



@pytest.mark.django_db
def test_destination_search_matches_name_summary_and_description(public_catalog):
    _, district, _, _, _ = public_catalog
    Destination.objects.create(
        district=district,
        name="Liwonde National Park",
        slug="liwonde-national-park",
        summary="A wildlife destination.",
        description="Known for safari and river experiences.",
        status=Destination.PublicationStatus.PUBLISHED,
    )

    response = APIClient().get("/api/v1/catalog/destinations/?search=LAKE")

    assert response.status_code == 200
    assert response.data["count"] == 1
    assert response.data["results"][0]["slug"] == "cape-maclear"

    description_response = APIClient().get(
        "/api/v1/catalog/destinations/?search=river"
    )
    assert description_response.status_code == 200
    assert description_response.data["count"] == 1
    assert description_response.data["results"][0]["slug"] == "liwonde-national-park"


@pytest.mark.django_db
def test_destination_search_ignores_whitespace_only_query(public_catalog):
    response = APIClient().get("/api/v1/catalog/destinations/?search=%20%20")

    assert response.status_code == 200
    assert response.data["count"] == 1



@pytest.mark.django_db
def test_destination_detail_includes_sources_and_only_approved_images(public_catalog):
    _, _, destination, _, _ = public_catalog
    DestinationSource.objects.create(
        destination=destination,
        source_type=DestinationSource.SourceType.OFFICIAL_TOURISM,
        title="Lake Malawi National Park",
        publisher="Malawi Tourism",
        url="https://www.malawitourism.com/regions/south-malawi/lake-malawi-national-park/",
    )
    DestinationImage.objects.create(
        destination=destination,
        image_url="https://commons.wikimedia.org/wiki/Special:FilePath/example.jpg",
        source_url="https://commons.wikimedia.org/wiki/File:example.jpg",
        creator="Photographer",
        license_name="CC BY-SA 4.0",
        license_url="https://creativecommons.org/licenses/by-sa/4.0/",
        attribution_text="Photographer, CC BY-SA 4.0",
        alt_text="Lake Malawi at Cape Maclear",
        is_cover=True,
        is_approved=True,
    )
    DestinationImage.objects.create(
        destination=destination,
        image_url="https://images.example.com/unreviewed.jpg",
        source_url="https://commons.wikimedia.org/wiki/File:unreviewed.jpg",
        creator="Photographer",
        license_name="CC BY 4.0",
        license_url="https://creativecommons.org/licenses/by/4.0/",
        attribution_text="Photographer, CC BY 4.0",
        alt_text="Unreviewed image",
        is_approved=False,
    )

    response = APIClient().get(f"/api/v1/catalog/destinations/{destination.pk}/")

    assert response.status_code == 200
    assert len(response.data["sources"]) == 1
    assert response.data["sources"][0]["publisher"] == "Malawi Tourism"
    assert len(response.data["images"]) == 1
    assert response.data["images"][0]["creator"] == "Photographer"
    assert response.data["images"][0]["is_cover"] is True


@pytest.mark.django_db
def test_destination_seed_command_is_idempotent():
    from django.core.management import call_command

    call_command("seed_malawi_destinations")
    first_destinations = Destination.objects.count()
    first_sources = DestinationSource.objects.count()
    first_images = DestinationImage.objects.count()

    call_command("seed_malawi_destinations")

    assert Destination.objects.count() == first_destinations == 44
    assert DestinationSource.objects.count() == first_sources == 103
    assert DestinationImage.objects.count() == first_images == 27
    assert Destination.objects.filter(
        status=Destination.PublicationStatus.DRAFT
    ).count() == 44

    region_counts = {
        region.name: region.districts.values("destinations").count()
        for region in Region.objects.all()
    }
    assert region_counts == {
        "Northern Region": 12,
        "Central Region": 11,
        "Southern Region": 21,
    }
    assert not Destination.objects.exclude(
        status=Destination.PublicationStatus.DRAFT
    ).exists()



@pytest.mark.django_db
def test_expanded_destination_seed_covers_all_regions_and_known_landmarks():
    from django.core.management import call_command

    call_command("seed_malawi_destinations")

    expected = {
        "livingstonia",
        "vwaza-marsh-wildlife-reserve",
        "chintheche",
        "karonga",
        "kasungu-national-park",
        "nkhotakota-wildlife-reserve",
        "chongoni-rock-art-area",
        "senga-bay",
        "dzalanyama-forest-reserve",
        "mua-mission",
        "lengwe-national-park",
        "thyolo-tea-estates",
        "blantyre",
        "lake-chilwa",
        "mangochi-lakeshore",
        "monkey-bay",
    }
    assert expected.issubset(set(Destination.objects.values_list("slug", flat=True)))
    assert set(Region.objects.values_list("name", flat=True)) == {
        "Northern Region",
        "Central Region",
        "Southern Region",
    }


@pytest.mark.django_db
def test_destination_coordinates_require_a_source_url(public_catalog):
    from django.core.exceptions import ValidationError
    _, district, _, _, _ = public_catalog
    destination = Destination(district=district, name="Sourced Point", slug="sourced-point", latitude="-14.218521", longitude="34.207074")
    with pytest.raises(ValidationError):
        destination.full_clean()


@pytest.mark.django_db
def test_destination_coordinates_are_returned_with_provenance(public_catalog):
    _, _district, destination, _, _ = public_catalog
    destination.latitude = "-14.218521"
    destination.longitude = "34.207074"
    destination.coordinate_source_url = "https://whc.unesco.org/en/list/476/maps"
    destination.coordinate_note = "UNESCO property reference point, not an entrance."
    destination.save()
    response = APIClient().get(f"/api/v1/catalog/destinations/{destination.pk}/")
    assert response.status_code == 200
    assert response.data["coordinates_verified"] is True
    assert response.data["coordinate_source_url"] == destination.coordinate_source_url
    assert response.data["coordinate_note"] == destination.coordinate_note


@pytest.mark.django_db
def test_public_travel_guides_only_return_published_content():
    from apps.catalog.models import TravelGuide

    TravelGuide.objects.create(
        title="Draft guide",
        slug="draft-guide",
        body="Not ready for travellers.",
        status=TravelGuide.PublicationStatus.DRAFT,
    )
    TravelGuide.objects.create(
        title="Published guide",
        slug="published-guide",
        body="Reviewed travel information.",
        status=TravelGuide.PublicationStatus.PUBLISHED,
    )

    response = APIClient().get("/api/v1/catalog/guides/")
    assert response.status_code == 200
    assert [item["slug"] for item in response.data["results"]] == ["published-guide"]


@pytest.mark.django_db
def test_business_owner_can_create_listing_with_primary_branch():
    owner = User.objects.create_user(
        email="branch-owner@example.com",
        password="A-strong-test-password-2026",
    )
    client = APIClient()
    client.force_authenticate(user=owner)

    response = client.post(
        "/api/v1/catalog/my/businesses/",
        {
            "name": "Cape Maclear Kayaks",
            "slug": "cape-maclear-kayaks",
            "category": "experience",
            "description": "Kayak hire and guided trips.",
            "branch": {
                "name": "Cape Maclear",
                "slug": "cape-maclear",
                "address": "Cape Maclear, Mangochi",
                "booking_url": "https://example.com/book",
            },
        },
        format="json",
    )
    assert response.status_code == 201
    business = Business.objects.get(pk=response.data["id"])
    branch = BusinessLocation.objects.get(business=business)
    assert business.status == Business.ReviewStatus.PENDING
    assert branch.is_primary is True
    assert branch.booking_url == "https://example.com/book"
