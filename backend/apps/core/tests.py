import pytest
from django.urls import reverse


@pytest.mark.django_db
def test_health_endpoint_returns_ok(client):
    response = client.get(reverse("health"))
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "explore-mw-api"}


@pytest.mark.django_db
def test_csrf_bootstrap_sets_cookie_and_returns_token(client):
    response = client.get(reverse("csrf-token"))
    assert response.status_code == 200
    assert response.json()["csrfToken"]
    assert "exploremw_csrftoken" in response.cookies
