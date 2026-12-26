# EXPLORE MW Django API

## Local development

Start PostgreSQL from the repository root:

```bash
docker compose up -d db
```

Create and activate a virtual environment, then install the development dependencies:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements/dev.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver
```

Run checks and tests:

```bash
python manage.py check
python manage.py makemigrations --check --dry-run
pytest
ruff check --select F .
```

For CI only, `DJANGO_TEST_SQLITE=true` selects SQLite. Production and normal development use PostgreSQL.

## API capabilities

- Session-based authentication with CSRF protection: `/api/v1/auth/`
- Public catalogue, destinations, businesses, accommodation, experiences and editorial guides: `/api/v1/catalog/`
- Guest and account trip planning: `/api/v1/trips/`
- Public business enquiries: `/api/v1/enquiries/`
- Owner enquiry inbox: `/api/v1/businesses/{business_id}/enquiries/`

Guest trip access tokens are returned only once at creation, stored hashed in the database, and expire after 30 days. The browser must retain the token to reopen the guest itinerary. Signing in can claim a guest trip using the claim endpoint.

Enquiries require explicit privacy consent and are scheduled for deletion after 90 days. Run `python manage.py purge_expired_enquiries` regularly as a scheduled task.

## Production configuration

Production requires `DJANGO_SECRET_KEY`, `DATABASE_URL`, `DJANGO_ALLOWED_HOSTS` and `DJANGO_CSRF_TRUSTED_ORIGINS`. Never commit real values. The container uses Gunicorn and WhiteNoise. Run `python manage.py migrate --noinput` as the backend host release/pre-deploy command before serving traffic.

The API uses Django sessions with HttpOnly session cookies and CSRF protection. The frontend obtains a CSRF token from `/api/v1/auth/csrf/` before unsafe requests. Credentialed CORS must use explicit origins and must never use a wildcard.
