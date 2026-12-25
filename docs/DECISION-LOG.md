# EXPLORE MW Decision Log

This log records approved decisions and material changes. Proposals remain proposals until approved by the Product Owner.

## D-001 — Product identity and positioning
- **Date:** 2026-12-20
- **Status:** Approved
- **Decision:** Name the platform EXPLORE MW.
- **Positioning:** Tourism discovery, planning and experiences.
- **Tagline:** Discover Malawi. Experience more.
- **Scope:** Malawi first, Africa later.

## D-002 — Audience
- **Date:** 2026-12-21
- **Status:** Approved
- **Decision:** Serve domestic and international travellers with equal attention.

## D-003 — Booking approach
- **Date:** 2026-12-21
- **Status:** Approved
- **Decision:** Connect travellers to existing booking providers and business enquiry channels.
- **Constraint:** An outbound click or enquiry must never be presented as a confirmed booking.

## D-004 — Business model
- **Date:** 2026-12-21
- **Status:** Approved
- **Decision:** Free basic business listings with paid premium features.
- **Constraint:** Paid status must not imply verified status. Sponsored placements must be labelled.

## D-005 — Content model
- **Date:** 2026-12-21
- **Status:** Approved
- **Decision:** Combine editorial content with community contributions.
- **Constraint:** Apply moderation, source checking and correction processes.

## D-006 — Geographic launch
- **Date:** 2026-12-21
- **Status:** Approved
- **Decision:** Build a nationwide Malawi information architecture and populate priority destinations first.

## D-007 — Product factory
- **Date:** 2026-12-21
- **Status:** Approved
- **Decision:** Operate an AI-powered product factory with human approval.
- **Constraint:** Human approval is required for product scope, major architecture decisions, sensitive data use, commercial commitments and production releases.

## D-008 — Documentation home
- **Date:** 2026-12-21
- **Status:** Approved
- **Decision:** Keep product and factory documentation in the existing GitHub repository Franciskelvinmkanda/EXPLORE-MW.
- **Rationale:** Maintain one source of truth alongside the product code.

## D-009 — Google AI Studio in the toolchain
- **Date:** 2026-12-21
- **Status:** Approved
- **Decision:** Include Google AI Studio for Gemini experimentation, prompt evaluation, multimodal exploration and rapid prototyping.
- **Architecture boundary:** AI Studio Build mode prototypes do not replace the approved React + Django + PostgreSQL architecture without a separately approved architecture decision.

## D-010 — Initial technology direction
- **Date:** 2026-12-21
- **Status:** Proposed baseline
- **Decision:** React frontend, Python/Django/DRF backend, PostgreSQL, OpenStreetMap/Leaflet and Cloudflare R2.
- **Status note:** Validate architecture and service costs before production implementation. Material changes require an architecture decision record and Product Owner approval.

---

## Decision record template

### D-XXX — Short title
- **Date:**
- **Status:** Proposed / Approved / Rejected / Superseded
- **Context:**
- **Decision:**
- **Alternatives considered:**
- **Rationale:**
- **Consequences:**
- **Approver:**

## D-011 — Backend foundation decisions
- **Date:** 2026-12-21
- **Status:** Approved
- **Decisions:**
  - Deploy React and Django API under the same registered domain family. Use Django sessions with Secure, HttpOnly cookies and CSRF protection.
  - Defer public traveller reviews and star ratings until after the initial release.
  - Allow guest trip planning using unguessable guest credentials, expiry and a safe claim/transfer flow when a guest registers. Never expose guest credentials in URLs, logs or analytics.
  - Support multiple physical branches under one Business parent. Each branch is a separate BusinessLocation with its own address, coordinates and public contact details.
  - Support external provider contact/booking links and platform-mediated business enquiries. Enquiries require abuse controls, a privacy notice, restricted access and a retention/deletion policy before production.
- **Consequences:** Update schema and API contract before implementing affected domain models. Do not implement evidence uploads or public reviews in this foundation stage.
