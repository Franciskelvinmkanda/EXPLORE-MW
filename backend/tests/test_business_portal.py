import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from apps.catalog.models import Business,Branch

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

@pytest.mark.django_db
def test_public_business_profile_hides_private_branches():
    business=Business.objects.create(name='Public Lodge',slug='public-lodge',category='accommodation',status=Business.Status.APPROVED)
    Branch.objects.create(business=business,name='Public branch',is_public=True)
    Branch.objects.create(business=business,name='Private branch',is_public=False)
    response=APIClient().get('/api/v1/providers/public-lodge/')
    assert response.status_code==200
    assert len(response.data['branches'])==1
    assert response.data['branches'][0]['name']=='Public branch'

@pytest.mark.django_db
def test_business_owner_can_edit_and_delete_their_branch():
    user=get_user_model().objects.create_user(username='branch-owner@example.com',email='branch-owner@example.com',password='Strong-Password-908!')
    business=Business.objects.create(name='Branch Lodge',slug='branch-lodge',category='accommodation')
    from apps.catalog.models import BusinessMember,Branch
    BusinessMember.objects.create(business=business,user=user,role=BusinessMember.Role.OWNER)
    branch=Branch.objects.create(business=business,name='Old name',locality='Mangochi')
    client=APIClient(); client.force_authenticate(user=user)
    url=f'/api/v1/businesses/{business.id}/branches/{branch.id}/'
    updated=client.patch(url,{'name':'Updated name','locality':'Cape Maclear'},format='json')
    assert updated.status_code==200
    assert updated.data['name']=='Updated name'
    assert updated.data['locality']=='Cape Maclear'
    deleted=client.delete(url)
    assert deleted.status_code==204
@pytest.mark.django_db
def test_business_owner_cannot_edit_another_business_branch():
    owner=get_user_model().objects.create_user(username='owner-one@example.com',email='owner-one@example.com',password='Strong-Password-908!')
    other=get_user_model().objects.create_user(username='owner-two@example.com',email='owner-two@example.com',password='Strong-Password-908!')
    business=Business.objects.create(name='Private Lodge',slug='private-lodge',category='accommodation')
    from apps.catalog.models import BusinessMember,Branch
    BusinessMember.objects.create(business=business,user=owner,role=BusinessMember.Role.OWNER)
    branch=Branch.objects.create(business=business,name='Private branch',locality='Mangochi')
    client=APIClient(); client.force_authenticate(user=other)
    response=client.patch(f'/api/v1/businesses/{business.id}/branches/{branch.id}/',{'name':'Not allowed'},format='json')
    assert response.status_code==404
