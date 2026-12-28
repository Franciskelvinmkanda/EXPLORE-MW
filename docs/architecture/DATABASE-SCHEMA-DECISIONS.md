# EXPLORE MW Schema Decisions for the Initial Backend

**Version:** 0.1  
**Status:** Approved design direction; detailed model review required  
**Date:** 2026-12-21

This addendum records the Product Owner's decisions that supersede conflicting open questions in DATABASE-SCHEMA.md. The detailed field list remains subject to model-level review before migrations.

## 1. Business and branches

Use two levels:

### Business
Represents the parent provider or organisation:
- id (UUID)
- name and canonical slug
- category
- owner and membership relationships
- business-level verification and commercial status
- created_at and updated_at

### BusinessLocation
Represents an independently discoverable physical branch:
- id (UUID)
- business (foreign key)
- name/display_name
- slug unique within the relevant public namespace
- description and public contact fields
- address/locality, district and optional validated coordinates
- listing/publication status
- created_at and updated_at

A Business has many BusinessLocations. A BusinessLocation has its own address, map pin, public contact links and review state. AccommodationProfile and ExperienceProfile attach to a BusinessLocation. BusinessMember grants a user explicit permissions at the parent Business level, with branch scope available if needed.

Do not duplicate the parent Business to represent a branch. Do not allow a branch to become public merely because its parent is approved.

## 2. Guest and account-owned trips

A Trip supports exactly one ownership mode:
- Account-owned: user is set and guest credential fields are empty.
- Guest-owned: user is null, a guest credential hash is set and expires_at is set.

Never use the trip UUID as an authentication secret. Generate a high-entropy random secret, store only its hash and deliver the raw secret through a Secure, HttpOnly cookie. Do not place it in a URL or logs.

A guest trip needs:
- guest_token_hash
- guest_expires_at
- optional claimed_at audit timestamp

Claiming a trip must verify the guest secret, lock the trip during transfer, assign the authenticated user and invalidate the guest credential atomically. Add database constraints so account-owned and guest-owned modes cannot both be active or both be absent.

The initial guest expiry period remains a pre-production decision. Do not silently assume indefinite retention.

## 3. Enquiries

BusinessEnquiry is a private record associated with a BusinessLocation and a provider recipient. Collect only the minimum fields required to respond, such as sender name, email or phone (at least one contact route), message, consent/privacy acknowledgement, status and timestamps.

Access:
- The submitting traveller may retrieve their own enquiry status if an account is involved.
- Authorised members of the owning Business may read enquiries for their locations.
- Staff access requires a dedicated permission and audit trail.
- Public endpoints never return enquiry content or contact details.

Add retention/deletion support before production. Rate-limit public submission and protect against spam. An enquiry is not a booking.

## 4. Reviews and ratings

Public traveller reviews and star ratings are deferred. Do not include public review tables, rating aggregates or review endpoints in the initial migrations/API. Community corrections and moderated travel tips remain separate contribution workflows.

## 5. Saved places

Support destinations, BusinessLocations and Experiences. Use explicit foreign keys or a validated typed target pattern with a database constraint ensuring exactly one target is populated. Prevent duplicate saves per user/target. Guest saved places are not automatically implied by guest trip support.



## 6. Destination coordinate integrity

Destination coordinates are optional. When present, latitude and longitude must both be populated. Latitude is constrained to the range -90 through 90 and longitude to -180 through 180. The initial backend enforces these rules in model validation and PostgreSQL check constraints. Coordinates remain subject to source and accuracy review before a destination is published.
