import pytest

@pytest.mark.django_db
def test_health_endpoint_returns_service_and_database_status(client):
    response = client.get('/api/v1/health/')
    assert response.status_code == 200
    assert response.json() == {'status': 'ok', 'service': 'explore-mw-api', 'version': 'v1', 'database': 'ok'}
