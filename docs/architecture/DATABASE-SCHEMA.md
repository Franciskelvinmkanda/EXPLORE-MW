# EXPLORE MW Proposed Database Schema

**Version:** 0.1  
**Status:** Proposed for Product Owner and technical review  
**Date:** 2026-12-21  
**Related document:** [Backend Architecture](BACKEND-ARCHITECTURE.md)

## 1. Schema goals

The database should support a trusted Malawi tourism directory and practical trip planning without introducing booking, payment or social-network complexity.

Design priorities:
- Clear ownership and relationships.
- Structured, searchable destination and business information.
- Separate publication, listing approval, verification and premium status.
- Traceable content moderation and administrative decisions.
- Minimal collection of personal data.
- A schema that can grow without requiring microservices.

PostgreSQL is the proposed production database. UUID primary keys are recommended for records exposed through public APIs. Internal lookup tables may use integer keys if there is a clear operational benefit.

## 2. Relationship overview

```text
Region 1 ─── * District 1 ─── * Destination
                                  |
                                  | * to *
                                  |
                               Business
                                  |
                    +-------------+-------------+
                    |                           |
             Accommodation 1:1             Experience 1:1

User 1 ─── * Business (owner / authorised manager)
User 1 ─── * Trip 1 ─── * TripDay 1 ─── * TripItem
User 1 ─── * SavedPlace

Guide * ─── * Destination
Business 1 ─── * ListingSubmission
Business 1 ─── * VerificationRequest
User 1 ─── * Contribution
StaffUser 1 ─── * ModerationDecision
```

This is a conceptual relationship map. Exact through tables, deletion rules and optional relationships must be finalised during model design.

## 3. Accounts

### User
Use a custom Django user model from the beginning, even if the first release only needs email and password.

Proposed fields:
- id (UUID)
- email (unique, normalised)
- password (Django password hash)
- first_name (optional)
- last_name (optional)
- is_active
- is_staff
- date_joined
- last_login

Do not add date of birth, gender, passport information or other sensitive profile fields without a proven product requirement.

### UserProfile
- id
- user (one-to-one)
- display_name (optional)
- preferred_language (optional; do not infer)
- created_at
- updated_at

Roles should be managed through Django groups and permissions rather than a single role text field on the user. A user may legitimately be both a traveller and a business owner.

## 4. Geography and destinations

### Region
- id
- name
- slug (unique)
- description (optional)
- sort_order
- is_active

### District
- id
- region (foreign key)
- name
- slug
- is_active
- unique region + slug

### Destination
- id
- district (foreign key; nullable only where location is genuinely not yet classified)
- name
- slug (unique)
- summary
- description
- destination_type (controlled vocabulary)
- latitude (decimal, nullable until verified)
- longitude (decimal, nullable until verified)
- address_or_locality (optional)
- practical_information (optional structured content)
- publication_status (draft, in_review, published, archived)
- featured_rank (nullable; editorial control, not a quality score)
- created_by
- updated_by
- published_at
- created_at
- updated_at

Coordinates must be validated as a pair and within valid geographic ranges. A missing coordinate must not create a fake map pin.

### DestinationImage
- id
- destination (foreign key)
- storage_key
- alt_text
- caption (optional)
- source_name
- source_url
- licence_or_permission_note
- sort_order
- is_primary
- review_status
- created_at

Only approved images with documented source and usage permission may be published. Do not store a remote image URL as if it were a locally owned asset.

### DestinationFactSource
- id
- destination (foreign key)
- fact_key
- source_name
- source_url
- checked_at
- checked_by
- notes (private, optional)

Use this for important changeable or practical facts where a source trail is necessary. Do not turn every sentence into an individual database record.

## 5. Tourism businesses

### Business
- id
- owner (foreign key to User)
- name
- slug (unique)
- category (controlled vocabulary)
- short_description
- description
- phone (optional)
- email (optional)
- website_url (optional)
- booking_url (optional)
- enquiry_url (optional)
- latitude (nullable)
- longitude (nullable)
- locality (optional)
- district (optional foreign key)
- listing_status (draft, submitted, in_review, changes_requested, approved, rejected, suspended, archived)
- verification_status (not_requested, pending, verified, rejected, expired, suspended)
- premium_status (free, premium, sponsored; commercial rules still require approval)
- public_contact_preference (controlled choice)
- created_at
- updated_at
- approved_at (nullable)

The owner field identifies the primary account. If multiple staff members need access to one business, introduce a BusinessMembership table with explicit permissions rather than sharing logins.

Do not use premium status as evidence of verification or listing quality. Sponsored placement must be visibly labelled.

### BusinessMembership (optional for MVP)
- id
- business
- user
- permission_group
- invited_by
- accepted_at
- is_active

Only include this in the first migration if multi-user business access is confirmed as necessary.

### BusinessDestination
- id
- business
- destination
- relationship_type (located_in, serves, nearby, operates_at)
- is_primary
- unique business + destination + relationship_type

This supports a business serving a destination without incorrectly asserting that it is physically located inside it.

### BusinessImage
- id
- business
- storage_key
- alt_text
- caption (optional)
- source_name
- source_url
- permission_note
- sort_order
- is_primary
- review_status
- created_at

## 6. Accommodation and experiences

### AccommodationProfile
One-to-one with Business.
- id
- business
- accommodation_type (hotel, lodge, guesthouse, campsite, hostel, other)
- room_information (optional structured content)
- check_in_information (optional, sourced)
- check_out_information (optional, sourced)
- price_from (nullable decimal)
- price_currency (nullable)
- price_checked_at (nullable)
- amenities (many-to-many through a controlled Amenity table)
- created_at
- updated_at

Do not imply live availability. Price fields must be nullable and accompanied by currency and last-checked information. If the price cannot be maintained reliably, omit it from public display.

### Amenity
- id
- name
- slug (unique)
- category (optional)

### ExperienceProfile
One-to-one with Business.
- id
- business
- experience_type (controlled vocabulary)
- duration_text (optional)
- suitability_notes (optional)
- requirements (optional)
- safety_information (optional, source checked)
- price_from (nullable decimal)
- price_currency (nullable)
- price_checked_at (nullable)
- created_at
- updated_at

Do not publish unverified safety, age suitability, accessibility or price claims.

## 7. Editorial content

### Guide
- id
- title
- slug (unique)
- summary
- body (structured rich text or safely sanitised HTML/Markdown)
- author (user or editorial author record)
- publication_status (draft, in_review, published, archived)
- published_at
- updated_at
- created_at

### GuideDestination
- id
- guide
- destination
- unique guide + destination

### EditorialSource
- id
- guide
- source_name
- source_url
- checked_at
- notes (optional)

### EditorialAuthor (optional)
Use if public authorship should not expose staff user accounts. Do not create this table unless the editorial workflow needs it.

## 8. Trip planning

### Trip
- id
- user (foreign key)
- title
- start_date (nullable)
- end_date (nullable)
- notes (optional, private)
- created_at
- updated_at

### TripDay
- id
- trip
- date (nullable for flexible day sequence)
- day_number
- title (optional)
- sort_order
- unique trip + day_number

### TripItem
- id
- trip_day
- item_type (destination, business, experience)
- destination (nullable foreign key)
- business (nullable foreign key)
- experience (nullable foreign key)
- title_snapshot (for graceful display if source content is later renamed)
- notes (optional)
- sort_order
- created_at

Exactly one target reference must be populated and it must agree with item_type. Enforce this with model validation and, where practical, database constraints. If the implementation becomes awkward, use separate explicit item tables instead of a fragile generic relation.

### SavedPlace
- id
- user
- destination (nullable)
- business (nullable)
- created_at

Exactly one of destination or business must be set. Add a unique constraint so a user cannot save the same place twice. Experience saving may be added by extending this model or using an explicit saved-experience relation after the MVP scope is confirmed.

Guest trip persistence is an open product decision. Do not add anonymous long-lived trip records until privacy, expiry and recovery behaviour are defined.

## 9. Submissions, verification and moderation

### ListingSubmission
- id
- business (nullable until the initial submission creates it)
- submitted_by
- submission_type (new_listing, listing_update)
- submitted_payload (validated JSON snapshot)
- status (submitted, in_review, changes_requested, approved, rejected)
- reviewer (nullable user)
- reviewer_note (private)
- submitted_at
- reviewed_at

A submitted snapshot preserves what was reviewed. Do not treat arbitrary JSON as trusted or publish it without validation.

### VerificationRequest
- id
- business
- submitted_by
- status (pending, in_review, verified, rejected, expired, withdrawn)
- evidence_summary (non-sensitive)
- reviewer
- decision_reason (private)
- submitted_at
- reviewed_at
- expires_at (nullable)

### VerificationEvidence
- id
- verification_request
- storage_key (private object storage)
- evidence_type
- uploaded_by
- uploaded_at
- retention_until (nullable)
- deletion_status

Only create this model after the verification policy defines which evidence is necessary, who may access it and when it must be deleted. Prefer not to collect identity documents unless legally or operationally necessary.

### Contribution
- id
- submitted_by (nullable for permitted anonymous correction reports)
- contribution_type (correction, review, travel_tip, other)
- destination (nullable)
- business (nullable)
- body
- status (pending, in_review, approved, rejected, removed)
- created_at

Reviews and ratings are not confirmed for MVP. Keep this contribution model generic only if the moderation workflow needs to support multiple contribution types. Do not publish ratings until a separate review policy is approved.

### ModerationDecision
- id
- contribution (nullable)
- listing_submission (nullable)
- moderator
- action
- reason
- created_at

At least one target must be present. Keep an immutable decision history for moderation and verification actions rather than overwriting the only record of what happened.

## 10. Enquiries and referral events

These models are optional and require a privacy and analytics decision before implementation.

### BusinessEnquiry
- id
- business
- sender_name (optional)
- sender_email_or_phone (optional)
- message
- consent_record
- status
- created_at
- retention_until

Collect only the contact details needed to respond. Protect enquiry content from public API access and define deletion periods.

### ReferralEvent
- id
- business
- destination (optional)
- event_type (booking_link_click, website_click, phone_click, enquiry_click)
- occurred_at
- anonymous_session_reference (optional, privacy reviewed)

Do not describe link clicks as bookings or confirmed customers. Avoid storing full IP addresses or unnecessary tracking identifiers.

## 11. Shared fields and database conventions

Common fields where appropriate:
- created_at
- updated_at
- created_by
- updated_by

Conventions:
- Use explicit foreign-key deletion behaviour. Prefer PROTECT for referenced public records and deliberate archival for content with trip references.
- Use unique constraints for slugs and natural keys.
- Add indexes for publication status, category, district, foreign keys and common search fields.
- Store money as Decimal, never floating point.
- Store timestamps as timezone-aware values.
- Keep country and currency values explicit if future expansion requires them.
- Avoid unbounded free-text fields for categories and statuses.
- Use controlled vocabularies with documented allowed values.
- Avoid hard deletion of records referenced by published content or itineraries. Define archive and tombstone behaviour.

## 12. Search and geographic data

Initial search can use PostgreSQL indexes and full-text search. Candidate indexed fields:
- destination name and summary
- business name and description
- experience type
- accommodation type
- district and region
- guide title and body

Store latitude and longitude as validated decimal values initially. PostGIS is a possible later addition if radius search, spatial filtering or complex map queries justify it. Do not add PostGIS merely because the product has a map.

## 13. Seed data and provenance

Development fixtures may include illustrative records, but every record must be clearly marked as test data and excluded from production. Production seed content must be researched, sourced and reviewed.

For public content and images, retain:
- Source or provider.
- Source URL where available.
- Permission/licence basis for media.
- Last checked date for facts likely to change.
- Reviewer or responsible editor.

Do not seed fake reviews, ratings, operating hours, room prices, availability or business verification.

## 14. Open schema decisions

Resolve before the relevant migrations are created:
1. Are reviews and ratings in the MVP?
2. Can a guest create a trip before registering?
3. Does a business have one location or multiple branches in the MVP?
4. Can business owners manage listings through multiple user accounts?
5. Which business verification evidence is required and how long is it retained?
6. Will enquiries be stored by EXPLORE MW or routed directly to the business?
7. Are experience providers always represented as Business records?
8. Which fields are mandatory for destination and business publication?
9. Should saved experiences be supported in the first trip planner release?
10. Is PostGIS needed at launch or can it be deferred?

## 15. Review checklist

- [ ] Every table has a clear purpose and owner.
- [ ] Public and private fields are separated.
- [ ] Listing approval, verification and premium status are independent.
- [ ] User ownership and staff permissions are enforceable.
- [ ] Status transitions are documented.
- [ ] Sensitive evidence has a defined access and retention policy.
- [ ] Deletion and archival behaviour is defined.
- [ ] Search and map requirements are supported without premature infrastructure.
- [ ] MVP scope is separated from optional future features.
- [ ] Schema has been reviewed before migrations are generated.

This document describes a proposed schema. It does not mean migrations or database tables have been created.
