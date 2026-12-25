import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

@pytest.mark.django_db
def test_business_application_creates_owner_membership_and_branch():
    user=get_user_model().objects.create_user(username='owner@example.com',email='owner@example.com',password='Strong-Password-908!')
    client=APIClient(); client.force_authenticate(user=user)
    response=client.post('/api/v1/businesses/',{'name':'Example Lodge','slug':'example-lodge','category':'accommodation','branch':{'locality':'Mangochi','phone':'+265000000000'}},format='json')
    assert response.status_code==201
    assert response.data['status']=='submitted'
    businesses=client.get('/api/v1/businesses/me/')
    assert businesses.status_code==200
    assert len(businesses.data)==1
    assert len(businesses.data[0]['branches'])==1
