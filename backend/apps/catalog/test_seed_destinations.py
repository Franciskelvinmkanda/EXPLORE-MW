import pytest
from django.core.management import call_command

from apps.catalog.models import Destination, DestinationImage


@pytest.mark.django_db
def test_seed_command_loads_classified_destinations_across_all_regions():
    call_command("seed_malawi_destinations")
    assert Destination.objects.count() == 43
    assert DestinationImage.objects.count() == 23
    assert Destination.objects.filter(destination_type="museum").count() == 7
    assert Destination.objects.filter(
        district__region__slug="northern-region"
    ).count() == 12
    assert Destination.objects.filter(
        district__region__slug="central-region"
    ).count() == 10
    assert Destination.objects.filter(
        district__region__slug="southern-region"
    ).count() == 21
    assert not Destination.objects.exclude(status="draft").exists()


@pytest.mark.django_db
def test_seed_command_is_idempotent():
    call_command("seed_malawi_destinations")
    call_command("seed_malawi_destinations")
    assert Destination.objects.count() == 43
    assert DestinationImage.objects.count() == 21
    assert Destination.objects.filter(slug="chichiri-museum").count() == 1
