import type { GuideRecord } from '../types';

export const EDITORIAL_GUIDES: GuideRecord[] = [
  {
    id: 'guide-1',
    slug: 'how-explore-mw-verifies-information',
    title: 'How EXPLORE MW separates approved listings, verification, and sponsorship',
    category: 'Platform Standards',
    summary:
      'A clear explanation of our trust model so travellers and tourism businesses know what every label means.',
    paragraphs: [
      'A common failure in regional travel directories is blurring paid promotion, basic listing approval, and independent verification into a single badge. EXPLORE MW separates all three in its database schema and editorial workflow.',
      'Listing approval simply confirms a submission passed completeness and duplicate checks to appear in the public directory. Free basic listings remain the foundation so independent local providers can participate without upfront fees.',
      'Verification is an independent status granted only after authorised staff review supporting evidence under an approved policy. Paid or sponsored placement must always be visibly labelled and never implies that a business is verified or higher quality.',
    ],
    authorDisplayName: 'EXPLORE MW Editorial',
    sourceLabel: 'docs/DECISION-LOG.md (D-004) & docs/architecture/DATABASE-SCHEMA.md',
    updatedAt: '2026-12-21',
    relatedDestinationSlugs: ['cape-maclear', 'liwonde-national-park'],
    readMinutes: 3,
  },
  {
    id: 'guide-2',
    slug: 'planning-across-malawi-three-regions',
    title: 'Structuring a Malawi journey across North, Central, and South',
    category: 'Regions',
    summary:
      'How the nationwide information architecture groups districts, plateaus, lake areas, and wildlife corridors before verified logistics are added.',
    paragraphs: [
      'EXPLORE MW follows a nationwide information architecture covering Malawi’s Northern, Central, and Southern regions, populating priority destinations first rather than waiting for every district to be complete at once.',
      'Because road conditions, ferry schedules, and seasonal access vary throughout the year, route guidance is published only with clear source URLs and last-checked dates.',
      'Use the Trip Planner to group destination areas and saved places into flexible days while remembering that accommodation and transport availability must always be confirmed directly with the relevant provider.',
    ],
    authorDisplayName: 'EXPLORE MW Editorial',
    sourceLabel: 'docs/DECISION-LOG.md (D-006) & docs/product/MVP-PAGE-INVENTORY.md',
    updatedAt: '2026-12-21',
    relatedDestinationSlugs: ['nyika-plateau', 'likoma-island', 'zomba-plateau', 'mount-mulanje'],
    readMinutes: 4,
  },
  {
    id: 'guide-3',
    slug: 'booking-directly-with-providers',
    title: 'Why external booking providers remain the source of truth',
    category: 'Planning Basics',
    summary:
      'Understanding outbound referral links, direct enquiries, and why an EXPLORE MW click is never presented as a confirmed booking.',
    paragraphs: [
      'Decision D-003 keeps EXPLORE MW focused on discovery, trip planning, and trustworthy referrals rather than building a reservation engine, payment gateway, or live inventory store in the MVP.',
      'When you open a booking or website link from an accommodation or experience page, availability, pricing, cancellation policies, and payment security are handled directly by that external provider.',
      'Prices appear only when sourced, denominated, dated, and approved for display.',
    ],
    authorDisplayName: 'EXPLORE MW Editorial',
    sourceLabel: 'docs/DECISION-LOG.md (D-003) & docs/api/API-CONTRACT.md',
    updatedAt: '2026-12-21',
    relatedDestinationSlugs: ['cape-maclear', 'mount-mulanje'],
    readMinutes: 3,
  },
];

export const ALL_AMENITIES = [
  'Lake access',
  'River access',
  'Solar power',
  'Parking',
  'Breakfast available',
  'Guided walks',
  'Wi-Fi',
  'Garden',
];
