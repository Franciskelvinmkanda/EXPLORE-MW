# EXPLORE MW

**Discover Malawi. Experience more.**

EXPLORE MW is a Malawi-first tourism discovery, travel-planning and experiences platform. It helps domestic and international travellers discover destinations, find places to stay and things to do, plan trips, and connect with tourism providers. The long-term ambition is to expand into other African markets after establishing a trusted product in Malawi.

## Product principles

- Traveller usefulness comes before feature volume.
- Information must be accurate, sourced and kept current. No fabricated destinations, ratings, prices, reviews or availability.
- Free basic business listings support broad participation.
- Premium placement must be transparent and must not imply verification.
- External booking providers remain the booking source of truth.
- Mobile performance and accessibility are core requirements.
- AI assists the team; humans approve product decisions and production releases.

## Current MVP implementation

The implementation is on the `implementation/platform` branch. It includes:

- React and TypeScript visitor experience with responsive homepage, Explore, destination details, accommodation, experiences and editorial guides.
- Interactive Malawi district map using GeoJSON boundaries and verified destination coordinates.
- Category-aware discovery themes and editorial destination layouts.
- Guest and account trip planning, including private HttpOnly guest-trip cookies and claiming a guest itinerary after sign-in.
- Email-based account registration and session authentication with CSRF protection.
- Tourism business submissions, multiple branches, owner portal and external booking links.
- Privacy-consented business enquiries, an owner inbox and 90-day retention cleanup.
- Django REST Framework API, PostgreSQL migrations, admin moderation and published-only public catalogue endpoints.

Public reviews and platform-native bookings/payments remain deferred. Listings must be reviewed and published before they appear publicly.

## Local development

### Frontend

```bash
npm install
npm run dev
npm test
npm run build
```

### Backend

See [Backend Setup](backend/README.md).

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements/dev.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver
```

The backend uses PostgreSQL for normal development and production. CI selects SQLite explicitly for fast isolated tests.

## Deployment architecture

- Cloudflare Worker with Static Assets serves the frontend and proxies same-origin `/api/*` requests.
- Django runs as a separate Python container service.
- PostgreSQL is hosted separately; the project has an existing Neon database.
- The Worker requires an explicit `API_ORIGIN` environment variable. It returns HTTP 503 for API requests until a backend origin is configured; it does not contain a guessed provider URL.
- The homepage hero requires the selected, licensed Lake Malawi photograph at `frontend/public/images/lake-malawi-hero.jpg`, configured through `VITE_HERO_IMAGE_URL`.

See [Deployment Guide](docs/deployment/DEPLOYMENT.md) before configuring production resources.

## Factory documentation

- [Factory Handbook](docs/FACTORY-HANDBOOK.md)
- [Operating Model](docs/OPERATING-MODEL.md)
- [AI Toolchain](docs/AI-TOOLCHAIN.md)
- [Decision Log](docs/DECISION-LOG.md)
- [Reference Library](docs/REFERENCE-LIBRARY.md)
- [MVP Page Inventory and User Journeys](docs/product/MVP-PAGE-INVENTORY.md)
- [Backend Architecture](docs/architecture/BACKEND-ARCHITECTURE.md)
- [Database Schema](docs/architecture/DATABASE-SCHEMA.md)
- [API Contract](docs/api/API-CONTRACT.md)
- [Backend Decisions and Setup](docs/architecture/BACKEND-DECISIONS-AND-SETUP.md)
- [Deployment Guide](docs/deployment/DEPLOYMENT.md)

Google AI Studio Build mode may generate React and Node.js prototypes. Those prototypes must not silently replace the Django backend architecture. This repository remains the source of truth for approved product and engineering decisions.
