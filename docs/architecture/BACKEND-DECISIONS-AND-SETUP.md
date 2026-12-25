# EXPLORE MW Backend Decisions and Development Setup

**Version:** 0.1  
**Status:** Recommended defaults for Product Owner approval  
**Date:** 2026-12-21  
**Related documents:** [Backend Architecture](../architecture/BACKEND-ARCHITECTURE.md), [Database Schema](../architecture/DATABASE-SCHEMA.md), [API Contract](../api/API-CONTRACT.md)

## 1. Purpose

This document converts open architecture questions into practical MVP recommendations. These are proposals, not approved product decisions. Approval-required items must be confirmed before affected models or workflows are implemented.

## 2. Recommended MVP decisions

| Area | Recommendation | Reason |
|---|---|---|
| Production database | PostgreSQL | Reliable relational data, constraints and search capabilities. |
| Geospatial database | Defer PostGIS; store validated latitude and longitude decimals initially | Supports map pins and basic filters without extra infrastructure. Reassess when spatial queries become essential. |
| Reviews and public ratings | Defer from first release | Requires moderation, abuse handling and trust policies. |
| Guest trip planning | Require an account to save a trip | Avoids guest-link security, expiry and recovery complexity. |
| Business locations | One public listing represents one physical location | Keep branch management out of the MVP. Group branches later if needed. |
| Business access | Add a BusinessMember relationship for owners and authorised managers | Supports more than one authorised user without shared passwords. |
| Business listing edits | Draft edits are immediate; changes to published public information require review | Protects the accuracy of live listings. |
| Booking | External booking/provider links and direct contact details only | The provider remains responsible for availability and confirmation. |
| Enquiries | No internal messaging inbox in the first release | Reduces operational workload and personal-data handling. |
| Referral measurement | Minimal outbound-link click events only, if privacy and retention rules are approved | Measures referrals without implying a booking. |
| Experience providers | Every experience is associated with a Business listing | Gives travellers a clear provider and contact route. |
| Saved places | Support destinations, accommodation and experiences | Covers the main discovery objects travellers may want to revisit. |
| Verification | Separate verification from listing approval and premium status; do not request identity documents by default | Avoids collecting sensitive evidence without a clear policy. |
| Media | Local filesystem in development; object-storage adapter for hosted environments; evaluate R2 before selection | Avoids premature provider lock-in. |
| Search | Start with PostgreSQL search and indexed filters | Avoids premature search infrastructure. |
| API pagination | Page-number pagination, 20 default and 100 maximum | Simple and predictable. |
| Public identifiers | UUIDs for public resources | Avoids exposing sequential database IDs. |

## 3. Authentication recommendation

**Recommended:** Django session authentication with Secure, HttpOnly cookies, provided the React frontend and API are deployed under the same site, such as www and api subdomains of the same registered domain.

Requirements:
- HTTPS in staging and production.
- Session cookies marked Secure and HttpOnly.
- An explicit SameSite policy appropriate to the deployment.
- CSRF protection for state-changing requests.
- Exact allowed origins; never use wildcard credentialed CORS.
- Session rotation after login and privilege changes.
- Logout invalidates the server-side session.
- Rate limits and generic responses for login and password-reset flows.
- Stronger authentication for staff. Mandatory staff MFA must be decided before staff access is enabled in production.

Do not store long-lived credentials in browser local storage.

If the frontend must run on a genuinely different site, reassess before implementation. Cross-site cookie restrictions and CSRF behaviour can make sessions unreliable. A short-lived access token with refresh rotation in Secure, HttpOnly cookies may then be evaluated, with explicit revocation and CSRF protections. Do not choose JWT merely because the frontend is React.

**Approval required:** Confirm the intended frontend/API domain arrangement and whether this session-based approach is acceptable.

## 4. Business ownership and listing workflow

- A Business record represents one public physical location.
- A BusinessMember relationship links users to a business with explicit roles such as owner or manager.
- A user may belong to multiple businesses and a business may have multiple authorised users.
- Membership changes require an authorised owner or staff action. A submitted business ID must never grant access.
- New listings enter review before appearing publicly.
- Listing approval, business verification and premium status remain independent.
- Premium status must never override publication or moderation status.
- Owners can save unpublished drafts immediately.
- Changes to public name, category, description, location, contact/booking links, claims and images should create a pending revision.
- The currently approved version remains public until the revision is approved.
- Staff decisions and changes are auditable.

## 5. Content publication requirements

Before publication, staff should confirm:
- A clear name and suitable category/type.
- A meaningful description or summary.
- A Malawi region/district or clearly described locality.
- Contact or practical information where relevant.
- Coordinates only when checked; never create map pins from guesses.
- Image source, permission/licence basis and useful alt text for every published image.
- No unsupported claims about prices, opening hours, safety, accessibility or availability.
- A reviewer and publication timestamp.

Exact mandatory field rules should be documented and implemented as validation where practical.

## 6. Verification policy boundary

Do not implement evidence upload until the Product Owner approves:
- Acceptable evidence types for each business category.
- Whether evidence can be checked without retaining a copy.
- Who may access submitted evidence.
- Storage and encryption controls.
- Retention and deletion periods.
- Rejection and expiry handling.
- What the public verification label means and does not guarantee.

Prefer the least sensitive evidence that reasonably supports the verification claim. Never expose evidence files or private reviewer notes through public APIs.

## 7. Local development setup

### Required baseline
- Python, using a supported version selected and pinned during scaffolding.
- Django and Django REST Framework.
- PostgreSQL for development, CI and production parity.
- Git and GitHub.
- Automated tests with pytest and pytest-django, subject to compatibility validation.
- Ruff for linting and formatting.
- OpenAPI documentation generated from the API implementation.
- Environment variables for local configuration and a committed .env.example containing placeholders only.

### Recommended local services

Use Docker Compose for PostgreSQL so developers can start a consistent local database without manually installing a database server. Django can run directly in a Python virtual environment during early development.

Local setup should document:
- One-time setup.
- A command to start the database.
- A command to run migrations.
- A command to create a local staff account.
- Commands to run tests and lint checks.
- Development-only seed data.
- A strict prohibition on production credentials or real personal data in local fixtures.

### Suggested repository structure

    EXPLORE-MW/
    ├── backend/
    │   ├── config/
    │   ├── apps/
    │   ├── tests/
    │   ├── requirements/
    │   ├── manage.py
    │   └── .env.example
    ├── docs/
    │   ├── architecture/
    │   ├── api/
    │   └── product/
    ├── docker-compose.yml
    ├── .gitignore
    └── README.md

The exact structure may be adjusted during scaffolding, but settings, domain apps, tests and documentation must remain clearly separated.

## 8. Implementation sequence after approval

1. Confirm the decisions in section 9 that affect schema and authentication.
2. Create the backend project and local PostgreSQL environment.
3. Configure the custom user model before the first migration.
4. Implement account permissions and business membership.
5. Implement regions, districts and destinations.
6. Implement businesses, accommodation and experiences.
7. Implement publication revisions, review and audit records.
8. Implement guides and editorial publishing.
9. Implement saved places and account-based trip planning.
10. Add search and approved outbound referral measurement.
11. Add API documentation, automated tests and security checks.
12. Demonstrate core workflows through Django Admin and the API.
13. Begin the main React interface only after backend acceptance checks pass.

Do not create migrations for undecided features. Use small, reviewable commits and run tests after each domain area.

## 9. Product Owner approval needed

Please review these five decisions first:

1. **Authentication and domains:** Are you comfortable keeping the React frontend and Django API under the same domain family so secure session cookies can be used?
2. **Reviews:** Are you happy to launch without public traveller reviews and star ratings, then add them later?
3. **Trip planning:** Should travellers need an account to save a trip, rather than supporting guest trips?
4. **Business locations:** Is one listing per physical location acceptable for the MVP, with branch grouping later?
5. **Enquiries:** Should the first release send travellers directly to a provider's phone, email, website or booking page, without an internal enquiry inbox?

Other recommendations can remain provisional and be revisited during implementation review.

## 10. Readiness rule

Backend scaffolding may begin after the five decisions above are confirmed. The first migration must include the custom user model and agreed ownership structure. No production deployment, paid integration, public listing or sensitive evidence collection is authorised by this planning document.


## 11. Approved Product Owner decisions (2026-12-21)

This section supersedes conflicting recommendations and open questions earlier in this document:

1. **Authentication:** React and Django API will use the same registered domain family. Use Django session authentication with Secure, HttpOnly cookies and CSRF protection. Prefer host-only cookies unless deployment proves shared subdomain cookies are required. Configure exact trusted origins and credentialed requests.
2. **Reviews:** Public traveller reviews and star ratings are deferred until after the initial release.
3. **Trips:** Guest trip planning is approved. Guest access must use a cryptographically random secret, store only its hash, use a Secure, HttpOnly cookie, enforce expiry and support atomic claim/transfer to an authenticated account. A UUID is never an access secret. Guest expiry duration and cross-device recovery remain pre-production decisions.
4. **Branches:** A Business is the parent provider. BusinessLocation represents each physical branch. Accommodation and experience profiles attach to a BusinessLocation. Each branch has its own address, coordinates, contact information and publication review.
5. **Enquiries:** Support both external provider links and platform-mediated enquiries. Enquiry content is private, accessible only to the submitting traveller and authorised business recipients, with audited staff access. Abuse controls, privacy notice and retention/deletion rules are mandatory before production.

See DATABASE-SCHEMA-DECISIONS.md and API-DECISIONS-ADDENDUM.md for the detailed implications. These approvals do not authorise public launch or sensitive evidence collection.
