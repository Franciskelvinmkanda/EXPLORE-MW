# Django API

Run PostgreSQL with `docker compose up -d db` from the repository root. Create a virtual environment, install `requirements.txt`, copy `.env.example` to `.env`, then run `python manage.py migrate --run-syncdb` and `python manage.py runserver`.

The API uses Django sessions with HttpOnly session cookies and CSRF protection. The frontend obtains a CSRF token from `/api/v1/auth/csrf/` before unsafe requests. Configure exact frontend origins in `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS`; credentialed CORS must never use wildcard origins.

Production requires `DJANGO_SECRET_KEY`, `DATABASE_URL`, `DJANGO_DEBUG=false`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS`. Never commit real values.
