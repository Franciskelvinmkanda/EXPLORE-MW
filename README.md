# EXPLORE MW

**Discover Malawi. Experience more.**

EXPLORE MW is a Malawi-first destination discovery and trip-planning platform for travellers and tourism businesses.

## Repository structure

- `frontend/`: React, TypeScript, Vite and Leaflet. The frontend consumes the Django API and is deployed as Cloudflare Workers Static Assets.
- `backend/`: Django REST Framework API, PostgreSQL and server-side session authentication.
- `docs/`: product decisions, architecture, API contract and operating handbook.

## Local development

### Frontend

```bash
cd frontend
npm install
npm run dev
npm test
npm run build
```

Copy `frontend/.env.example` to `frontend/.env.local`. Set `VITE_API_BASE_URL` to the local API URL if it is not served on the same origin. Set `VITE_HERO_IMAGE_URL` to the approved EXPLORE MW Lake Malawi hero photograph when the licensed original asset is added.

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Start PostgreSQL from the repository root:

```bash
docker compose up -d db
```

Then run the API:

```bash
cd backend
python manage.py migrate --run-syncdb
python manage.py runserver
pytest
ruff check --select F .
```

The backend defaults to PostgreSQL. Automated tests use SQLite only when `DJANGO_TEST_SQLITE=true` is set. Never use SQLite as the production database.

## API foundation

Base path: `/api/v1/`

- `GET /health/`
- `GET /regions/`, `GET /districts/`
- `GET /destinations/`, `GET /destinations/{slug}/`
- `GET /accommodation/`, `GET /experiences/`
- `GET /guides/`, `GET /guides/{slug}/`, `GET /search/?q=...`
- `POST /auth/register/`, `POST /auth/login/`, `POST /auth/logout/`, `GET /auth/me/`
- `POST /trips/`, `GET|PATCH|DELETE /trips/{id}/`, `POST /trips/{id}/days/`, `POST /trips/{id}/items/`
- `GET|POST /businesses/`, `GET /businesses/me/`, branch and enquiry management endpoints
- `POST /enquiries/`

Public catalogue endpoints return published content only. A trip created without an account receives a one-time access token; the API stores only a password hash of that token. Keep the token private.

## Data integrity

- Do not seed sample listings, invented reviews, prices, opening hours or availability.
- Map pins are returned only for coordinates marked as verified by an editor.
- Accommodation prices are returned only when amount, currency and check date are all present.
- Business listing approval, verification and premium status are independent.
- Branches belong to a business and can be managed by authorised BusinessMember users.
- Booking and availability remain with external providers. EXPLORE MW does not confirm reservations.

## Deployment

### Cloudflare frontend

The root `wrangler.jsonc` serves `frontend/dist` as a single-page application. The manual GitHub Actions workflow `.github/workflows/deploy-cloudflare.yml` builds and deploys the frontend when manually dispatched.

Configure these GitHub repository secrets before deploying:

- `CLOUDFLARE_API_TOKEN`: scoped to the target account and Workers deployment. The account ID is already configured in `wrangler.jsonc`.

Optional repository variables:

- `VITE_API_BASE_URL`: full HTTPS URL to the Django API base path, for example `https://api.example.com/api/v1`.
- `VITE_HERO_IMAGE_URL`: URL of the approved, licensed Lake Malawi hero photograph.

### Django API

Django is not run inside the Cloudflare Worker. The Worker proxies same-origin `/api/*` requests to the Django API host, preserving the session-cookie and CSRF flow. Deploy `backend/` to a Python container host that supports Django and PostgreSQL, then set the Worker `API_ORIGIN` variable to that host. Set `DATABASE_URL`, `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=false`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS`. Configure the frontend and API on the same site/domain family for secure session cookies.

Do not deploy the public frontend until the API origin, CORS/CSRF origins, database and required secrets are configured and the production smoke tests pass.

## Quality gates

Pull requests and implementation pushes are configured to run frontend tests/build and backend tests/lint in GitHub Actions. A green local or CI result must be observed before claiming the build is verified. Do not merge the implementation branch into `main` without explicit approval.

## Current hosted infrastructure setup

The Render API service and Neon PostgreSQL project have been provisioned. The API service is intentionally not live yet because its database URL and production Django secret must be added privately before the first successful runtime deploy.

1. Open the [Render API service settings](https://dashboard.render.com/web/srv-dcnmp2lckfvc73ee507g).
2. Add `DATABASE_URL` using the connection string from the Neon project `explore-mw` (database `exploremw`, role `exploremw_app`). Use the pooled connection string if Neon provides one.
3. Add `DJANGO_SECRET_KEY` using a fresh random secret generated privately. Do not put it in GitHub or this repository.
4. Confirm `DJANGO_DEBUG=false`, `DJANGO_ALLOWED_HOSTS=explore-mw-api.onrender.com`, `CORS_ALLOWED_ORIGINS=https://explore-mw-web.francismkanda01.workers.dev` and `CSRF_TRUSTED_ORIGINS=https://explore-mw-web.francismkanda01.workers.dev` are present.
5. Save the variables and trigger a deploy. Verify `https://explore-mw-api.onrender.com/api/v1/health/` returns HTTP 200 with database status `ok`.
6. In GitHub repository Settings → Secrets and variables → Actions, add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as secrets. The token needs Workers Scripts edit/deploy permission for the connected Cloudflare account.
7. Run the **Deploy EXPLORE MW frontend to Cloudflare Workers** workflow. It deploys to `explore-mw-web.francismkanda01.workers.dev` and proxies `/api/*` to the Render API.

The frontend deployment workflow is manual so it cannot publish a partially configured production site. The API service is also configured with automatic deploys disabled until production secrets are present.

## Malawi map data and attribution

The interactive district layer uses the simplified Malawi ADM2 GeoJSON published by geoBoundaries. Its metadata identifies 28 districts, a 2020 reference year, the National Statistics Office of Malawi and OCHA ROSEA as sources, and CC BY 3.0 IGO licensing. The map displays the required attribution and links to the source. Destination markers are separate platform records and are rendered only when an editor has marked their coordinates as verified. Do not copy coordinates from map centroids into destination records as if they were exact venue locations.

Source metadata: https://www.geoboundaries.org/api/current/gbOpen/MWI/ADM2/
Boundary source: https://www.geoboundaries.org/
