import pytest
from rest_framework.test import APIClient
from apps.catalog.models import Destination,Region

@pytest.mark.django_db
def test_guest_can_create_trip_and_retrieve_it_with_secret_token():
    client=APIClient(); created=client.post('/api/v1/trips/',{'title':'Lake Malawi weekend'},format='json')
    assert created.status_code==201
    token=created.data['guest_access_token']; trip_id=created.data['id']
    assert client.get(f'/api/v1/trips/{trip_id}/').status_code==403
    response=client.get(f'/api/v1/trips/{trip_id}/',HTTP_X_TRIP_ACCESS_TOKEN=token)
    assert response.status_code==200
    assert response.data['title']=='Lake Malawi weekend'

@pytest.mark.django_db
def test_guest_can_add_published_destination_to_trip_day():
    client=APIClient(); created=client.post('/api/v1/trips/',{'title':'Weekend'},format='json')
    token=created.data['guest_access_token']; trip_id=created.data['id']
    region=Region.objects.create(name='Southern Region',slug='southern-region')
    destination=Destination.objects.create(name='Published place',slug='published-place',region=region,is_published=True)
    response=client.post(f'/api/v1/trips/{trip_id}/items/',{'day_number':1,'destination':str(destination.id)},format='json',HTTP_X_TRIP_ACCESS_TOKEN=token)
    assert response.status_code==201
    detail=client.get(f'/api/v1/trips/{trip_id}/',HTTP_X_TRIP_ACCESS_TOKEN=token)
    assert detail.data['days'][0]['items'][0]['destination_name']=='Published place'

@pytest.mark.django_db
def test_guest_cannot_add_unpublished_destination_to_trip():
    client=APIClient(); created=client.post('/api/v1/trips/',{'title':'Trip'},format='json')
    token=created.data['guest_access_token']; trip_id=created.data['id']
    region=Region.objects.create(name='Northern Region',slug='northern-region')
    destination=Destination.objects.create(name='Draft place',slug='draft-place',region=region,is_published=False)
    response=client.post(f'/api/v1/trips/{trip_id}/items/',{'day_number':1,'destination':str(destination.id)},format='json',HTTP_X_TRIP_ACCESS_TOKEN=token)
    assert response.status_code==400

@pytest.mark.django_db
def test_guest_can_add_a_second_itinerary_day():
    client=APIClient(); created=client.post('/api/v1/trips/',{'title':'Two days'},format='json')
    token=created.data['guest_access_token']; trip_id=created.data['id']
    response=client.post(f'/api/v1/trips/{trip_id}/days/',{},format='json',HTTP_X_TRIP_ACCESS_TOKEN=token)
    assert response.status_code==201
    assert response.data['day_number']==2

@pytest.mark.django_db
def test_guest_can_add_published_experience_and_accommodation_to_trip():
    from apps.catalog.models import Business, Branch, Experience, Accommodation
    client=APIClient()
    created=client.post('/api/v1/trips/',{'title':'Lake weekend'},format='json')
    token=created.data['guest_access_token']; trip_id=created.data['id']
    business=Business.objects.create(name='Lake Lodge',slug='lake-lodge',category='accommodation',status=Business.Status.APPROVED)
    branch=Branch.objects.create(business=business,name='Main lodge',locality='Mangochi',is_public=True)
    experience=Experience.objects.create(branch=branch,title='Sunset cruise',slug='sunset-cruise',kind='boat',is_published=True)
    stay=Accommodation.objects.create(branch=branch,kind=Accommodation.Kind.LODGE)
    experience_response=client.post(f'/api/v1/trips/{trip_id}/items/',{'day_number':1,'experience':experience.pk},format='json',HTTP_X_TRIP_ACCESS_TOKEN=token)
    stay_response=client.post(f'/api/v1/trips/{trip_id}/items/',{'day_number':1,'accommodation':stay.pk},format='json',HTTP_X_TRIP_ACCESS_TOKEN=token)
    assert experience_response.status_code==201
    assert experience_response.data['experience_title']=='Sunset cruise'
    assert stay_response.status_code==201
    assert stay_response.data['accommodation_name']=='Lake Lodge'
