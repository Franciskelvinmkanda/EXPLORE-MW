# EXPLORE MW Reference Library

**Version:** 1.0  
**Status:** Initial research register  
**Purpose:** Record comparable products and repositories, assess what can be learned from them, and prevent unreviewed copying or scope drift.

## 1. How to use this library

EXPLORE MW will study existing products for proven patterns in tourism discovery, destination pages, maps, trip planning, business onboarding, content operations and moderation.

A reference is not an implementation instruction. Before adopting code, dependencies, assets or a design pattern, the team must:
1. Inspect the actual source files and current implementation.
2. Confirm the repository's licence and any third-party asset or data licences.
3. Check maintenance, security, dependency health and test coverage.
4. Compare the pattern with EXPLORE MW's approved product scope and architecture.
5. Record the proposed adoption and obtain approval where it changes architecture, product scope or user experience.
6. Adapt the pattern to Malawi's destinations, connectivity, providers and traveller needs.

Do not copy branding, photography, written content, datasets or proprietary assets. Public availability on GitHub does not automatically grant reuse rights.

## 2. Initial repository shortlist

### A. Smart Tourism Mapping System

Repository: https://github.com/marasinianjali/smart-tourism-mapping-system

**Why it matters:** Closest initial architecture reference. Its README describes Django REST Framework, React, PostgreSQL/PostGIS and Leaflet. Documented capabilities include destination browsing, category and province filters, nearby places, routing, multi-day itineraries, reviews, place management and review moderation.

**Study these areas:**
- Django app boundaries and tourism data models.
- Destination and category APIs.
- Map markers, nearby-place queries and routing UX.
- Review submission and moderation.
- Admin approval workflow for tourism places.
- Whether PostGIS adds enough value for our first release.

**EXPLORE MW relevance:** High for architecture and map-led discovery. The repository describes itself as under active development and does not show screenshots in its README. We must inspect implementation and tests before judging quality.

**Licence status:** Not confirmed in this initial README-level review. Do not reuse code until a licence is verified.

### B. MyHoliday

Repository: https://github.com/learnerxuan/MyHoliday

**Why it matters:** Broad traveller journey reference. Its README documents destination discovery, filters, destination details, external booking links, preference-based recommendations, AI itinerary planning, saved itineraries, maps, guide coordination and admin tools.

**Study these areas:**
- Destination catalogue and detail-page information hierarchy.
- Search and preference filters.
- Itinerary intake, editing, autosave and map presentation.
- Admin workflows for destination and contributor management.
- How the application structures traveller and guide roles.

**EXPLORE MW relevance:** High for discovery and planning flows. Its guide marketplace, internal mock transactions, chat and payment-related workflow are outside our initial scope. Do not import those features by default.

**Architecture note:** This project uses Next.js, Supabase and a Node.js application layer. It is a product and interaction reference, not a reason to replace our proposed React + Django + PostgreSQL direction.

**Licence status:** Not confirmed in this initial README-level review. Do not reuse code until a licence is verified.

### C. Globetrotter / Travel Agency

Repository: https://github.com/pavich5/Travel-Agency

**Why it matters:** Useful interface and product-flow reference. Its README describes a responsive travel agency experience with destination-led pages, searchable offers, trip details, saved trips, booking checkout, account history, a journal and a travel planner.

**Study these areas:**
- Homepage hierarchy and destination-led discovery.
- Searchable offer cards and filters.
- Responsive destination and trip detail pages.
- Saved-trip interactions and account navigation.
- Test coverage for mobile navigation and checkout edge cases.

**EXPLORE MW relevance:** Medium to high for interface patterns. Its commercial checkout and package-selling model are not our initial booking model. EXPLORE MW should direct users to existing providers or enquiries rather than imply that it owns inventory or confirms reservations.

**Licence status:** The repository identifies an MIT licence. Verify the current LICENSE file and preserve required notices before any code reuse. This does not grant rights to third-party assets or content.

### D. TravelPlanner

Repository: https://github.com/AlexyQuere/TravelPlanner

**Why it matters:** A focused reference for map-based itinerary planning, place categories, accommodation and activity selection, timeline organisation and trip budgeting.

**Study these areas:** itinerary timeline interactions, map/list coordination, place selection and the clarity of trip organisation.

**EXPLORE MW relevance:** Medium. Assess whether any of these interactions simplify the first trip-planning experience without creating unnecessary complexity.

**Licence status:** Not yet checked. No code reuse until verified.

### E. Travel Unbounded

Repository: https://github.com/ananyadarna/travelUnbounded

**Why it matters:** A possible reference for destination packages, enquiry capture, catalogue administration and AI-assisted itinerary planning.

**Study these areas:** content catalogue structure, enquiry journey, admin content operations and boundaries around AI-generated travel suggestions.

**EXPLORE MW relevance:** Medium. The product's package and enquiry model may inform future business features, but must not turn our initial platform into an unverified booking marketplace.

**Licence status:** Not yet checked. No code reuse until verified.

## 3. Initial assessment

| Reference | Strongest learning area | Fit | Important caution |
|---|---|---:|---|
| Smart Tourism Mapping System | Django + React tourism architecture, GIS and moderation | High | Verify implementation, tests and licence |
| MyHoliday | Discovery, saved itineraries and AI planning | High | Marketplace and mock payment are out of scope |
| Globetrotter | Responsive travel interface and traveller journeys | Medium-high | Checkout model differs; MIT licence still requires notice compliance |
| TravelPlanner | Map and itinerary interactions | Medium | Inspect quality and licence |
| Travel Unbounded | Catalogue, enquiries and AI planning | Medium | Validate scope and licence |

This is an initial README-level review, not a complete source-code, security or legal audit. No repository has been approved as a dependency or copied into EXPLORE MW.

## 4. Reference Intelligence Studio

**Mission:** Turn external examples into evidence-based product and engineering decisions.

**Responsibilities:**
- Find relevant tourism platforms, open-source repositories and adjacent products.
- Maintain a shortlist with source links and review dates.
- Inspect product journeys, code structure, data models, APIs, integrations and admin workflows.
- Check licences, maintenance signals, dependency risks, tests and security posture.
- Capture useful patterns and explain trade-offs.
- Recommend whether to adopt, adapt, study further or reject each pattern.
- Update product requirements, design references and technical decisions only after approval.

**Required outputs:**
- Reference Library (this document).
- Product and UX teardown notes.
- Architecture comparison notes.
- Licence and reuse checks.
- Approved pattern register.
- Follow-up tasks linked to the product backlog.

## 5. Reference review template

Use this template for each new candidate:

- **Product/repository:**
- **URL:**
- **Review date:**
- **Product purpose and audience:**
- **Relevant journeys:**
- **Frontend structure:**
- **Backend and API structure:**
- **Data model:**
- **Maps and location services:**
- **Content and admin tools:**
- **Testing and accessibility:**
- **Maintenance and dependency health:**
- **Licence and asset rights:**
- **Useful patterns:**
- **Risks and limitations:**
- **Fit with EXPLORE MW:**
- **Recommendation:** Adopt pattern / Adapt pattern / Study further / Reject
- **Approval and decision record:**

## 6. Rules for adoption

- Prefer learning from a pattern over copying an entire application.
- Keep EXPLORE MW's approved architecture unless a written architecture decision changes it.
- Keep booking availability and confirmation with the actual booking provider.
- Keep paid placement separate from verification.
- Do not publish unverified destination, business, price, safety or travel information.
- Use OpenStreetMap and other data only under their applicable attribution and licence requirements.
- Never place API keys or credentials in reference notes or source control.
- Record accepted patterns in the decision log and link implementation tasks to the relevant reference.

## 7. Next review actions

1. Inspect the Smart Tourism Mapping System backend and frontend directories, models, API views, tests and licence.
2. Inspect MyHoliday's destination, itinerary, AI and admin implementation, while excluding its out-of-scope marketplace/payment features.
3. Inspect Globetrotter's shared components, page structure, responsive styles and tests.
4. Review TravelPlanner and Travel Unbounded only after the first three reviews identify gaps.
5. Produce an approved EXPLORE MW page inventory and architecture comparison before implementation begins.

## 8. Source inspection notes

These findings come from a limited inspection of selected source files on the repositories' default branches. They are review leads, not a full security audit.

### Smart Tourism Mapping System

**Confirmed structure:** Separate Django apps for accounts, common functionality and tourism; the tourism app contains models, serializers, views, permissions, migrations and a test module. The frontend has dedicated map components and map pages.

**Useful patterns to study:**
- Separate place, category, district, image and review models.
- A status-based place approval workflow with approver and approval timestamp.
- Public read filtering to approved and active places.
- Explicit geospatial location field for distance queries.
- Map interactions split into focused components.

**Risks and limitations observed:**
- The inspected tourism `tests.py` contains only the Django test import and placeholder comment. The README's feature claims therefore should not be interpreted as evidence of meaningful automated coverage.
- The inspected `TouristPlaceSerializer` exposes workflow fields such as status, approver and approval timestamp without declaring them read-only in the shown serializer. This needs a careful write-permission review before copying the pattern.
- The `TouristPlace.save()` override calls the parent save only inside a truthiness check for latitude and longitude. A missing or zero coordinate may prevent the record from being saved. This is a pattern to avoid.
- The radius endpoint converts query parameters directly to floats in the inspected view. EXPLORE MW should validate coordinate ranges and radius limits through serializers before querying.
- The inspected review permission class restricts writes to selected administrative roles. Confirm intended traveller review behaviour before adopting it.
- The repository tree did not show a top-level licence file. Treat reuse rights as unconfirmed.

**Decision:** Study its domain separation and geospatial approach. Do not copy its implementation as-is. Use serializer-level validation, explicit read-only workflow fields, object-level permissions and real automated tests in EXPLORE MW.

### MyHoliday

**Confirmed structure:** Next.js App Router, Supabase migrations, destination API, itinerary planner and dedicated admin routes for travellers, guides and marketplace operations.

**Useful patterns to study:**
- Destination queries that combine user-selected filters with stored traveller-interest signals.
- A distinct itinerary workspace with chat, itinerary and map views.
- Coordinate sanitisation before placing generated itinerary items on a map.
- A consolidated SQL migration and explicit row-level security policies (review the full policies before relying on them).

**Risks and limitations observed:**
- The inspected destination route uses saved itineraries, interaction history and planner sessions to infer preferences. This is a potentially useful later personalisation pattern, but it requires clear consent, data minimisation and transparent controls.
- The inspected profile schema includes date of birth, nationality and dietary information. EXPLORE MW should not collect such data unless a defined feature genuinely requires it.
- The destination route includes a weighted-random fallback. We should prefer clear, explainable ordering for the initial destination catalogue rather than introduce unexplained ranking.
- Its database schema contains marketplace and transaction entities that are outside our initial product scope.
- The repository tree did not show a top-level licence file. Treat reuse rights as unconfirmed.

**Decision:** Study destination discovery, trip-planner layout and coordinate validation. Do not adopt the profile data collection, marketplace or transaction model as default.

### Globetrotter / Travel Agency

**Confirmed:** The repository includes a top-level MIT licence. The inspected licence requires retaining the copyright and permission notice in copies or substantial portions of the software.

**Decision:** Interface and test-structure reference only for now. Any code reuse still requires file-level review and checking third-party assets, dependencies and data rights separately.

## 9. Updated recommendation

The strongest learning combination remains:
1. Smart Tourism Mapping System for Django tourism-domain structure and geospatial concepts, while avoiding the issues noted above.
2. MyHoliday for traveller discovery and itinerary interaction patterns, while keeping its marketplace and broad personal-data model out of scope.
3. Globetrotter for responsive page and component patterns, with its MIT notice preserved if any code is later reused.

No source code has been copied into EXPLORE MW. These repositories are learning references only.
