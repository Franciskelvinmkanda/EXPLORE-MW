import json

import pytest
from django.test import Client
from django.urls import reverse

from .models import User


@pytest.fixture
def account(db):
    return User.objects.create_user(
        email="traveller@example.com",
        password="A-strong-test-password-2026",
        first_name="Amina",
        last_name="Example",
    )


def csrf_client():
    client = Client(enforce_csrf_checks=True)
    client.get(reverse("csrf-token"))
    return client


@pytest.mark.django_db
def test_login_requires_csrf(account):
    client = Client(enforce_csrf_checks=True)
    response = client.post(
        reverse("auth-login"),
        data=json.dumps({"email": account.email, "password": "A-strong-test-password-2026"}),
        content_type="application/json",
    )
    assert response.status_code == 403


@pytest.mark.django_db
def test_login_creates_session_and_me_returns_profile(account):
    client = csrf_client()
    csrf_token = client.cookies["exploremw_csrftoken"].value
    response = client.post(
        reverse("auth-login"),
        data=json.dumps({"email": account.email, "password": "A-strong-test-password-2026"}),
        content_type="application/json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )

    assert response.status_code == 200
    assert response.json()["user"]["email"] == account.email
    assert "exploremw_session" in response.cookies

    profile = client.get(reverse("auth-me"))
    assert profile.status_code == 200
    assert profile.json()["user"]["first_name"] == "Amina"


@pytest.mark.django_db
def test_login_uses_generic_invalid_credentials_error(account):
    client = csrf_client()
    csrf_token = client.cookies["exploremw_csrftoken"].value
    response = client.post(
        reverse("auth-login"),
        data=json.dumps({"email": account.email, "password": "wrong-password"}),
        content_type="application/json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "invalid_credentials"
    assert "traveller@example.com" not in response.content.decode()


@pytest.mark.django_db
def test_profile_patch_only_allows_name_fields(account):
    client = csrf_client()
    csrf_token = client.cookies["exploremw_csrftoken"].value
    client.post(
        reverse("auth-login"),
        data=json.dumps({"email": account.email, "password": "A-strong-test-password-2026"}),
        content_type="application/json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )

    response = client.patch(
        reverse("auth-me"),
        data=json.dumps({"first_name": "  Amina Rose  "}),
        content_type="application/json",
        HTTP_X_CSRFTOKEN=client.cookies["exploremw_csrftoken"].value,
    )
    assert response.status_code == 200
    assert response.json()["user"]["first_name"] == "Amina Rose"

    forbidden = client.patch(
        reverse("auth-me"),
        data=json.dumps({"email": "other@example.com"}),
        content_type="application/json",
        HTTP_X_CSRFTOKEN=client.cookies["exploremw_csrftoken"].value,
    )
    assert forbidden.status_code == 400
    account.refresh_from_db()
    assert account.email == "traveller@example.com"


@pytest.mark.django_db
def test_logout_invalidates_session(account):
    client = csrf_client()
    csrf_token = client.cookies["exploremw_csrftoken"].value
    client.post(
        reverse("auth-login"),
        data=json.dumps({"email": account.email, "password": "A-strong-test-password-2026"}),
        content_type="application/json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )

    response = client.post(
        reverse("auth-logout"),
        HTTP_X_CSRFTOKEN=client.cookies["exploremw_csrftoken"].value,
    )
    assert response.status_code == 204
    assert client.get(reverse("auth-me")).status_code == 401


@pytest.mark.django_db
def test_registration_creates_account_and_authenticated_session():
    client = csrf_client()
    csrf_token = client.cookies["exploremw_csrftoken"].value
    response = client.post(
        reverse("auth-register"),
        data=json.dumps({
            "email": "new-traveller@example.com",
            "password": "Strong-unique-password-2026",
        }),
        content_type="application/json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )
    assert response.status_code == 201
    assert response.json()["user"]["email"] == "new-traveller@example.com"
    assert "exploremw_session" in response.cookies
    assert client.get(reverse("auth-me")).status_code == 200


@pytest.mark.django_db
def test_registration_rejects_duplicate_email(account):
    client = csrf_client()
    csrf_token = client.cookies["exploremw_csrftoken"].value
    response = client.post(
        reverse("auth-register"),
        data=json.dumps({
            "email": account.email,
            "password": "Strong-unique-password-2026",
        }),
        content_type="application/json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "email_unavailable"
