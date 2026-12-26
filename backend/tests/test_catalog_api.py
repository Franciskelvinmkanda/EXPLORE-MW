import pytest
from rest_framework.test import APIClient
from apps.catalog.models import Destination,Region
@pytest.mark.django_db
def test_unpublished_destination_is_not_public():
    region=Region.objects.create(name='Southern Region',slug='southern-region')
    Destination.objects.create(name='Hidden place',slug='hidden-place',region=region,is_published=False)
    response=APIClient().get('/api/v1/destinations/')
    assert response.status_code==200
    assert response.data==[]
@pytest.mark.django_db
def test_published_destination_is_returned_without_unverified_coordinates():
    region=Region.objects.create(name='Southern Region',slug='southern-region')
    Destination.objects.create(name='Example place',slug='example-place',region=region,is_published=True,latitude=-14.0,longitude=34.0)
    response=APIClient().get('/api/v1/destinations/')
    assert response.status_code==200
    assert response.data[0]['slug']=='example-place'
    assert response.data[0]['latitude'] is None
    assert response.data[0]['longitude'] is None
@pytest.mark.django_db
def test_destination_detail_includes_editorial_travel_information():
    region=Region.objects.create(name='Northern Region',slug='northern-region')
    Destination.objects.create(name='Lake place',slug='lake-place',region=region,is_published=True,best_time_to_visit='May to October',getting_there='Use the main lakeshore road.',facilities='Public parking',entry_fee_notes='Check with the park authority.',accessibility_notes='Steep paths.',gallery_images=[{'url':'https://images.example.org/lake.jpg','alt_text':'Lake shoreline','credit':'Local photographer'}])
    response=APIClient().get('/api/v1/destinations/lake-place/')
    assert response.status_code==200
    assert response.data['best_time_to_visit']=='May to October'
    assert response.data['gallery_images'][0]['credit']=='Local photographer'
