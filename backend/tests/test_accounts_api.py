import pytest
from rest_framework.test import APIClient

@pytest.mark.django_db
def test_registration_creates_account_and_starts_session():
    client=APIClient()
    response=client.post('/api/v1/auth/register/',{'email':'traveller@example.com','password':'Strong-Password-908!','first_name':'Amina'},format='json')
    assert response.status_code==201
    assert response.data['email']=='traveller@example.com'
    assert client.get('/api/v1/auth/me/').status_code==200

@pytest.mark.django_db
def test_login_uses_generic_invalid_credentials_response():
    client=APIClient()
    response=client.post('/api/v1/auth/login/',{'email':'unknown@example.com','password':'wrong'},format='json')
    assert response.status_code==400
    assert response.data['detail']=='Email or password is incorrect.'
