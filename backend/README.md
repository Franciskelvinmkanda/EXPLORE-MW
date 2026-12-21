# EXPLORE MW Backend

Django REST Framework backend foundation. This is an early scaffold, not a production-ready API.

## Requirements
- Python 3.12
- Docker and Docker Compose
- PostgreSQL (or the provided local Compose service)

## Local setup

From the repository root:

1. Start PostgreSQL: docker compose up -d db
2. Create and activate a virtual environment: python -m venv .venv
3. Install development dependencies: pip install -r backend/requirements/dev.txt
4. Copy backend/.env.example to backend/.env and export the values in your shell before starting Django.
5. Run initial migrations: cd backend && python manage.py migrate
6. Create a local admin user: python manage.py createsuperuser
7. Start the API: python manage.py runserver

The API health check is available at /api/v1/health/. The CSRF bootstrap endpoint is /api/v1/auth/csrf/.

## Tests and checks

From the backend directory:
- pytest
- python manage.py check
- ruff check .

## Important
- The custom email-based user model is part of the first migration. Do not change AUTH_USER_MODEL after initial migrations.
- Do not commit .env files or real credentials.
- Development settings are not suitable for production.
- Guest trip, branch, enquiry and content models are not implemented yet. Their approved design is documented under docs/architecture and docs/api.
- Do not expose the API publicly until authentication, object permissions, rate limiting, privacy controls and production settings have been reviewed.
