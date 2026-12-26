# EXPLORE MW deployment

Deployment is intentionally split into two services:

1. The React site and same-origin API proxy run on a Cloudflare Worker with Static Assets.
2. Django and PostgreSQL run on a conventional Python container host. Django is not deployed inside a Cloudflare Worker.

## Backend service

Build from the repository's `backend/` directory using `backend/Dockerfile`.

Before the service accepts traffic, run this release command:

```bash
python manage.py migrate --noinput
```

Required environment variables:

- `DJANGO_SETTINGS_MODULE=config.settings.production`
- `DJANGO_SECRET_KEY`: a unique, random production secret
- `DATABASE_URL`: PostgreSQL connection URL
- `DJANGO_ALLOWED_HOSTS`: the backend service hostname
- `DJANGO_CSRF_TRUSTED_ORIGINS`: the public EXPLORE MW site origin, including `https://`
- `PORT`: supplied by the hosting platform, normally 8000

Use HTTPS for the backend origin. The application uses secure session and CSRF cookies in production. Do not use wildcard trusted origins.

## Cloudflare Worker

The homepage hero uses the selected Lake Malawi photograph. Place the licensed original at `frontend/public/images/lake-malawi-hero.jpg` and set `VITE_HERO_IMAGE_URL=/images/lake-malawi-hero.jpg` at build time. Do not substitute an unlicensed stock image.

Build the frontend and deploy the Worker from the repository root:

```bash
npm install
npm run build
npx wrangler deploy
```

Set the Worker environment variable `API_ORIGIN` to the backend's HTTPS origin (origin only, without `/api/v1`). The Worker forwards `/api/*` requests to that origin and serves all other paths from the static frontend assets.

The repository deliberately has no default API origin. If `API_ORIGIN` is missing, the Worker returns HTTP 503 for API calls rather than forwarding private user data to an unverified host.

## Pre-deployment verification

- Configure the backend service and managed PostgreSQL database.
- Set backend secrets and exact host/origin values.
- Set the Cloudflare Worker `API_ORIGIN` variable.
- Run the GitHub Actions frontend tests/build, backend checks/tests/lint, and Worker dry-run.
- Confirm the backend health endpoint and the public API through the Worker.
- Confirm login, logout, CSRF, guest-trip cookies, trip claiming, business submissions and enquiry inbox access in a production-like environment.

Do not deploy the Worker before its backend origin is configured. Do not run migrations against a production database until that database and its backups are ready.
