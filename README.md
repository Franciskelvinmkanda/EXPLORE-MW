# EXPLORE MW

**Discover Malawi. Experience more.**

EXPLORE MW is a Malawi-first tourism discovery, travel-planning and experiences platform. It helps domestic and international travellers discover destinations, find places to stay and things to do, plan trips, and connect with tourism providers. The long-term ambition is to expand into other African markets after establishing a trusted product in Malawi.

## Product principles
- Traveller usefulness comes before feature volume.
- Information must be accurate, sourced and kept current.
- Free basic business listings support broad participation.
- Premium placement must be transparent and must not imply verification.
- External booking providers remain the booking source of truth.
- Mobile performance and accessibility are core requirements.
- AI assists the team; humans approve product decisions and production releases.

## Factory documentation
- [Factory Handbook](docs/FACTORY-HANDBOOK.md)
- [Operating Model](docs/OPERATING-MODEL.md)
- [AI Toolchain](docs/AI-TOOLCHAIN.md)
- [Decision Log](docs/DECISION-LOG.md)
- [Reference Library](docs/REFERENCE-LIBRARY.md)
- [Proposed MVP Page Inventory and User Journeys](docs/product/MVP-PAGE-INVENTORY.md)
- [Proposed Backend Architecture](docs/architecture/BACKEND-ARCHITECTURE.md)
- [Proposed Database Schema](docs/architecture/DATABASE-SCHEMA.md)
- [Proposed API Contract](docs/api/API-CONTRACT.md)
- [Approved Backend Decisions and Setup](docs/architecture/BACKEND-DECISIONS-AND-SETUP.md)
- [Database Schema Decisions](docs/architecture/DATABASE-SCHEMA-DECISIONS.md)
- [API Decisions Addendum](docs/api/API-DECISIONS-ADDENDUM.md)

## Backend foundation
The initial Django REST Framework scaffold is in the `backend/` directory. See [Backend Setup](backend/README.md). The scaffold includes the custom email-based user model, PostgreSQL development service, session/CSRF foundations, health endpoint and initial CI workflow. Domain features are not yet implemented.

- [Backend Decisions and Development Setup](docs/architecture/BACKEND-DECISIONS-AND-SETUP.md)

## Initial technology direction
React frontend; Python, Django and Django REST Framework backend; PostgreSQL; OpenStreetMap with Leaflet; Cloudflare R2 for media, subject to validation.

Google AI Studio Build mode may generate React and Node.js prototypes. Those prototypes must not silently replace the approved Django backend architecture.

This repository is the source of truth for approved product and engineering documentation.
