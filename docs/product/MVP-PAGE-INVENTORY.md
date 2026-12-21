# EXPLORE MW MVP Page Inventory and User Journeys

**Version:** 0.1  
**Status:** Proposed for Product Owner review  
**Date:** 2026-12-21  
**Depends on:** Factory Handbook, Decision Log and Reference Library

## 1. Purpose

This document turns the approved EXPLORE MW product direction into a proposed page and journey structure. It is a product-definition artefact, not a final visual design or implementation specification.

The MVP should help travellers discover Malawi, understand practical destination information, organise a trip and contact or visit the relevant booking provider. It should also let tourism businesses request and manage a listing through a controlled workflow.

## 2. MVP experience principles

- Start with destinations and traveller intent, not a wall of generic listings.
- Keep the main navigation short and understandable.
- Make search useful across destinations, accommodation and experiences.
- Show practical information before decorative content.
- Provide list-based discovery as well as maps; maps must not be the only way to find places.
- Make external booking and enquiry actions explicit.
- Never imply that EXPLORE MW has confirmed a reservation.
- Keep business registration and listing management separate from public traveller journeys.
- Keep verified status separate from paid or premium status.
- Design for mobile screens, slower connections and incomplete content.
- Do not invent listing information or use fake reviews, prices, ratings or availability.

## 3. Proposed public navigation

Primary navigation:
1. **Explore** — destination discovery and curated entry points.
2. **Places to stay** — accommodation directory.
3. **Things to do** — experiences and activities.
4. **Plan a trip** — saved places and day-by-day itinerary.
5. **Guides** — editorial destination and practical travel guides.

Persistent actions:
- Search.
- Saved places / trip access.
- Business listing entry point.
- Account access only where a user action requires it.

The final navigation labels should be tested with travellers. Do not add separate top-level items for every content category.

## 4. Proposed page inventory

### Public discovery

| ID | Page | Purpose | Key content and actions |
|---|---|---|---|
| PUB-01 | Home / Explore | Give visitors a useful starting point | Search, featured regions, destination collections, accommodation and experience entry points, useful guides |
| PUB-02 | Search results | Help visitors find relevant places | Query, category filters, region/district filters, result cards, sort, list/map toggle, clear empty state |
| PUB-03 | Regions and destinations index | Browse Malawi geographically | Regions, districts or destination groupings, curated collections |
| PUB-04 | Destination detail | Explain why and how to visit a destination | Overview, verified location, things to do, accommodation nearby, practical information, related guides, source and last-checked date |
| PUB-05 | Accommodation directory | Find places to stay | Filters, cards, location, indicative price only when sourced, facilities only when confirmed, enquiry or provider booking link |
| PUB-06 | Accommodation detail | Evaluate a specific property | Description, approved images, location/map, facilities, contact, external booking link, verification label and last checked date |
| PUB-07 | Experiences directory | Find activities and experiences | Category, location, duration or suitability filters only where data is confirmed, cards and enquiry links |
| PUB-08 | Experience detail | Understand an activity before contacting a provider | Description, provider, location, practical requirements, safety notes where verified, contact/enquiry action |
| PUB-09 | Guides index | Find editorial travel information | Searchable and categorised articles, publication/update dates and author/source information |
| PUB-10 | Guide detail | Provide practical destination intelligence | Article, sources, update date, related places and correction/report action |
| PUB-11 | About and contact | Explain the platform and provide support | Purpose, contact route, correction route, policies and partnership enquiry |

### Traveller account and planning

| ID | Page | Purpose | Key content and actions |
|---|---|---|---|
| TRV-01 | Sign up / sign in | Support saved trips and personal actions | Minimal account fields, clear privacy information and recovery |
| TRV-02 | Saved places | Let a traveller collect places | Saved destinations, stays and experiences; remove and open details |
| TRV-03 | Trip planner | Organise a trip | Create trip, dates optional, add saved/search results, group by day, reorder and remove |
| TRV-04 | Trip detail | Review and edit a plan | Day-by-day itinerary, map/list view, notes, estimated travel information only when sourced |
| TRV-05 | Account settings | Manage account basics | Profile basics, password/security and account deletion request |

A guest may browse without signing in. Account creation should be requested only when saving or syncing a trip requires it.

### Tourism business portal

| ID | Page | Purpose | Key content and actions |
|---|---|---|---|
| BUS-01 | List your business | Explain listing options | Benefits, free basic listing, optional premium explanation, verification is independent |
| BUS-02 | Business registration | Collect initial business details | Business name, category, location, contact, owner/contact person and evidence where required |
| BUS-03 | Business sign in | Secure business access | Authentication and recovery |
| BUS-04 | Business dashboard | Show listing status and next actions | Draft, pending review, approved, changes requested or suspended; listing completeness |
| BUS-05 | Edit listing | Maintain public information | Description, location, contact, facilities/offer details, images and external booking/enquiry links |
| BUS-06 | Verification request | Submit evidence for review | Evidence checklist, consent, submission status and review feedback |
| BUS-07 | Enquiries and referrals | Understand activity generated by EXPLORE MW | Only show events the platform can actually measure, with clear definitions; no fabricated analytics |
| BUS-08 | Premium options | Explain optional paid features | Feature descriptions, terms and contact/payment process only after commercial model is approved |

### Administration and editorial operations

| ID | Page | Purpose | Key content and actions |
|---|---|---|---|
| ADM-01 | Admin sign in | Restrict access to authorised staff | Secure authentication and appropriate second factor |
| ADM-02 | Admin overview | Show operational queues | Pending listings, verification requests, content submissions, reports and system status |
| ADM-03 | Listing review | Review business submissions | Evidence, duplicate checks, approve, request changes, reject or suspend with audit trail |
| ADM-04 | Verification review | Assess verification evidence | Separate decision, reviewer, reason and timestamp |
| ADM-05 | Content management | Manage destinations and guides | Draft, edit, review, publish, archive and schedule where supported |
| ADM-06 | Community moderation | Handle traveller contributions | Review, hide, reject, restore and record reasons |
| ADM-07 | User and access management | Control staff access | Role assignment, access revocation and audit history |

## 5. Core user journeys

### Journey A: Discover a destination

1. Traveller lands on Home / Explore.
2. Traveller browses a region, collection or uses search.
3. Traveller opens a destination detail page.
4. Traveller reviews overview, location, practical information and related places.
5. Traveller saves the destination or continues to accommodation and experiences.

**Success condition:** Traveller can understand the destination and identify a useful next action without needing to interpret unclear interface elements.

### Journey B: Find accommodation and contact a provider

1. Traveller opens Places to stay or searches directly.
2. Traveller filters by location and confirmed attributes.
3. Traveller opens a property detail page.
4. Traveller reviews available information, location and verification status.
5. Traveller follows the provider's booking link or sends an enquiry.

**Success condition:** The traveller reaches the actual provider with no false claim that a room is available or a booking is confirmed.

### Journey C: Build a simple trip

1. Traveller browses destinations, stays and experiences.
2. Traveller saves relevant places.
3. Traveller opens Plan a trip and creates a trip.
4. Traveller adds places and assigns them to days.
5. Traveller reorders or removes items.
6. Traveller reviews the plan in list and map views.
7. Traveller follows provider links to arrange the actual services.

**Success condition:** A traveller can create and revisit a useful itinerary without EXPLORE MW pretending to know live availability or guaranteed journey times.

### Journey D: Register a tourism business

1. Business owner opens List your business.
2. Owner reviews free and optional premium listing information.
3. Owner submits business details and required evidence.
4. Submission enters the review queue.
5. Admin checks for completeness, duplicates and supporting evidence.
6. Admin approves, requests changes or rejects with a recorded reason.
7. Owner receives the status and can edit permitted listing fields.

**Success condition:** Public listings are controlled and business owners understand their listing and verification status.

### Journey E: Submit and moderate community information

1. Traveller submits a review, correction or contribution.
2. Platform validates and stores it as pending moderation where required.
3. Moderator checks relevance, abuse, personal information and factual claims.
4. Moderator approves, edits where policy permits, rejects or requests clarification.
5. The action is recorded and the contributor receives an appropriate status.

**Success condition:** Community contributions improve the platform without allowing unreviewed harmful or misleading information to become public.

## 6. Shared interface states

Every applicable page should define:
- Loading state.
- Successful content state.
- Empty state.
- Error state with a useful retry or recovery action.
- Offline or weak-network behaviour where practical.
- Missing optional data behaviour.
- Unavailable or removed listing behaviour.
- Permission-denied state.
- Pending, approved, changes-requested, rejected and suspended states where relevant.

## 7. Cross-cutting requirements

### Search and filters
- Search across destinations, accommodation and experiences.
- Filters must reflect real stored fields.
- Show active filters and provide a clear reset.
- Avoid empty filter options that imply unavailable data.
- Define a transparent default sort order.

### Maps
- Provide a list alternative.
- Validate coordinates and use a consistent coordinate reference.
- Do not show a pin when location is unknown or unverified.
- Clearly distinguish a destination area from a precise business location.
- Respect OpenStreetMap attribution and applicable tile-provider usage policies.

### Content and trust
- Store source/provenance, last checked date and editor/contributor.
- Separate listing approval from verification.
- Label sponsored placements.
- Provide a report/correction route.
- Keep public claims about access, safety, prices and operating hours evidence-based.

### Accessibility and performance
- Keyboard-accessible navigation and controls.
- Visible focus states and appropriate contrast.
- Semantic headings and form labels.
- Responsive layouts and optimised images.
- Avoid making maps, animation or large imagery mandatory for task completion.

## 8. Explicit MVP exclusions

Unless separately approved, do not build:
- Native iOS or Android apps.
- An in-platform reservation or ticketing engine.
- A payment gateway, wallet or escrow system.
- Real-time inventory or availability claims without a reliable provider integration.
- Unmoderated public publishing.
- A complex social network or direct messaging system.
- AI-generated destination facts published without human verification.
- Complex loyalty, rewards or travel-package checkout.
- Advanced personalisation based on sensitive personal profiles.

## 9. Open product decisions

The following require a separate decision before implementation:
1. Whether traveller reviews are included in the first public release or deferred.
2. Whether guest trip plans are stored locally or require an account.
3. Exact business verification evidence and review policy.
4. Whether business enquiries are handled by external links, a platform contact form or both.
5. Premium feature definitions, pricing and payment operations.
6. Which destination and listing fields are mandatory at launch.
7. Whether admin access requires mandatory MFA for every staff role.

## 10. Review checklist

- [ ] Confirm the proposed public navigation.
- [ ] Confirm the public page inventory and MVP exclusions.
- [ ] Confirm the first traveller journeys.
- [ ] Confirm the business registration and verification workflow.
- [ ] Decide the open product questions.
- [ ] Convert approved journeys into wireframes and acceptance criteria.
- [ ] Update the Decision Log for material product decisions.

**Approval note:** This inventory is proposed. Do not treat it as final scope until the Product Owner reviews and approves it.
