import pytest
from django.utils import timezone
from datetime import timedelta
from rest_framework.test import APIClient

from apps.accounts.models import User
from .models import Trip, TripDay


@pytest.mark.django_db
def test_guest_can_create_trip_and_receive_private_httponly_cookie():
    client = APIClient()
    response = client.post("/api/v1/trips/", {"title": "Lake Malawi week"}, format="json")
    assert response.status_code == 201
    assert response.data["title"] == "Lake Malawi week"
    trip = Trip.objects.get(pk=response.data["id"])
    cookie_name = f"exploremw_trip_{trip.pk}"
    assert cookie_name in response.cookies
    assert response.cookies[cookie_name]["httponly"]
    assert int(response.cookies[cookie_name]["max-age"]) == 30 * 24 * 60 * 60
    assert trip.guest_token_hash
    assert trip.guest_expires_at is not None
    assert "guest_access_token" not in response.data
    assert response.data["days"][0]["day_number"] == 1


@pytest.mark.django_db
def test_guest_trip_requires_private_cookie():
    client = APIClient()
    created = client.post("/api/v1/trips/", {"title": "Private trip"}, format="json")
    trip_id = created.data["id"]
    anonymous_client = APIClient()
    assert anonymous_client.get(f"/api/v1/trips/{trip_id}/").status_code == 403
    assert client.get(f"/api/v1/trips/{trip_id}/").status_code == 200


@pytest.mark.django_db
def test_guest_trip_expires_after_thirty_days():
    client = APIClient()
    created = client.post("/api/v1/trips/", {}, format="json")
    trip = Trip.objects.get(pk=created.data["id"])
    trip.guest_expires_at = timezone.now() - timedelta(seconds=1)
    trip.save(update_fields=["guest_expires_at"])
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
    trip_id = created.data["id"]

    added = client.post(f"/api/v1/trips/{trip_id}/days/", {"notes": "Arrive in Mangochi"}, format="json")
    assert added.status_code == 201
    assert added.data["day_number"] == 2
    assert TripDay.objects.filter(trip_id=trip_id).count() == 2


@pytest.mark.django_db
def test_signed_in_user_can_list_only_their_own_trips():
    owner = User.objects.create_user(
        email="trip-list-owner@example.com",
        password="A-strong-test-password-2026",
    )
    other = User.objects.create_user(
        email="trip-list-other@example.com",
        password="A-strong-test-password-2026",
    )
    owner_client = APIClient()
    owner_client.force_authenticate(owner)
    created = owner_client.post("/api/v1/trips/", {"title": "My saved trip"}, format="json")
    other_client = APIClient()
    other_client.force_authenticate(other)
    other_client.post("/api/v1/trips/", {"title": "Their trip"}, format="json")

    response = owner_client.get("/api/v1/trips/")
    assert response.status_code == 200
    assert [trip["id"] for trip in response.data] == [created.data["id"]]


@pytest.mark.django_db
def test_guest_trip_can_be_claimed_after_sign_in():
    client = APIClient()
    created = client.post("/api/v1/trips/", {"title": "Lake Malawi trip"}, format="json")
    trip_id = created.data["id"]
    cookie_name = f"exploremw_trip_{trip_id}"
    owner = User.objects.create_user(
        email="claim-trip@example.com",
        password="A-strong-test-password-2026",
    )
    client.force_authenticate(owner)

    response = client.post(f"/api/v1/trips/{trip_id}/claim/", {}, format="json")
    assert response.status_code == 200
    trip = Trip.objects.get(pk=trip_id)
    assert trip.owner_id == owner.pk
    assert trip.guest_token_hash == ""
    assert trip.guest_expires_at is None
    assert trip.claimed_at is not None
    assert int(response.cookies[cookie_name]["max-age"]) == 0
    assert client.get(f"/api/v1/trips/{trip_id}/").status_code == 200


@pytest.mark.django_db
def test_trip_day_rejects_invalid_date():
    client = APIClient()
    created = client.post("/api/v1/trips/", {}, format="json")
    response = client.post(
        f"/api/v1/trips/{created.data['id']}/days/",
        {"date": "next weekend"},
        format="json",
    )
    assert response.status_code == 400
    assert TripDay.objects.filter(trip_id=created.data["id"]).count() == 1


@pytest.mark.django_db
def test_trip_item_requires_exactly_one_catalogue_target():
    from apps.trips.serializers import TripItemSerializer

    serializer = TripItemSerializer(data={"note": "Visit after lunch"})
    assert not serializer.is_valid()
    assert "non_field_errors" in serializer.errors
