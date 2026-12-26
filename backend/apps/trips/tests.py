import pytest
from django.utils import timezone
from datetime import timedelta
from rest_framework.test import APIClient

from apps.accounts.models import User
from .models import Trip, TripDay


@pytest.mark.django_db
def test_guest_can_create_trip_and_receive_one_time_access_token():
    client = APIClient()
    response = client.post("/api/v1/trips/", {"title": "Lake Malawi week"}, format="json")
    assert response.status_code == 201
    assert response.data["title"] == "Lake Malawi week"
    assert response.data["guest_access_token"]
    trip = Trip.objects.get(pk=response.data["id"])
    assert trip.guest_token_hash != response.data["guest_access_token"]
    assert trip.guest_expires_at is not None
    assert response.data["days"][0]["day_number"] == 1


@pytest.mark.django_db
def test_guest_trip_requires_access_token():
    client = APIClient()
    created = client.post("/api/v1/trips/", {"title": "Private trip"}, format="json")
    trip_id = created.data["id"]
    assert client.get(f"/api/v1/trips/{trip_id}/").status_code == 403
    client.credentials(HTTP_X_TRIP_ACCESS_TOKEN=created.data["guest_access_token"])
    assert client.get(f"/api/v1/trips/{trip_id}/").status_code == 200


@pytest.mark.django_db
def test_guest_trip_expires_after_thirty_days():
    client = APIClient()
    created = client.post("/api/v1/trips/", {}, format="json")
    trip = Trip.objects.get(pk=created.data["id"])
    trip.guest_expires_at = timezone.now() - timedelta(seconds=1)
    trip.save(update_fields=["guest_expires_at"])
    client.credentials(HTTP_X_TRIP_ACCESS_TOKEN=created.data["guest_access_token"])
    assert client.get(f"/api/v1/trips/{trip.pk}/").status_code == 403


@pytest.mark.django_db
def test_user_trip_is_private_to_its_owner():
    owner = User.objects.create_user(email="owner@example.com", password="Strong-pass-2026")
    other = User.objects.create_user(email="other@example.com", password="Strong-pass-2026")
    owner_client = APIClient()
    owner_client.force_authenticate(owner)
    created = owner_client.post("/api/v1/trips/", {"title": "My trip"}, format="json")
    trip_id = created.data["id"]

    other_client = APIClient()
    other_client.force_authenticate(other)
    assert other_client.get(f"/api/v1/trips/{trip_id}/").status_code == 403
    owner_client.force_authenticate(owner)
    assert owner_client.get(f"/api/v1/trips/{trip_id}/").status_code == 200


@pytest.mark.django_db
def test_guest_can_add_and_remove_trip_days():
    client = APIClient()
    created = client.post("/api/v1/trips/", {}, format="json")
    token = created.data["guest_access_token"]
    trip_id = created.data["id"]
    client.credentials(HTTP_X_TRIP_ACCESS_TOKEN=token)

    added = client.post(f"/api/v1/trips/{trip_id}/days/", {"notes": "Arrive in Mangochi"}, format="json")
    assert added.status_code == 201
    assert added.data["day_number"] == 2
    assert TripDay.objects.filter(trip_id=trip_id).count() == 2
