export type LegalPageId = 'privacy' | 'cookies' | 'terms';

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalPolicyDocument {
  id: LegalPageId;
  title: string;
  shortTitle: string;
  summary: string;
  lastUpdated: string;
  sections: LegalSection[];
}

export const LEGAL_POLICIES: Record<LegalPageId, LegalPolicyDocument> = {
  privacy: {
    id: 'privacy',
    title: 'Privacy Policy',
    shortTitle: 'Privacy Policy',
    summary:
      'How EXPLORE MW handles information when you browse Malawi destinations, save places, plan trips, or submit a correction.',
    lastUpdated: '[Effective Date — to be confirmed before public launch]',
    sections: [
      {
        heading: '1. Who operates EXPLORE MW',
        paragraphs: [
          'EXPLORE MW is operated by [Registered Legal Entity Name], registered in [Country / Jurisdiction], with principal address at [Registered Business Address].',
          'For privacy questions or data requests, contact [Privacy Contact Email].',
        ],
      },
      {
        heading: '2. Information you provide and browser-stored data',
        paragraphs: [
          'You can browse the interactive map, destinations, stays, experiences, and travel guides without creating an account. When you use interactive planning tools on this website, the following data is stored locally in your browser so your session persists across visits:',
        ],
        bullets: [
          'Saved places list (destinations, stays, or experiences you bookmark).',
          'Trip planner itinerary (trip title, days, notes, and added items).',
          'Cookie consent preferences (your chosen settings for optional cookie categories).',
        ],
      },
      {
        heading: '3. Correction suggestions and enquiries',
        paragraphs: [
          'If you submit a correction note or optional source link using the feedback form, that submission is currently kept only in your current browser session for review. Before public launch of a connected backend, update this notice with the confirmed server retention period and review workflow.',
        ],
      },
      {
        heading: '4. Analytics, tracking, and third-party scripts',
        paragraphs: [
          'EXPLORE MW does not load non-essential analytics or marketing cookies before you grant explicit consent through the cookie banner or Cookie Preferences modal. You may withdraw or update your consent at any time using the Cookie Preferences link in the footer.',
        ],
      },
      {
        heading: '5. External websites and travel providers',
        paragraphs: [
          'Destination guides and directory listings may link to external accommodation providers, activity operators, or official reference sources. When you leave EXPLORE MW to visit an external website, that third party’s own privacy policy governs any information you share there.',
        ],
      },
      {
        heading: '6. Data security and retention',
        paragraphs: [
          'Data saved locally remains in your browser until you remove it inside the app or clear your browser storage. For any server-side personal data processed once accounts or live APIs are enabled, [Registered Legal Entity Name] will publish specific retention schedules and safeguards here, including [Data Protection Officer / Representative Name, if applicable].',
        ],
      },
      {
        heading: '7. Your privacy rights',
        paragraphs: [
          'Depending on applicable law in your location, you may have the right to request access to, correction of, deletion of, or restriction over personal information held about you, and to withdraw consent at any time. To exercise these rights or raise a concern, contact [Privacy Contact Email]. You may also contact the relevant data protection authority in [Jurisdiction].',
        ],
      },
      {
        heading: '8. Changes to this policy',
        paragraphs: [
          'We will update this Privacy Policy as platform features evolve—for example, when user accounts, server-side trip sync, or verified provider links are introduced. Material changes will be reflected by updating the effective date above.',
        ],
      },
    ],
  },
  cookies: {
    id: 'cookies',
    title: 'Cookie Policy',
    shortTitle: 'Cookie Policy',
    summary:
      'A plain-language overview of the cookies and browser storage used by EXPLORE MW and how you control your preferences.',
    lastUpdated: '[Effective Date — to be confirmed before public launch]',
    sections: [
      {
        heading: '1. What cookies and browser storage are',
        paragraphs: [
          'Cookies and similar browser storage technologies (such as localStorage) are small pieces of data saved on your device when you visit a website. They help essential features work reliably and remember your choices between visits.',
        ],
      },
      {
        heading: '2. Categories we use',
        paragraphs: [
          'EXPLORE MW organises cookies and browser storage into four clear categories:',
        ],
        bullets: [
          'Strictly necessary (always active): Essential for site navigation, preserving your saved places and trip plan in your browser, and storing your cookie consent choice.',
          'Preferences (optional): Remembers optional display and filter settings between sessions.',
          'Analytics (optional, off by default): Aggregate usage measurement to help improve destination discovery. No analytics scripts load before you opt in.',
          'Marketing (optional, off by default): Referral or promotional campaign tracking. No marketing scripts load before you opt in.',
        ],
      },
      {
        heading: '3. Current browser storage keys',
        paragraphs: [
          'In the current version of EXPLORE MW, the following localStorage keys are strictly necessary to deliver features you actively use:',
        ],
        bullets: [
          'explore_mw_cookie_consent_v1 — stores your cookie consent decision and timestamp.',
          'explore_mw_saved_v1 — stores destinations, stays, and experiences you choose to save.',
          'explore_mw_trip_v1 — stores your personal itinerary in the Trip Planner.',
        ],
      },
      {
        heading: '4. Non-essential cookies before consent',
        paragraphs: [
          'Non-essential cookies and tracking scripts (Analytics and Marketing) are blocked by default. They are never loaded unless you explicitly click “Accept All” or enable them inside “Manage Preferences”.',
        ],
      },
      {
        heading: '5. How to manage or withdraw consent',
        paragraphs: [
          'You can reopen the Cookie Preferences dialog at any time from the Cookie Preferences link in the footer of every page, or using the button below. You can also clear or block cookies directly in your browser settings, though disabling strictly necessary storage will prevent saved places and trip plans from persisting.',
        ],
      },
      {
        heading: '6. Contact details',
        paragraphs: [
          'Questions about how EXPLORE MW uses cookies or browser storage can be sent to [Privacy Contact Email] at [Registered Legal Entity Name], [Registered Business Address].',
        ],
      },
    ],
  },
  terms: {
    id: 'terms',
    title: 'Terms and Conditions',
    shortTitle: 'Terms & Conditions',
    summary:
      'The terms governing your use of the EXPLORE MW discovery map, directory information, and trip-planning tools.',
    lastUpdated: '[Effective Date — to be confirmed before public launch]',
    sections: [
      {
        heading: '1. Acceptance of these terms',
        paragraphs: [
          'By accessing or using EXPLORE MW, operated by [Registered Legal Entity Name] ("[Operator Trading Name, if different]"), you agree to these Terms and Conditions. If you do not agree, please discontinue use of the website.',
        ],
      },
      {
        heading: '2. Purpose of the platform',
        paragraphs: [
          'EXPLORE MW is an independent Malawi tourism discovery and trip-planning platform. It helps visitors explore destinations across the Northern, Central, and Southern regions, browse informational listings, and organise personal travel ideas.',
        ],
      },
      {
        heading: '3. No direct bookings or agency relationship',
        paragraphs: [
          'EXPLORE MW does not currently process bookings, payments, reservations, or refunds, and does not act as a travel agent for third-party operators. Availability, pricing, cancellation policies, permits, and safety requirements must always be confirmed directly with the relevant accommodation provider, tour operator, or park authority.',
        ],
      },
      {
        heading: '4. Information accuracy and map representation',
        paragraphs: [
          'We aim to keep destination descriptions, regional information, and pinned locations accurate and clearly sourced. However, road conditions, park access, entry fees, opening hours, and local services can change without notice. The interactive 3D terrain map is provided for geographical discovery and orientation; always rely on official navigation tools, local authorities, and verified guides for field travel.',
        ],
      },
      {
        heading: '5. User conduct and submitted corrections',
        paragraphs: [
          'When using EXPLORE MW, you agree not to misuse the website, interfere with its security or availability, scrape content unlawfully, or submit false, defamatory, or misleading correction reports. Any factual correction you submit may be reviewed and edited before publication.',
        ],
      },
      {
        heading: '6. Intellectual property',
        paragraphs: [
          'Unless otherwise attributed, the EXPLORE MW name, brand mark, original editorial copy, interface design, and curated map presentation are owned by or licensed to [Registered Legal Entity Name]. You may use the site for personal, non-commercial trip planning. Reproduction or commercial reuse without prior written permission is prohibited.',
        ],
      },
      {
        heading: '7. Third-party links and services',
        paragraphs: [
          'Links to external websites, maps, or service providers are provided for convenience. [Registered Legal Entity Name] does not control and is not responsible for the content, availability, terms, or practices of external sites.',
        ],
      },
      {
        heading: '8. Disclaimer and limitation of liability',
        paragraphs: [
          'EXPLORE MW is provided on an “as is” and “as available” basis without warranties of completeness, fitness for a particular purpose, or uninterrupted availability. To the fullest extent permitted by applicable law, [Registered Legal Entity Name] is not liable for indirect, incidental, or consequential loss arising from reliance on directory information or third-party services.',
        ],
      },
      {
        heading: '9. Governing law and contact',
        paragraphs: [
          'These terms are governed by the laws of [Governing Jurisdiction — e.g. Republic of Malawi, subject to legal review]. For legal notices or questions, contact [Legal Contact Email] at [Registered Business Address] (Company registration: [Registration Number, if applicable]).',
        ],
      },
    ],
  },
};

export const LEGAL_PAGE_ORDER: LegalPageId[] = ['privacy', 'cookies', 'terms'];
