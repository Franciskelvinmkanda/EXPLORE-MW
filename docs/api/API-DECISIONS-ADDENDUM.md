# EXPLORE MW API Decisions Addendum

**Version:** 0.1  
**Status:** Approved scope direction; implementation contract required  
**Date:** 2026-12-21

This addendum supersedes conflicting open questions in API-CONTRACT.md.

## Authentication
- Use Django session authentication for the first-party React application.
- Frontend and API are deployed under the same registered domain family.
- Use Secure, HttpOnly cookies in hosted environments and CSRF protection on unsafe methods.
- Configure exact trusted origins and credentialed requests. Do not use wildcard CORS.
- Provide a CSRF bootstrap endpoint or documented first-party mechanism.
- Rotate session on login and invalidate it on logout.

## Guest trips
Support unauthenticated trip creation and management through a high-entropy guest secret held in a Secure, HttpOnly cookie. The API must never treat a UUID as proof of access.

Proposed endpoints:
- POST /trips/guest/ creates a guest trip and issues the guest credential cookie.
- GET /trips/guest/{trip_id}/ retrieves a guest trip after cookie proof.
- PATCH /trips/guest/{trip_id}/ updates a guest trip after cookie proof.
- DELETE /trips/guest/{trip_id}/ deletes a guest trip after cookie proof.
- POST /trips/{trip_id}/claim/ claims a guest trip into the authenticated account after credential proof.

The guest token is not returned in JSON, URL parameters or response headers readable by JavaScript. The cookie is HttpOnly. Guest trip expiry, cross-device recovery and exact claim conflict behaviour must be settled before production. Authenticated trip endpoints remain account-scoped.

## Business branches
- Business is the parent provider/organisation.
- BusinessLocation is a physical branch and the public discovery unit.
- Public accommodation and experience records are associated with a BusinessLocation.
- Business members can manage only branches belonging to their parent Business and only within their assigned permissions.
- Public listing review and approval apply to each BusinessLocation.

Proposed owner routes:
- GET /businesses/me/
- GET /businesses/{business_id}/locations/
- POST /businesses/{business_id}/locations/
- PATCH /business-locations/{location_id}/
- POST /business-locations/{location_id}/submit-review/

## Enquiries and provider links
Support both:
- Approved provider phone, email, website and booking links.
- POST /business-enquiries/ to submit a platform-mediated enquiry.
- GET /business-enquiries/mine/ for a signed-in traveller's own enquiry history.
- GET /business-enquiries/ for an authorised business member's inbox, scoped to their managed branches.
- GET /business-enquiries/{id}/ and status update actions for authorised recipients only.

Public enquiries require abuse controls, rate limits, a privacy acknowledgement and a minimum contact field. Enquiry content must not appear in public listing serializers, logs or analytics. Retention and deletion rules must be approved before production.

## Reviews
Public reviews and star ratings are deferred. No public review API or rating aggregates in the first release.

## API implementation note
This addendum records the decisions but does not claim that these endpoints exist. Implement each endpoint with object-level permissions, validation, tests and OpenAPI documentation.


## Initial authentication implementation boundary
The first authentication implementation includes:
- POST /auth/login/ with CSRF protection and server-side session creation.
- POST /auth/logout/ with CSRF protection and server-side session invalidation.
- GET and PATCH /auth/me/ for the signed-in user's basic profile.

Account registration, email verification and password reset are not exposed yet. Their behaviour depends on a confirmed email-verification policy, account recovery rules and an email delivery provider. Do not create active public accounts without settling those decisions. Password change and mandatory staff MFA also remain separate implementation tasks.
