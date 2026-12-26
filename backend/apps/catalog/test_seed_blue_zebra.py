import pytest
from django.core.management import call_command

from apps.accounts.models import User
from apps.catalog.models import (
    AccommodationProfile,
    Business,
    BusinessLocation,
    Destination,
    DestinationSource,
)


@pytest.mark.django_db
def test_seed_command_publishes_blue_zebra_with_sourced_access_information():
    call_command("seed_blue_zebra_lodge")

    destination = Destination.objects.get(slug="nankoma-island")
    assert destination.status == Destination.PublicationStatus.PUBLISHED
    assert destination.district.region.slug == "central-region"
    assert destination.district.slug == "salima"
    assert destination.access_status == "confirm_before_visit"
    assert "Whistlers Cottage" in destination.access_notes
    assert DestinationSource.objects.filter(
        destination=destination,
        url="https://bluezebra.mw/contact-us/",
    ).exists()

    business = Business.objects.get(slug="blue-zebra-island-lodge")
    assert business.status == Business.ReviewStatus.APPROVED
    assert business.category == Business.Category.ACCOMMODATION
    assert business.website_url == "https://bluezebra.mw/"
    assert business.public_email == "info@bluezebra.mw"
    assert business.public_phone == "+265 992 244 244"

    location = BusinessLocation.objects.get(
        business=business,
        slug="nankoma-island",
    )
    assert location.is_published is True
    assert location.address == (
        "Nankoma Island, Lake Malawi National Park, Central Region, Malawi"
    )
    profile = AccommodationProfile.objects.get(location=location)
    assert profile.accommodation_type == AccommodationProfile.AccommodationType.LODGE
    assert "Kayaking" in profile.amenities
    assert "Snorkelling" in profile.amenities
    assert not profile.room_count
    assert not business.booking_url


@pytest.mark.django_db
def test_seed_command_is_idempotent_and_uses_non_login_catalogue_owner():
    call_command("seed_blue_zebra_lodge")
    call_command("seed_blue_zebra_lodge")

    assert Business.objects.filter(slug="blue-zebra-island-lodge").count() == 1
    assert BusinessLocation.objects.filter(
        business__slug="blue-zebra-island-lodge"
    ).count() == 1
    assert AccommodationProfile.objects.filter(
        location__business__slug="blue-zebra-island-lodge"
    ).count() == 1
    owner = User.objects.get(email="catalog@explore-mw.invalid")
    assert not owner.has_usable_password()
