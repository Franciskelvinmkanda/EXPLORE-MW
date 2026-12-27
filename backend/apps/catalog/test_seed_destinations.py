import pytest
from django.core.management import call_command

from apps.catalog.models import Destination, DestinationImage


@pytest.mark.django_db
def test_seed_command_loads_classified_destinations_across_all_regions():
    call_command("seed_malawi_destinations")
    assert Destination.objects.count() == 44
    assert DestinationImage.objects.count() == 27
    assert DestinationImage.objects.filter(is_approved=True).count() == 27
    assert Destination.objects.filter(destination_type="museum").count() == 7
    assert Destination.objects.filter(
        district__region__slug="northern-region"
    ).count() == 12
    assert Destination.objects.filter(
        district__region__slug="central-region"
    ).count() == 11
    assert Destination.objects.filter(
        district__region__slug="southern-region"
    ).count() == 21
    assert not Destination.objects.exclude(status="draft").exists()
    nankoma = Destination.objects.get(slug="nankoma-island")
    assert nankoma.destination_type == "island"
    assert "Blue Zebra Island Lodge" in nankoma.summary
    assert str(nankoma.latitude) == "-13.902222"
    assert str(nankoma.longitude) == "34.626944"
    assert "Blue-Zebra-Directions-Matundu-Cottage-Collection-Point.pdf" in nankoma.coordinate_source_url
    assert "Matundu Cottage mainland collection point" in nankoma.coordinate_note
    mua = Destination.objects.get(slug="mua-mission")
    assert str(mua.latitude) == "-14.198542"
    assert str(mua.longitude) == "34.525144"
    assert any(source.url == "https://kungoni.org/location-contact.html" for source in mua.sources.all())
    livingstonia = Destination.objects.get(slug="livingstonia")
    assert str(livingstonia.latitude) == "-10.606030"
    assert str(livingstonia.longitude) == "34.107880"
    assert "wider town and mission settlement" in livingstonia.coordinate_note
    bandawe = Destination.objects.get(slug="bandawe-mission-historic-site")
    assert str(bandawe.latitude) == "-11.921180"
    assert str(bandawe.longitude) == "34.171850"
    assert "Old Bandawe Church" in bandawe.coordinate_note
    pcgn_coordinates = {
        "chizumulu-island": ("-12.019722", "34.623611"),
        "likoma-island": ("-12.066111", "34.730556"),
        "mount-mulanje": ("-15.949722", "35.593611"),
        "blantyre": ("-15.786944", "35.013889"),
        "karonga": ("-9.933333", "33.933333"),
        "nkhata-bay": ("-11.608333", "34.298056"),
        "zomba-historic-town": ("-15.385833", "35.318889"),
    }
    for slug, (latitude, longitude) in pcgn_coordinates.items():
        destination = Destination.objects.get(slug=slug)
        assert str(destination.latitude) == latitude
        assert str(destination.longitude) == longitude
        assert "Malawi_Toponymic_Factfile.pdf" in destination.coordinate_source_url
    additional_coordinates = {
        "cape-maclear": ("-14.016670", "34.850000"),
        "liwonde-national-park": ("-15.038520", "35.254220"),
        "nyika-national-park": ("-10.833333", "33.583333"),
    }
    for slug, (latitude, longitude) in additional_coordinates.items():
        destination = Destination.objects.get(slug=slug)
        assert str(destination.latitude) == latitude
        assert str(destination.longitude) == longitude
        assert destination.coordinate_source_url.startswith("https://")
    settlement_coordinates = {
        "chintheche": ("-11.830950", "34.167030"),
        "monkey-bay": ("-14.082390", "34.916520"),
    }
    for slug, (latitude, longitude) in settlement_coordinates.items():
        destination = Destination.objects.get(slug=slug)
        assert str(destination.latitude) == latitude
        assert str(destination.longitude) == longitude
        assert "geonames.org" in destination.coordinate_source_url
    heritage_map_coordinates = {
        "mandala-house-museum": ("-15.792720", "35.011510"),
        "chichiri-museum": ("-15.804080", "35.039480"),
        "st-michael-and-all-angels-church": ("-15.784140", "35.020760"),
        "independence-arch": ("-15.804410", "35.043550"),
        "lake-malawi-museum": ("-14.480000", "35.272360"),
    }
    for slug, (latitude, longitude) in heritage_map_coordinates.items():
        destination = Destination.objects.get(slug=slug)
        assert str(destination.latitude) == latitude
        assert str(destination.longitude) == longitude
        assert "mapcarta.com" in destination.coordinate_source_url
    additional_reserve_and_site_coordinates = {
        "zomba-plateau": ("-15.327150", "35.320940"),
        "majete-wildlife-reserve": ("-15.921500", "34.619400"),
        "vwaza-marsh-wildlife-reserve": ("-11.011300", "33.482210"),
        "senga-bay": ("-13.750000", "34.616670"),
        "dzalanyama-forest-reserve": ("-14.370600", "33.610700"),
        "lengwe-national-park": ("-16.257780", "34.751390"),
        "zomba-war-memorial": ("-15.393800", "35.312020"),
        "nkhotakota-wildlife-reserve": ("-12.872500", "34.035000"),
    }
    for slug, (latitude, longitude) in additional_reserve_and_site_coordinates.items():
        destination = Destination.objects.get(slug=slug)
        assert str(destination.latitude) == latitude
        assert str(destination.longitude) == longitude
        assert destination.coordinate_source_url.startswith("https://")
    assert Destination.objects.filter(latitude__isnull=False).count() == 31
    assert Destination.objects.filter(latitude__isnull=True).count() == 13
    lake_chilwa = Destination.objects.get(slug="lake-chilwa")
    assert str(lake_chilwa.latitude) == "-15.300000"
    assert lake_chilwa.coordinate_source_url == "https://whc.unesco.org/en/tentativelists/6906/"
    assert "not a public access point" in lake_chilwa.access_notes
    chongoni = Destination.objects.get(slug="chongoni-rock-art-area")
    assert str(chongoni.latitude) == "-14.218521"
    assert str(chongoni.longitude) == "34.207074"
    assert chongoni.coordinate_source_url == "https://whc.unesco.org/en/list/476/maps"
    assert chongoni.access_status == "confirm_before_visit"
    assert "127 rock-art sites" in chongoni.access_notes
    assert Destination.objects.get(slug="zomba-war-memorial").access_status == "restricted"
    assert Destination.objects.get(slug="kungoni-centre-of-culture-and-art").opening_hours.startswith("Monday–Saturday 08:00")


@pytest.mark.django_db
def test_seed_command_is_idempotent():
    call_command("seed_malawi_destinations")
    call_command("seed_malawi_destinations")
    assert Destination.objects.count() == 44
    assert DestinationImage.objects.count() == 27
    assert Destination.objects.filter(slug="chichiri-museum").count() == 1
