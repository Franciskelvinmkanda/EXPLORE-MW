import pytest
from rest_framework.test import APIClient
from apps.catalog.models import Destination, Region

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
