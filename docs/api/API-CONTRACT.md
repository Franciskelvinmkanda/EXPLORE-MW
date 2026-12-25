# EXPLORE MW API Contract

**Version:** 0.1  
**Status:** Proposed for Product Owner and technical review  
**Date:** 2026-12-21  
**Base path:** `/api/v1/`  
**Related documents:** [Backend Architecture](../architecture/BACKEND-ARCHITECTURE.md), [Database Schema](../architecture/DATABASE-SCHEMA.md)

## 1. Purpose and scope

This document defines the proposed first-release REST API contract for EXPLORE MW. It describes resources, routes, permissions, request fields, response examples and validation behaviour so backend development and the later React frontend can work against the same agreement.

This is a proposal, not a claim that these endpoints exist. Route details may change during implementation review, but changes must be documented before frontend integration.

The API supports:
- Public discovery of published Malawi destinations, accommodation, experiences and guides.
- Traveller accounts, saved places and trip planning.
- Tourism-business listing submissions and owner-managed listing updates.
- Staff review, verification and content moderation.
- Optional enquiry and referral measurement, subject to the decisions listed in this document.

The MVP does not provide reservation confirmation, live room availability, payment processing, a wallet or a native messaging system.

## 2. API-wide conventions

### 2.1 Transport and format
- HTTPS in staging and production.
- JSON request and response bodies unless an upload endpoint explicitly uses multipart form data.
- UTF-8 encoding.
- Base URL path: `/api/v1/`.
- Trailing slash convention should be consistent across all routes.
- Use ISO 8601 timestamps with timezone offsets; return UTC timestamps where practical.
- Use ISO date format (`YYYY-MM-DD`) for trip dates.
- Use UUID identifiers for public resources.

### 2.2 Resource naming
- Use plural nouns for collections.
- Use kebab-case for multiword route names.
- Use resource IDs for authenticated/private resources and stable slugs for public content detail routes.
- Do not expose database implementation details or internal storage paths.

### 2.3 List pagination

Proposed default: page-number pagination.

Request:
```http
GET /api/v1/destinations/?page=2&page_size=20
```

Response:
```json
{
  "count": 84,
  "next": "https://api.example/api/v1/destinations/?page=3&page_size=20",
  "previous": "https://api.example/api/v1/destinations/?page=1&page_size=20",
  "results": []
}
```

- Default page size: 20.
- Maximum page size: 100.
- Invalid page values return a clear validation error.
- The final pagination envelope should follow DRF's chosen pagination class consistently.
- Do not return an unbounded collection.

### 2.4 Filtering, ordering and search
- Only documented query parameters are accepted.
- Unknown filters should not silently change query behaviour.
- Filters must map to maintained database fields.
- Public endpoints return published and approved records only.
- Sort order must be deterministic, including a stable secondary key.
- Search should be case-insensitive and support partial matching where appropriate.
- Do not offer filters for uncollected or unverified data.

### 2.5 Error format

Proposed standard error shape:

```json
{
  "error": {
    "code": "validation_error",
    "message": "Please check the submitted information.",
    "fields": {
      "email": ["Enter a valid email address."]
    },
    "request_id": "optional-correlation-id"
  }
}
```

The implementation must use one consistent error format. The exact integration with DRF exception handling is an engineering task.

Common HTTP statuses:
- `200 OK`: successful read or update.
- `201 Created`: resource created.
- `202 Accepted`: submission accepted for asynchronous or later review.
- `204 No Content`: successful deletion where no response body is needed.
- `400 Bad Request`: invalid input.
- `401 Unauthorized`: authentication required or invalid.
- `403 Forbidden`: authenticated but not permitted.
- `404 Not Found`: resource does not exist or is not visible to the caller.
- `409 Conflict`: state conflict or duplicate operation.
- `429 Too Many Requests`: rate limit reached.
- `500 Internal Server Error`: unexpected failure; never expose stack traces or secrets.

Do not reveal whether a private resource exists when doing so would leak another user's or business's information. A 404 may be preferable to a 403 for inaccessible private objects.

## 3. Authentication and permission model

Authentication mechanism remains an architecture decision. These routes describe logical behaviour, not a commitment to session cookies or a particular token implementation.

### Roles

| Role | Public content | Own profile/trips | Business records | Editorial/moderation |
|---|---|---|---|---|
| Anonymous | Read published content | None | Submit initial listing application | None |
| Traveller | Read published content | Manage own | None unless also owner | Submit permitted contributions if enabled |
| Business owner | Read published content | Own profile | Manage explicitly assigned businesses | None |
| Editor | Read published content | Own account only | No automatic business access | Manage editorial content |
| Moderator | Read published content | Own account only | Review assigned submissions | Moderate contributions |
| Listing reviewer | Read published content | Own account only | Review assigned listings and verification | No broad editorial access by default |
| Administrator | Read published content | Own account only | Manage as authorised | Manage staff access and platform settings |

A person may have more than one role. Use Django groups/permissions and object-level ownership checks. Frontend visibility is not an authorisation control.

### Proposed auth routes

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register/` | Anonymous | Create traveller account |
| POST | `/auth/login/` | Anonymous | Start authenticated session |
| POST | `/auth/logout/` | Authenticated | End current session |
| GET | `/auth/me/` | Authenticated | Retrieve current user profile |
| PATCH | `/auth/me/` | Authenticated | Update allowed profile fields |
| POST | `/auth/password/change/` | Authenticated | Change password |
| POST | `/auth/password/reset/` | Anonymous | Request password reset |
| POST | `/auth/password/reset/confirm/` | Reset token | Confirm password reset |

Email verification and account recovery details must be finalised before implementation. Do not return whether an email address is registered in password-reset responses.

Registration request example:
```json
{
  "email": "traveller@example.com",
  "password": "user-provided-secret",
  "first_name": "Amina",
  "last_name": "Example"
}
```

The example is illustrative only. Never use real user credentials in documentation or fixtures.

Current-user response example:
```json
{
  "id": "c3c3c7c7-5b5a-4e12-9b0d-000000000001",
  "email": "traveller@example.com",
  "first_name": "Amina",
  "last_name": "Example",
  "roles": ["traveller"]
}
```

Never return password hashes, reset tokens, authentication secrets or private verification evidence.

## 4. Public discovery endpoints

### 4.1 Geography

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/regions/` | Public | List active regions |
| GET | `/regions/{slug}/` | Public | Region detail and linked districts |
| GET | `/districts/` | Public | List active districts |
| GET | `/districts/{slug}/` | Public | District detail |

Query parameters:
- `region`: region slug or ID for district filtering.
- `search`: district or region name search.
- `page`, `page_size`: pagination.

### 4.2 Destinations

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/destinations/` | Public | List published destinations |
| GET | `/destinations/{slug}/` | Public | Destination detail |
| GET | `/destinations/{slug}/related/` | Public | Related published places and guides |

List query parameters:
- `search`: name and approved summary search.
- `region`: region slug.
- `district`: district slug.
- `type`: controlled destination type (`nature`, `wildlife`, `lakeshore`, `mountain`, `island`, `town`, `historical_site`, `museum`, `cultural_heritage`, `religious_heritage`, `other`).
- `featured`: optional editorial feature filter.
- `ordering`: documented fields only, such as `name` or `-updated_at`.
- `page`, `page_size`.

Destination response example:
```json
{
  "id": "b0d48d5d-3c1e-4e75-9e8a-000000000001",
  "name": "Cape Maclear",
  "slug": "cape-maclear",
  "summary": "A lakeshore destination on Lake Malawi.",
  "destination_type": "lakeshore",
  "description": "Approved destination description.",
  "destination_type": "lakeshore",
  "region": {
    "name": "Southern Region",
    "slug": "southern-region"
  },
  "district": {
    "name": "Mangochi",
    "slug": "mangochi"
  },
  "location": {
    "latitude": null,
    "longitude": null,
    "locality": "Lake Malawi"
  },
  "images": [],
  "practical_information": null,
  "updated_at": "2026-12-21T10:00:00Z"
}
```

This is a shape example, not a verified destination record. Public API responses must omit unverified coordinates and facts rather than returning invented values.

### 4.3 Accommodation

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/accommodation/` | Public | List approved accommodation |
| GET | `/accommodation/{slug}/` | Public | Accommodation detail |

Query parameters:
- `search`: business name or approved description.
- `region`, `district`: location filters.
- `type`: accommodation type.
- `amenities`: one or more supported amenity slugs.
- `ordering`: supported deterministic sort options.
- `page`, `page_size`.

Public response may include:
- Business ID, name and approved description.
- Accommodation type.
- Approved images.
- Public location and coordinates when verified.
- Confirmed amenities.
- Public contact and external booking/enquiry links.
- Verification status and date where policy permits.
- Price only if sourced, dated, denominated and approved for display.

Never include private owner details, reviewer notes, internal status history or verification evidence.

### 4.4 Experiences

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/experiences/` | Public | List approved experiences |
| GET | `/experiences/{slug}/` | Public | Experience detail |

Query parameters:
- `search`
- `region`
- `district`
- `type`
- `business`
- `page`
- `page_size`

Only expose duration, suitability, requirements, safety information and prices where those fields have been checked and approved. The API must not imply live availability.

### 4.5 Guides

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/guides/` | Public | List published guides |
| GET | `/guides/{slug}/` | Public | Guide detail |

Query parameters:
- `search`
- `destination`
- `category` (only if a controlled category model is approved)
- `page`
- `page_size`

Guide detail should include title, summary, body, author display name, publication/update dates, linked destinations and public source references.

## 5. Unified search

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/search/` | Public | Search across supported public resource types |

Proposed query parameters:
- `q`: search phrase.
- `types`: comma-separated values from `destination,accommodation,experience,guide`.
- `region`: region slug.
- `district`: district slug.
- `page`, `page_size`.

Response example:
```json
{
  "query": "lake",
  "results": [
    {
      "type": "destination",
      "id": "b0d48d5d-3c1e-4e75-9e8a-000000000001",
      "slug": "example-destination",
      "title": "Example destination",
      "summary": "Approved summary.",
      "image": null,
      "url": "/destinations/example-destination/"
    }
  ],
  "count": 1
}
```

The result count and pagination shape must be consistent with the chosen search implementation. The API must not include drafts, rejected listings or unmoderated contributions. Do not promise relevance ranking until it has been implemented and tested.

## 6. Traveller endpoints

All routes in this section require authentication unless explicitly stated otherwise. Users may access only their own saved places and trips.

### 6.1 Saved places

| Method | Route | Purpose |
|---|---|---|
| GET | `/saved-places/` | List current user's saved places |
| POST | `/saved-places/` | Save a supported place |
| DELETE | `/saved-places/{id}/` | Remove a saved place |

POST example:
```json
{
  "destination_id": "b0d48d5d-3c1e-4e75-9e8a-000000000001"
}
```

The first release must define whether experiences can be saved directly. Until decided, support destinations and businesses only. Reject requests containing zero or multiple target types. Duplicate saves should return a consistent conflict or idempotent response.

### 6.2 Trips

| Method | Route | Purpose |
|---|---|---|
| GET | `/trips/` | List current user's trips |
| POST | `/trips/` | Create a trip |
| GET | `/trips/{id}/` | Retrieve own trip |
| PATCH | `/trips/{id}/` | Update own trip |
| DELETE | `/trips/{id}/` | Delete own trip |
| POST | `/trips/{id}/days/` | Add a day |
| PATCH | `/trips/{id}/days/{day_id}/` | Update or reorder a day |
| DELETE | `/trips/{id}/days/{day_id}/` | Remove a day |
| POST | `/trips/{id}/items/` | Add an itinerary item |
| PATCH | `/trips/{id}/items/{item_id}/` | Update notes or ordering |
| DELETE | `/trips/{id}/items/{item_id}/` | Remove an itinerary item |

Create trip request:
```json
{
  "title": "Lake Malawi holiday",
  "start_date": "2027-07-10",
  "end_date": "2027-07-15",
  "notes": "Optional private planning note."
}
```

Add itinerary item request:
```json
{
  "item_type": "destination",
  "destination_id": "b0d48d5d-3c1e-4e75-9e8a-000000000001",
  "day_number": 1,
  "sort_order": 0,
  "notes": null
}
```

Validation:
- End date cannot precede start date.
- Day number must be valid for the trip's day structure.
- The referenced item must be published and available to the traveller.
- Exactly one supported target must be supplied.
- A user cannot read, edit or delete another user's trip or trip items.
- Reordering must be validated and saved atomically.
- Do not calculate guaranteed travel durations or live route conditions.

Guest trip persistence is not included until the Product Owner decides its expiry, recovery and privacy behaviour.

## 7. Business-owner endpoints

Business-owner routes require authentication and a server-side check that the user owns or has been granted the relevant business permission.

### 7.1 Business profile and listing management

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/businesses/me/` | Business owner | List businesses the user manages |
| GET | `/businesses/{id}/` | Assigned owner | Retrieve own business record |
| PATCH | `/businesses/{id}/` | Assigned owner | Update permitted draft/listing fields |
| POST | `/business-submissions/` | Authenticated owner | Submit new listing or update for review |
| GET | `/business-submissions/` | Submitter/owner | List own submissions |
| GET | `/business-submissions/{id}/` | Submitter/owner and assigned staff | Retrieve submission status and permitted feedback |

New business registration may begin as a submission before a public Business record is approved. The exact create flow must avoid duplicate business records and support duplicate review.

The API must not allow an owner to set:
- `listing_status`
- `verification_status`
- `premium_status`
- `approved_at`
- Reviewer identity or internal notes

These fields are controlled by authorised staff or commercial workflows.

### 7.2 Verification

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/verification-requests/` | Business owner | Submit verification request |
| GET | `/verification-requests/` | Business owner | List own requests |
| GET | `/verification-requests/{id}/` | Owner and assigned reviewer | Retrieve permitted status |
| POST | `/verification-requests/{id}/evidence/` | Business owner | Upload permitted evidence |

Evidence upload is not ready for implementation until evidence types, file limits, storage access, reviewer permissions and retention/deletion rules are approved. Never return private evidence URLs to public endpoints.

### 7.3 Enquiries and referrals

These routes are conditional on the Product Owner choosing to capture enquiries or referral events.

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/business-enquiries/` | Public with abuse controls | Send an enquiry if platform-mediated enquiries are approved |
| GET | `/business-enquiries/` | Assigned business owner | View enquiries for managed businesses |
| POST | `/referrals/` | Public with abuse controls | Record a permitted outbound referral event |

A referral event records an action such as a click on a provider's booking link. It is not a booking, sale or confirmed customer. Avoid unnecessary tracking identifiers and define privacy/retention controls before launch.

## 8. Editorial and moderation endpoints

### 8.1 Editorial management

Public:
- `GET /guides/`
- `GET /guides/{slug}/`

Staff-only proposed routes:

| Method | Route | Permission |
|---|---|---|
| POST | `/staff/guides/` | Editor |
| PATCH | `/staff/guides/{id}/` | Editor |
| POST | `/staff/guides/{id}/submit-review/` | Editor |
| POST | `/staff/guides/{id}/publish/` | Authorised editor |
| POST | `/staff/guides/{id}/archive/` | Authorised editor |

### 8.2 Contributions and corrections

Community submissions are subject to the product decision on first-release reviews and contributions.

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/contributions/` | Authenticated user; anonymous only if explicitly enabled | Submit correction or permitted contribution |
| GET | `/contributions/mine/` | Authenticated submitter | View own contribution status |
| GET | `/staff/contributions/` | Moderator | List moderation queue |
| GET | `/staff/contributions/{id}/` | Moderator | Inspect contribution |
| POST | `/staff/contributions/{id}/decision/` | Moderator | Approve, reject or request clarification |

Decision request:
```json
{
  "action": "needs_clarification",
  "reason": "Please provide a source for this factual correction."
}
```

Only approved contributions may be exposed publicly. Moderation decisions must be auditable. Staff notes must not be returned to the contributor unless explicitly designated as user-visible feedback.

### 8.3 Listing review and verification review

| Method | Route | Permission | Purpose |
|---|---|---|---|
| GET | `/staff/listing-submissions/` | Listing reviewer | Queue of submissions |
| GET | `/staff/listing-submissions/{id}/` | Listing reviewer | Submission details and review evidence |
| POST | `/staff/listing-submissions/{id}/decision/` | Listing reviewer | Approve, request changes or reject |
| GET | `/staff/verification-requests/` | Verification reviewer | Verification queue |
| POST | `/staff/verification-requests/{id}/decision/` | Verification reviewer | Record verification decision |

Every decision must record the staff user, timestamp, action and reason. A listing approval must not automatically mark a business as verified.

### 8.4 Administration

Django Admin is the proposed first internal interface. Do not build a separate staff API for every admin action before a concrete need exists. Any staff API that is added must use dedicated permissions, audit logging and tests.

## 9. Upload contract

Uploads are limited to approved image or evidence workflows.

Requirements:
- Multipart form upload.
- Enforce maximum file size and allowed formats.
- Validate actual file content, not only filename or browser-provided MIME type.
- Generate storage keys server-side.
- Strip unsafe metadata where appropriate.
- Store private evidence in a non-public bucket/path.
- Use time-limited access for private evidence if access is approved.
- Do not accept arbitrary remote URLs as trusted uploads.
- Record source and usage permission for public images.
- Do not expose storage credentials or internal object keys.

Exact file limits, formats, image transformations and retention policies must be selected before implementation.

## 10. Data validation and business rules

### General
- Trim and normalise input where appropriate.
- Validate URL schemes; allow HTTPS by default for external links.
- Reject malformed UUIDs, dates, coordinates and unsupported enum values.
- Use Decimal for monetary values.
- Enforce database uniqueness and foreign-key constraints.
- Prevent mass assignment by explicitly listing writable serializer fields.
- Return field-level validation errors without exposing internals.

### Geographic data
- Latitude must be between -90 and 90.
- Longitude must be between -180 and 180.
- Both coordinates must be present together or both absent.
- Do not publish a map location until its source and accuracy are acceptable.

### Public content
- Only published destinations and guides appear publicly.
- Only approved business listings appear in public accommodation and experience results.
- Archived, rejected, suspended and draft content is excluded.
- Public response fields must be explicitly allow-listed.

### Status transitions
- Clients cannot directly write workflow status fields.
- Only authorised workflow actions can change a status.
- Invalid transitions return a conflict or validation error.
- Every privileged transition is recorded in an audit history.

## 11. Security, privacy and abuse controls

- Apply authentication and object-level permissions on every private endpoint.
- Rate-limit login, registration, password reset, public submissions, uploads and enquiry endpoints.
- Prevent account enumeration in registration and password-reset flows.
- Apply CSRF protection where cookie authentication is used.
- Define token rotation, expiry and revocation if token authentication is selected.
- Restrict CORS to approved frontend origins.
- Validate uploads and isolate private evidence.
- Avoid logging passwords, tokens, full private messages or sensitive documents.
- Audit privileged actions and access to verification evidence.
- Apply request size limits and safe pagination.
- Use generic server errors in production and retain diagnostic details only in protected logs.
- Establish data retention and deletion behaviour before collecting personal or business evidence.

## 12. API test requirements

Every implemented route should have tests for:
- Successful expected response.
- Invalid or missing fields.
- Anonymous access where authentication is required.
- Correct role permissions.
- Object ownership and cross-account access denial.
- Draft/unapproved content exclusion from public results.
- Invalid workflow transitions.
- Duplicate submissions and repeated requests.
- Pagination and filtering boundaries.
- Upload type and size validation where applicable.
- Rate limits on abuse-prone routes.
- No private data leakage in public serializers.

High-priority security tests:
1. Traveller A cannot read or mutate Traveller B's trip.
2. Business owner A cannot manage Business B.
3. Business owners cannot approve or verify themselves.
4. Public users cannot retrieve draft, rejected or suspended listings.
5. Public serializers never expose verification evidence or staff notes.
6. Moderators cannot change staff permissions unless separately authorised.
7. A public referral event cannot be mistaken for a confirmed booking.

## 13. Implementation order

Build and verify small API groups in this order:

1. Health check, project settings, API exception handling and OpenAPI setup.
2. Custom user model, authentication adapter and permission groups.
3. Regions, districts and destination read APIs.
4. Business records, accommodation and experience read APIs.
5. Unified search and guide read APIs.
6. Saved places and trip CRUD.
7. Business registration and owner workflows.
8. Listing review and verification workflows.
9. Editorial and contribution moderation.
10. Optional enquiries and referral events, only after approval.
11. API security review, regression suite and frontend integration handoff.

For each group: implement models/serializers/views/permissions, add tests, document the API, demonstrate it through API docs and obtain acceptance before moving to the next group.

## 14. Decisions required before API implementation

1. Authentication method and deployment domain arrangement.
2. Email verification requirement and account recovery flow.
3. Whether traveller reviews and ratings are included in the MVP.
4. Whether guest trip planning is supported.
5. Whether experiences can be saved directly.
6. Whether businesses can have multiple branches and multiple managers.
7. Whether all business listing edits require review or only selected sensitive fields.
8. Business verification evidence types, access and retention.
9. Whether enquiries are platform-mediated or external only.
10. Whether anonymous corrections are allowed.
11. Exact required fields for publishing destinations, accommodation and experiences.
12. Whether staff MFA is mandatory before launch.

## 15. API contract acceptance checklist

- [ ] Product Owner has approved first-release API scope.
- [ ] Authentication strategy is selected.
- [ ] Role and object-level permission matrix is approved.
- [ ] Public serializers and private fields are reviewed.
- [ ] Listing, verification and moderation transitions are approved.
- [ ] Trip and saved-place behaviour is confirmed.
- [ ] Enquiry and referral privacy decisions are made.
- [ ] Request/response schemas are agreed.
- [ ] Error and pagination formats are agreed.
- [ ] OpenAPI documentation can be generated from implementation.
- [ ] Automated test expectations are included in engineering tasks.

**Implementation status:** Not implemented. This document defines the proposed API contract only.


## 12. Implemented public accommodation and experience catalogue

The following read-only endpoints are implemented in the backend foundation branch:

| Endpoint | Purpose | Supported filters |
|---|---|---|
| `GET /api/v1/catalog/accommodations/` | Published accommodation profiles | `district`, `region`, `type` |
| `GET /api/v1/catalog/accommodations/{id}/` | One published accommodation profile | UUID detail lookup |
| `GET /api/v1/catalog/experiences/` | Published experience profiles | `district`, `region`, `type` |
| `GET /api/v1/catalog/experiences/{id}/` | One published experience profile | UUID detail lookup |

A profile is publicly visible only when its business is approved, its business category matches the profile type, its branch is published and its district and region are published. The API does not imply live availability, confirmed pricing or booking capability.

Accommodation fields include accommodation type, optional check-in/check-out times, room count, amenities and accessibility information. Experience fields include type, duration, participant limits, minimum age, optional starting price/currency, inclusions, preparation information and accessibility information. Missing commercial or operational information remains blank rather than being invented.


## 13. Implemented business-owner listing management

The backend now provides authenticated owner-management endpoints using the existing Django server-side session and CSRF protections.

### Routes

| Method | Route | Behaviour |
|---|---|---|
| GET | `/api/v1/catalog/my/businesses/` | List the current user's businesses |
| POST | `/api/v1/catalog/my/businesses/` | Create a business listing in draft status |
| GET | `/api/v1/catalog/my/businesses/{id}/` | Retrieve one owned listing |
| PUT/PATCH | `/api/v1/catalog/my/businesses/{id}/` | Update an owned listing |
| GET | `/api/v1/catalog/my/locations/` | List branches owned by the current user |
| POST | `/api/v1/catalog/my/locations/` | Add a branch to a business the user owns |
| GET | `/api/v1/catalog/my/locations/{id}/` | Retrieve one owned branch |
| PUT/PATCH | `/api/v1/catalog/my/locations/{id}/` | Update an owned branch |

The branch collection accepts an optional `?business={uuid}` filter.

### Permission and publication rules

- All owner-management routes require an authenticated account.
- Business ownership is assigned from the authenticated session. Clients cannot assign or transfer ownership.
- Owners can only list or retrieve their own businesses and branches. Attempts to access another owner's records return not found.
- A business created by an owner starts in `draft` status. The owner cannot set or change review status.
- New branches are unpublished. Publication status is controlled by the platform review process and is not writable through owner endpoints.
- A branch cannot be moved to another business through an update.
- Owner endpoints do not expose deletion. A future archive/closure workflow must preserve enquiry and audit history.
- Business creation and branch management do not constitute verification, approval, a booking or a payment.

### Deferred work

This implementation does not yet include a dedicated staff moderation queue, verification evidence workflow, accommodation/experience profile editing through the owner portal, business team members, or enquiry inbox. Those require separate permission, privacy and retention decisions before release.



## 14. Implemented destination catalogue search and coordinate validation

The public destination collection supports the following filters:

| Parameter | Behaviour |
|---|---|
| `search` | Case-insensitive search across destination name, summary and description |
| `region` | Filter by the region slug |
| `district` | Filter by the district slug |
| `featured` | Filter by `true` or `false` |

Search terms are trimmed. An empty or whitespace-only search does not restrict results. The endpoint continues to return only published destinations whose district and region are published. Pagination remains enabled.

Destination coordinates are optional, but latitude and longitude must be supplied together. Latitude must be between -90 and 90 and longitude between -180 and 180. These rules are checked by model validation and database constraints so invalid coordinates cannot be persisted through normal admin forms or direct database writes.

The Django Admin destination workspace supports searching by destination and geographic hierarchy, filtering by publication status, region and featured status, and bulk publish/archive actions. Publishing records the publication timestamp. Archiving preserves the previous publication timestamp.

These controls support catalogue data management. They do not replace the editorial source-checking and approval process. Coordinates and destination facts must still be verified before publication.



## 16. Implemented destination provenance and image galleries

The destination detail and list serializers now include nested `sources` and `images` collections.

### Source record fields

- `source_type`
- `title`
- `publisher`
- `url`
- `created_at`

Internal editorial notes are not exposed publicly.

### Image record fields

- `image_url`
- `source_url`
- `creator`
- `license_name`
- `license_url`
- `attribution_text`
- `alt_text`
- `is_cover`
- `sort_order`

The API returns approved images only. The image approval flag itself is not exposed. Draft and archived destinations remain excluded by the existing public queryset. A destination may have only one cover image. Source and image URLs must use HTTPS, and image records require creator, licence, attribution and alternative text.

### Starter data

Run `python manage.py seed_malawi_destinations` from the backend directory. The idempotent command loads 43 Malawi destination drafts across all three regions, 73 source records and 27 credited cover images. It does not publish destinations or set featured status. Coordinates are only populated when a source URL and a note about the coordinate's precision are recorded.

See [Destination Data and Image Provenance](../content/DESTINATION-DATA-AND-IMAGE-PROVENANCE.md) for the source register, image licensing rules and editorial review workflow.

The earlier proposed endpoint sections remain proposals unless explicitly described as implemented above or in the implementation sections that follow.


Allowed `source_type` values are `official_tourism`, `tourism_council`, `conservation`, `heritage` and `other`. These labels describe the publisher/source category and do not imply government endorsement. Each image record's licence and creator must be checked against its own Commons file page.


## 17. Implemented destination visitor information and coordinate provenance

Destination responses now include optional visitor information, access notes, opening-hours text, best-visit-period guidance, suggested visit duration, and an access-status label. These are editorial fields, not live operational feeds. Blank values mean the information has not been verified; the API does not infer opening hours, admission fees or availability.

Coordinates are returned with their source URL and a note describing what the point represents. A destination cannot be saved with coordinates unless an HTTPS coordinate source is recorded. Broad areas and protected landscapes must not be represented as a precise visitor entrance unless the source supports that precision.

The starter seed includes a UNESCO property reference point for Chongoni Rock-Art Area. It is explicitly not a visitor entrance or navigation pin. The seed also includes sourced visitor guidance for selected parks and heritage sites. Opening schedules are only populated where a published source was found and are labelled for reconfirmation. Controlled or sacred sites carry explicit access warnings.
