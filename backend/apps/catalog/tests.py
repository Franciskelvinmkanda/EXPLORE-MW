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



@pytest.mark.django_db
@pytest.mark.parametrize(
    ("latitude", "longitude"),
    [
        ("-13.900000", None),
        (None, "34.100000"),
        ("91.000000", "34.100000"),
        ("-13.900000", "181.000000"),
    ],
)
def test_destination_rejects_incomplete_or_out_of_range_coordinates(
    latitude, longitude
):
    from django.core.exceptions import ValidationError

    region = Region.objects.create(name="Central Region", slug="central-region")
    district = District.objects.create(
        region=region,
        name="Salima",
        slug="salima",
    )
    destination = Destination(
        district=district,
        name="Senga Bay",
        slug="senga-bay",
        latitude=latitude,
        longitude=longitude,
    )

    with pytest.raises(ValidationError):
        destination.full_clean()


@pytest.mark.django_db
def test_database_rejects_destination_with_only_one_coordinate():
    region = Region.objects.create(name="Northern Region", slug="northern-region")
    district = District.objects.create(
        region=region,
        name="Nkhata Bay",
        slug="nkhata-bay",
    )

    with pytest.raises(IntegrityError), transaction.atomic():
        Destination.objects.create(
            district=district,
            name="Nkhata Bay Beach",
            slug="nkhata-bay-beach",
            latitude="-11.600000",
        )


@pytest.mark.django_db
def test_business_image_requires_rights_evidence_before_approval():
    from django.core.exceptions import ValidationError

    from .models import BusinessImage

    owner = User.objects.create_user(
        email="image-owner@example.com",
        password="A-strong-test-password-2026",
    )
    business = Business.objects.create(
        owner=owner,
        name="Island Lodge",
        slug="island-lodge",
        category=Business.Category.ACCOMMODATION,
    )
    image = BusinessImage(
        business=business,
        image_url="https://images.example.com/lodge.jpg",
        rights_basis=BusinessImage.RightsBasis.WRITTEN_PERMISSION,
        alt_text="Aerial view of the island lodge",
        is_approved=True,
    )

    with pytest.raises(ValidationError):
        image.full_clean()


@pytest.mark.django_db
def test_business_image_accepts_documented_creative_commons_rights():
    from .models import BusinessImage

    owner = User.objects.create_user(
        email="image-owner-cc@example.com",
        password="A-strong-test-password-2026",
    )
    business = Business.objects.create(
        owner=owner,
        name="Highland Lodge",
        slug="highland-lodge",
        category=Business.Category.ACCOMMODATION,
    )
    image = BusinessImage(
        business=business,
        image_url="https://images.example.com/highland.jpg",
        source_url="https://commons.wikimedia.org/wiki/File:Highland.jpg",
        creator="A. Photographer",
        rights_basis=BusinessImage.RightsBasis.CREATIVE_COMMONS,
        license_name="CC BY-SA 4.0",
        license_url="https://creativecommons.org/licenses/by-sa/4.0/",
        attribution_text="A. Photographer, CC BY-SA 4.0",
        alt_text="Highland lodge beside a forest",
        is_approved=True,
    )

    image.full_clean()
    image.save()
    assert business.images.get().is_approved is True
