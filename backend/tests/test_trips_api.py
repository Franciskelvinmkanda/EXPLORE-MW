import pytest
from rest_framework.test import APIClient

@pytest.mark.django_db
def test_guest_can_create_trip_and_retrieve_it_with_secret_token():
    client=APIClient()
    created=client.post('/api/v1/trips/',{'title':'Lake Malawi weekend'},format='json')
    assert created.status_code==201
    token=created.data['guest_access_token']
    trip_id=created.data['id']
    assert client.get(f'/api/v1/trips/{trip_id}/').status_code==403
    response=client.get(f'/api/v1/trips/{trip_id}/',HTTP_X_TRIP_ACCESS_TOKEN=token)
    assert response.status_code==200
    assert response.data['title']=='Lake Malawi weekend'
