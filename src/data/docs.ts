import readmeRaw from '../../README.md?raw';

const docModules = import.meta.glob<string>('../../docs/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export interface RepoDoc {
  id: string;
  path: string;
  title: string;
  group: 'Overview' | 'Governance & Factory' | 'Product' | 'Architecture' | 'API';
  summary: string;
  statusNote: string;
  content: string;
}

const DOC_META: Record<
  string,
  { title: string; group: RepoDoc['group']; summary: string; statusNote: string; order: number }
> = {
  'README.md': {
    title: 'Project Overview (README)',
    group: 'Overview',
    summary: 'Positioning, product principles, documentation index, and initial tech direction.',
    statusNote: 'Source of truth',
    order: 1,
  },
  'docs/FACTORY-HANDBOOK.md': {
    title: 'Factory Handbook',
    group: 'Governance & Factory',
    summary: 'Charter, human approval classes, departments, stage gates G0–G6, and content standards.',
    statusNote: 'v1.0 Foundational',
    order: 2,
  },
  'docs/OPERATING-MODEL.md': {
    title: 'Operating Model',
    group: 'Governance & Factory',
    summary: 'Task lifecycle, standard brief template, approval matrix, and escalation rules.',
    statusNote: 'v1.0 Operating',
    order: 3,
  },
  'docs/AI-TOOLCHAIN.md': {
    title: 'AI Toolchain',
    group: 'Governance & Factory',
    summary: 'Tool responsibilities and explicit Google AI Studio architecture boundaries.',
    statusNote: 'v1.0 Policy',
    order: 4,
  },
  'docs/DECISION-LOG.md': {
    title: 'Decision Log',
    group: 'Governance & Factory',
    summary: 'Approved founding decisions D-001 through D-010 and decision record template.',
    statusNote: 'Active register',
    order: 5,
  },
  'docs/REFERENCE-LIBRARY.md': {
    title: 'Reference Library',
    group: 'Governance & Factory',
    summary: 'Comparable repositories, source inspection notes, licences, and adoption rules.',
    statusNote: 'v1.0 Research',
    order: 6,
  },
  'docs/product/MVP-PAGE-INVENTORY.md': {
    title: 'MVP Page Inventory & Journeys',
    group: 'Product',
    summary: 'Proposed PUB, TRV, BUS, and ADM pages, core journeys A–E, and explicit MVP exclusions.',
    statusNote: 'Proposed v0.1',
    order: 7,
  },
  'docs/architecture/BACKEND-ARCHITECTURE.md': {
    title: 'Backend Architecture',
    group: 'Architecture',
    summary: 'Modular Django monolith plan, resource map, workflows, integrations, and security baseline.',
    statusNote: 'Proposed v0.1',
    order: 8,
  },
  'docs/architecture/DATABASE-SCHEMA.md': {
    title: 'Database Schema',
    group: 'Architecture',
    summary: 'PostgreSQL domain tables separating approval, verification, and premium status.',
    statusNote: 'Proposed v0.1',
    order: 9,
  },
  'docs/architecture/BACKEND-DECISIONS-AND-SETUP.md': {
    title: 'Backend Decisions & Setup',
    group: 'Architecture',
    summary: 'Recommended defaults, session auth notes, and five decisions awaiting Product Owner approval.',
    statusNote: 'Proposed v0.1',
    order: 10,
  },
  'docs/api/API-CONTRACT.md': {
    title: 'API Contract (/api/v1/)',
    group: 'API',
    summary: 'Proposed REST endpoints, pagination, errors, RBAC matrix, upload contract, and security tests.',
    statusNote: 'Proposed v0.1',
    order: 11,
  },
};

export function loadRepoDocs(): RepoDoc[] {
  const list: (RepoDoc & { order: number })[] = [
    {
      id: 'README.md',
      path: 'README.md',
      ...DOC_META['README.md'],
      content: readmeRaw,
    },
  ];

  for (const [globPath, content] of Object.entries(docModules)) {
    const cleanPath = globPath.replace(/^(\.\.\/)+/, '');
    const meta = DOC_META[cleanPath] ?? {
      title: cleanPath.split('/').pop()?.replace(/\.md$/, '') ?? cleanPath,
      group: 'Overview' as const,
      summary: 'Imported repository markdown document.',
      statusNote: 'Imported',
      order: 99,
    };
    list.push({
      id: cleanPath,
      path: cleanPath,
      ...meta,
      content,
    });
  }

  return list.sort((a, b) => a.order - b.order);
}

export const APPROVED_DECISIONS = [
  { id: 'D-001', title: 'Product identity and positioning', status: 'Approved', date: '2026-12-20', summary: 'Name: EXPLORE MW · "Discover Malawi. Experience more." · Malawi first, Africa later.' },
  { id: 'D-002', title: 'Audience', status: 'Approved', date: '2026-12-21', summary: 'Serve domestic and international travellers with equal attention.' },
  { id: 'D-003', title: 'Booking approach', status: 'Approved', date: '2026-12-21', summary: 'Connect travellers to external booking providers; never imply a confirmed booking.' },
  { id: 'D-004', title: 'Business model', status: 'Approved', date: '2026-12-21', summary: 'Free basic listings with optional paid premium features; paid never implies verified.' },
  { id: 'D-005', title: 'Content model', status: 'Approved', date: '2026-12-21', summary: 'Combine editorial content with moderated, source-checked community contributions.' },
  { id: 'D-006', title: 'Geographic launch', status: 'Approved', date: '2026-12-21', summary: 'Nationwide Malawi information architecture; populate priority destinations first.' },
  { id: 'D-007', title: 'Product factory', status: 'Approved', date: '2026-12-21', summary: 'AI-powered factory with mandatory human approval for scope, architecture, and releases.' },
  { id: 'D-008', title: 'Documentation home', status: 'Approved', date: '2026-12-21', summary: 'GitHub repository Franciskelvinmkanda/EXPLORE-MW is the single source of truth.' },
  { id: 'D-009', title: 'Google AI Studio in the toolchain', status: 'Approved', date: '2026-12-21', summary: 'Use for Gemini experimentation and rapid prototypes without silently replacing Django.' },
  { id: 'D-010', title: 'Initial technology direction', status: 'Proposed baseline', date: '2026-12-21', summary: 'React frontend, Python/Django/DRF backend, PostgreSQL, OSM/Leaflet, Cloudflare R2.' },
];

export const OPEN_APPROVAL_DECISIONS = [
  {
    id: 'Q-01',
    topic: 'Authentication and domains',
    question: 'Keep React frontend and Django API under the same domain family so Secure, HttpOnly session cookies can be used?',
    recommendation: 'Recommended: Yes — same-site cookie/session auth with CSRF protection.',
  },
  {
    id: 'Q-02',
    topic: 'Traveller reviews',
    question: 'Launch without public traveller reviews and star ratings, then add them in a later release?',
    recommendation: 'Recommended: Defer until moderation and abuse policies are ready.',
  },
  {
    id: 'Q-03',
    topic: 'Guest trip planning',
    question: 'Require an account to save trips, rather than persisting anonymous guest trips server-side?',
    recommendation: 'Recommended: Account required for saved server trips (prototype stores locally).',
  },
  {
    id: 'Q-04',
    topic: 'Business locations',
    question: 'Represent one public physical location per Business listing in the MVP, grouping branches later?',
    recommendation: 'Recommended: Yes — simplifies duplicate review and map pins.',
  },
  {
    id: 'Q-05',
    topic: 'Enquiries',
    question: 'Send travellers directly to provider phone, email, website, or booking page without an internal inbox?',
    recommendation: 'Recommended: External contact channels first to limit personal data handling.',
  },
];

export const API_ENDPOINTS = [
  { group: 'Auth', method: 'POST', path: '/api/v1/auth/register/', access: 'Anonymous', purpose: 'Create traveller account' },
  { group: 'Auth', method: 'POST', path: '/api/v1/auth/login/', access: 'Anonymous', purpose: 'Start authenticated session' },
  { group: 'Auth', method: 'GET', path: '/api/v1/auth/me/', access: 'Authenticated', purpose: 'Retrieve current user profile' },
  { group: 'Discovery', method: 'GET', path: '/api/v1/regions/', access: 'Public', purpose: 'List active Malawi regions' },
  { group: 'Discovery', method: 'GET', path: '/api/v1/districts/', access: 'Public', purpose: 'List districts filterable by region' },
  { group: 'Discovery', method: 'GET', path: '/api/v1/destinations/', access: 'Public', purpose: 'List published destinations' },
  { group: 'Discovery', method: 'GET', path: '/api/v1/destinations/{slug}/', access: 'Public', purpose: 'Destination detail with verified fields' },
  { group: 'Discovery', method: 'GET', path: '/api/v1/accommodation/', access: 'Public', purpose: 'List approved accommodation listings' },
  { group: 'Discovery', method: 'GET', path: '/api/v1/experiences/', access: 'Public', purpose: 'List approved experiences' },
  { group: 'Discovery', method: 'GET', path: '/api/v1/guides/', access: 'Public', purpose: 'List published editorial guides' },
  { group: 'Discovery', method: 'GET', path: '/api/v1/search/', access: 'Public', purpose: 'Unified search across public resources' },
  { group: 'Traveller', method: 'GET / POST', path: '/api/v1/saved-places/', access: 'Owner', purpose: 'List or save destinations / businesses' },
  { group: 'Traveller', method: 'GET / POST', path: '/api/v1/trips/', access: 'Owner', purpose: 'Manage personal trip plans' },
  { group: 'Traveller', method: 'POST / PATCH', path: '/api/v1/trips/{id}/items/', access: 'Owner', purpose: 'Add or reorder day itinerary items' },
  { group: 'Business', method: 'GET', path: '/api/v1/businesses/me/', access: 'Business owner', purpose: 'List businesses assigned to user' },
  { group: 'Business', method: 'POST', path: '/api/v1/business-submissions/', access: 'Authenticated', purpose: 'Submit new listing or edit for review' },
  { group: 'Business', method: 'POST', path: '/api/v1/verification-requests/', access: 'Business owner', purpose: 'Request independent verification' },
  { group: 'Moderation', method: 'GET', path: '/api/v1/staff/listing-submissions/', access: 'Listing reviewer', purpose: 'Queue of pending business listings' },
  { group: 'Moderation', method: 'POST', path: '/api/v1/staff/listing-submissions/{id}/decision/', access: 'Listing reviewer', purpose: 'Approve, request changes, or reject' },
  { group: 'Moderation', method: 'POST', path: '/api/v1/staff/verification-requests/{id}/decision/', access: 'Verifier', purpose: 'Separate auditable verification decision' },
  { group: 'Moderation', method: 'POST', path: '/api/v1/contributions/', access: 'Authenticated', purpose: 'Submit factual correction or report' },
];

export const CORE_SCHEMA_ENTITIES = [
  { domain: 'Accounts', entity: 'User & UserProfile', note: 'Custom UUID Django user model; roles managed via groups & permissions.' },
  { domain: 'Geography', entity: 'Region & District', note: 'Nationwide hierarchy covering Northern, Central, and Southern Malawi.' },
  { domain: 'Destinations', entity: 'Destination & DestinationFactSource', note: 'Nullable coordinates until verified; source trail for changeable facts.' },
  { domain: 'Businesses', entity: 'Business & BusinessMembership', note: 'Separates listing_status, verification_status, and premium_status.' },
  { domain: 'Accommodation', entity: 'AccommodationProfile & Amenity', note: 'One-to-one with Business; nullable dated prices, no live availability claims.' },
  { domain: 'Experiences', entity: 'ExperienceProfile', note: 'Linked to Business; source-checked safety notes and suitability.' },
  { domain: 'Editorial', entity: 'Guide & EditorialSource', note: 'Published guides linked to destinations with explicit citations.' },
  { domain: 'Trips', entity: 'Trip, TripDay, TripItem, SavedPlace', note: 'Account-scoped planning with explicit target checks and snapshots.' },
  { domain: 'Moderation', entity: 'ListingSubmission, VerificationRequest, ModerationDecision', note: 'Immutable audit history; listing approval never auto-verifies.' },
];
