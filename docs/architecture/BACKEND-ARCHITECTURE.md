# EXPLORE MW Backend Architecture

**Version:** 0.1  
**Status:** Proposed for Product Owner review  
**Date:** 2026-12-21  
**Scope:** Backend architecture for the first Malawi release

## 1. Purpose

This document defines the proposed backend structure for EXPLORE MW. It is an engineering blueprint, not implementation evidence. The architecture remains subject to Product Owner approval and technical validation.

The first release should provide reliable APIs for destination discovery, accommodation, experiences, trip planning, tourism-business listings and editorial content. The backend must be useful and testable before the React interface is built.

## 2. Architecture principles

- Use a modular Django monolith. Do not introduce microservices without a demonstrated need.
- Keep business rules in backend services and domain models, not only in frontend code.
- Use PostgreSQL as the proposed production database.
- Expose versioned REST APIs through Django REST Framework.
- Keep Django Admin as the initial internal operations interface.
- Treat the API contract as the boundary between backend and future React frontend.
- Separate public content from private business, traveller and administrative data.
- Apply server-side validation and authorisation to every protected operation.
- Keep integrations replaceable and isolate provider-specific logic.
- Do not build a booking engine, payment system or live availability service in the MVP.
- Support low-bandwidth clients through pagination, compact responses, image variants and sensible caching.

## 3. Proposed system shape

```text
Travellers / Business Owners / Staff
                 |
          React frontend
          (later phase)
                 |
        HTTPS / JSON REST API
                 |
       Django + Django REST Framework
                 |
   +-------------+-------------------------------+
   |             |              |                |
 Accounts     Places        Businesses        Trips
   |             |              |                |
   +-------------+--------------+----------------+
                 |
          PostgreSQL
                 |
       Object storage (R2)
                 |
   External booking / map / email providers
```

Django Admin is used by authorised staff during the initial backend phase. It is not a replacement for the future public React interface or a business-owner portal.

## 4. Proposed Django project structure

```text
backend/
├── manage.py
├── config/
│   ├── settings/
│   │   ├── base.py
│   │   ├── development.py
│   │   └── production.py
│   ├── urls.py
│   ├── asgi.py
│   └── wsgi.py
├── apps/
│   ├── accounts/
│   ├── geography/
│   ├── destinations/
│   ├── businesses/
│   ├── accommodation/
│   ├── experiences/
│   ├── trips/
│   ├── editorial/
│   ├── submissions/
│   ├── enquiries/
│   └── common/
├── tests/
├── requirements/
└── README.md
```

The final package layout may be adjusted to keep related concepts together. Avoid creating an app for every individual model.

### App responsibilities

| App | Responsibility |
|---|---|
| accounts | User identity, profiles, account lifecycle and role assignment |
| geography | Malawi regions, districts and reusable geographic references |
| destinations | Destination profiles, attractions, practical information and destination collections |
| businesses | Tourism business records, public listing status and owner management |
| accommodation | Accommodation-specific details linked to a business |
| experiences | Activities and experience-specific details linked to a business |
| trips | Traveller trips, days, itinerary items and saved places |
| editorial | Guides, articles, authorship and publishing |
| submissions | Business listing submissions, corrections and community content moderation |
| enquiries | Optional enquiry capture and measurable outbound referral events |
| common | Shared utilities, validators, base models and health checks |

Keep the app boundaries pragmatic. If accommodation and experiences have very little independent logic during implementation, they may initially live inside the businesses app and be split only when justified. This is an implementation choice to review before scaffolding.

## 5. API conventions

- Base path: `/api/v1/`
- Format: JSON over HTTPS.
- Use plural resource names.
- Use stable opaque IDs in public API responses. UUIDs are recommended for externally exposed records.
- Use pagination for collection endpoints.
- Use consistent validation and error response structures.
- Use explicit serializers and permission classes.
- Never expose internal moderation notes, private contact details or evidence files through public serializers.
- Add filtering and ordering only for fields that are actually stored and maintained.
- Publish an OpenAPI schema and interactive API documentation.
- Treat breaking API changes as versioned changes, not silent changes to existing response fields.

### Proposed response shape

Success:
```json
{
  "data": {},
  "meta": {}
}
```

Validation error:
```json
{
  "error": {
    "code": "validation_error",
    "message": "Please check the submitted information.",
    "fields": {}
  }
}
```

The exact envelope should be confirmed before implementation. Avoid wrapping every response if it makes pagination and standard DRF tooling harder to use.

## 6. Proposed API resource map

| Resource | Public read | Authenticated actions | Staff actions |
|---|---|---|---|
| Destinations | List, search, detail | Save to trip | Create, edit, publish, archive |
| Accommodation | Approved listings and details | Save, follow provider link, optionally enquire | Review, edit, publish, suspend |
| Experiences | Approved listings and details | Save, follow provider link, optionally enquire | Review, edit, publish, suspend |
| Guides | Published guides | Save/share where supported | Draft, review, publish, archive |
| Trips | None | Create, read, update and delete own trips | Support access only under controlled policy |
| Business profile | Approved public fields | Owner reads and edits own draft/listing | Review and manage all listings |
| Verification | Public verification status only | Owner submits evidence and views own status | Review evidence and record decision |
| Contributions | Approved public contributions only | Submit and view own submissions | Moderate and audit decisions |
| Enquiries/referrals | No private records | Submit enquiry or trigger tracked referral | Review operational records with restricted access |
| Accounts | No user directory | Manage own profile and account | Manage access through authorised staff tools |

### Proposed route outline

```text
/api/v1/health/

/api/v1/auth/register/
/api/v1/auth/login/
/api/v1/auth/logout/
/api/v1/auth/me/

/api/v1/regions/
/api/v1/districts/
/api/v1/destinations/
/api/v1/destinations/{slug}/

/api/v1/accommodation/
/api/v1/accommodation/{slug}/
/api/v1/experiences/
/api/v1/experiences/{slug}/
/api/v1/guides/
/api/v1/guides/{slug}/

/api/v1/trips/
/api/v1/trips/{id}/
/api/v1/trips/{id}/days/
/api/v1/trips/{id}/items/

/api/v1/businesses/me/
/api/v1/business-submissions/
/api/v1/verification-requests/
/api/v1/contributions/
/api/v1/enquiries/
```

This is a resource map, not a promise that every route will ship in the first release. Final methods, payloads, filters and permissions belong in the API contract before implementation.

## 7. Authentication and permissions

### Proposed roles

- Anonymous visitor: read published public content and search.
- Traveller: manage their own profile, saved places and trips.
- Business owner: manage only businesses they own or are explicitly authorised to manage.
- Editor: manage editorial content within assigned permissions.
- Moderator: review community submissions and reports.
- Listing reviewer: review business submissions and verification requests.
- Administrator: manage platform configuration and staff permissions.

Use Django's user model and permission framework. Define role groups and object-level ownership checks. Do not rely on frontend route hiding as an access-control mechanism.

### Authentication decision still required

The React frontend is expected to be hosted separately from Django, but the final domain and deployment topology are not yet selected. Compare secure cookie/session authentication and token-based authentication before implementation. If using tokens, define short access-token lifetime, refresh-token rotation, revocation, secure storage and CSRF implications. Do not store long-lived credentials in browser local storage by default.

Staff access should use stronger authentication and least-privilege permissions. Decide whether staff MFA is mandatory before production.

## 8. Core workflows

### Destination publishing
Draft → In review → Published → Archived.

Only published destinations appear in public API responses. A destination should not be published until required content, location and source checks pass.

### Business listing
Draft → Submitted → In review → Approved / Changes requested / Rejected → Suspended or Archived when required.

Approval to publish a listing is separate from verification of the business.

### Verification
Not requested → Pending → Verified / Rejected / Expired / Suspended.

Verification must record reviewer, decision time, evidence type and reason. Public responses expose only the approved status and safe verification date or label, never private evidence.

### Editorial content
Draft → In review → Scheduled (optional) → Published → Archived.

### Community contribution
Submitted → In moderation → Approved / Rejected / Needs clarification → Removed if later required.

Reviews and public ratings are not committed to the MVP until the Product Owner decides whether they are included in the first release.

## 9. Integrations

- Maps: OpenStreetMap data and Leaflet on the client. The backend stores validated coordinates and does not assume a particular tile provider.
- Media: Cloudflare R2 is the proposed object store, subject to cost, access-control and image-processing validation.
- Booking: store provider URLs and clearly labelled contact methods. EXPLORE MW does not assert live availability or booking confirmation.
- Email: use a replaceable email provider for verification and operational notifications. Select the provider after deliverability, cost and regional support review.
- Search: begin with PostgreSQL indexes and full-text capabilities where appropriate. Consider a dedicated search service only when measured requirements justify it.
- Analytics: collect only events needed for product operations and useful referral reporting. Define consent, retention and privacy requirements first.

## 10. Security and privacy baseline

- Keep secrets in environment variables or a managed secret store.
- Use separate development, test and production settings.
- Set secure production cookies and HTTPS-only transport where cookies are used.
- Configure allowed hosts, CORS and CSRF deliberately.
- Enforce object ownership and role permissions server-side.
- Validate and limit file uploads; inspect file type and size.
- Rate-limit authentication, registration, submissions and enquiry endpoints.
- Prevent mass assignment by explicitly defining writable serializer fields.
- Keep audit records for moderation, verification and privileged changes.
- Avoid collecting identity documents unless verification policy requires them.
- Restrict verification evidence to authorised reviewers and define deletion/retention periods.
- Provide account export/deletion processes before collecting significant personal data.
- Run dependency and security checks before release.
- Never put credentials or private user data in source control, logs or test fixtures.

## 11. Testing strategy

- Unit tests for validators, model rules and domain services.
- API tests for success, validation failure, authentication and permission boundaries.
- Ownership tests proving one traveller or business owner cannot access another user's private records.
- Workflow tests for listing approval, verification and moderation.
- Database tests for constraints and uniqueness.
- Integration tests for storage, email and outbound link handling.
- Regression tests for every fixed defect.
- Seed data must be clearly marked as development/test data and must never be mistaken for verified public content.

## 12. Environments and operations

Proposed environments:
- Local development.
- Automated test / CI.
- Staging.
- Production.

Production must use managed PostgreSQL with backups and a tested restore process. Media storage should be separate from the application filesystem. Apply migrations through a controlled release process. Provide health checks, structured logs, error monitoring and a documented rollback plan.

Do not select a hosting provider or incur a paid service cost until deployment requirements and budget are reviewed.

## 13. Build sequence

1. Confirm decisions in this specification.
2. Scaffold Django project and environment configuration.
3. Configure PostgreSQL and shared model conventions.
4. Implement accounts and permission foundations.
5. Implement geography and destinations.
6. Implement businesses, accommodation and experiences.
7. Implement editorial and moderation workflows.
8. Implement trips and saved places.
9. Add search, enquiries and referral measurement where approved.
10. Complete API documentation, automated tests and security review.
11. Demonstrate backend workflows through Django Admin and API docs.
12. Only then begin the main React UI implementation.

## 14. Open decisions before implementation

1. Confirm PostgreSQL as the production database and whether PostGIS is needed now or later.
2. Decide whether traveller reviews and ratings belong in the first release.
3. Decide whether guests can create a temporary trip before registration.
4. Approve the business verification evidence policy and retention period.
5. Decide whether business enquiries are captured by EXPLORE MW, sent directly to providers or both.
6. Select authentication approach after confirming frontend/backend deployment domains.
7. Decide whether one business may manage multiple locations in the MVP.
8. Confirm whether business owners can publish edits immediately or every edit requires review.
9. Define minimum fields required before a destination or listing can be published.
10. Confirm staff MFA and audit-log requirements for production.

## 15. Acceptance criteria for this blueprint

This document is ready for technical implementation planning when:
- The Product Owner approves the core architecture and scope.
- The data model is reviewed alongside the separate database schema.
- Authentication, roles and ownership rules are decided.
- MVP workflows and status transitions are agreed.
- Open decisions affecting schema are resolved or explicitly deferred.
- Deployment assumptions and cost constraints are reviewed.

No production backend is claimed to exist as a result of this document.
