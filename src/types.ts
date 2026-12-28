export type PageRoute =
  | 'explore'
  | 'stays'
  | 'experiences'
  | 'planner'
  | 'guides'
  | 'privacy'
  | 'cookies'
  | 'terms'
  | 'docs';

export type RegionSlug = 'northern-region' | 'central-region' | 'southern-region';

export type DestinationType = 'lakeshore' | 'mountain' | 'wildlife' | 'island' | 'plateau';

export type VerificationStatus =
  | 'not_requested'
  | 'pending'
  | 'verified'
  | 'expired';

export type ListingStatus =
  | 'draft'
  | 'submitted'
  | 'in_review'
  | 'changes_requested'
  | 'approved'
  | 'rejected'
  | 'suspended';

export type PremiumStatus = 'free' | 'sponsored';

export interface RegionRecord {
  slug: RegionSlug;
  name: string;
  summary: string;
  districts: string[];
}

export interface DestinationRecord {
  id: string;
  slug: string;
  name: string;
  regionSlug: RegionSlug;
  regionName: string;
  district: string;
  destinationType: DestinationType;
  summary: string;
  description: string;
  image: string;
  imageCaption: string;
  mapX: number; // Schematic SVG x coordinate (0–240)
  mapY: number; // Schematic SVG y coordinate (0–460)
  locationNote: string;
  practicalNote: string;
  sourceLabel: string;
  lastChecked: string;
  coordinatesVerified: boolean;
}

export interface AccommodationRecord {
  id: string;
  slug: string;
  name: string;
  regionSlug: RegionSlug;
  regionName: string;
  district: string;
  destinationSlug: string;
  accommodationType: 'Lodge' | 'Guesthouse' | 'Hotel' | 'Campsite' | 'Eco-lodge';
  summary: string;
  description: string;
  amenities: string[];
  listingStatus: ListingStatus;
  verificationStatus: VerificationStatus;
  premiumStatus: PremiumStatus;
  externalBookingLabel: string;
  contactNote: string;
  priceDisplay: string;
  lastChecked: string;
  mapX: number;
  mapY: number;
  isFixture: true;
}

export interface ExperienceRecord {
  id: string;
  slug: string;
  name: string;
  regionSlug: RegionSlug;
  regionName: string;
  district: string;
  destinationSlug: string;
  experienceType: 'Hiking & Trekking' | 'Water & Lake' | 'Wildlife & River' | 'Culture & Heritage';
  summary: string;
  description: string;
  providerName: string;
  durationNote: string;
  safetyNote: string;
  listingStatus: ListingStatus;
  verificationStatus: VerificationStatus;
  premiumStatus: PremiumStatus;
  lastChecked: string;
  isFixture: true;
}

export interface GuideRecord {
  id: string;
  slug: string;
  title: string;
  category: 'Planning Basics' | 'Regions' | 'Responsible Travel' | 'Platform Standards';
  summary: string;
  paragraphs: string[];
  authorDisplayName: string;
  sourceLabel: string;
  updatedAt: string;
  relatedDestinationSlugs: string[];
  readMinutes: number;
}

export type SaveableItemType = 'destination' | 'accommodation' | 'experience';

export interface SavedPlaceItem {
  id: string;
  itemType: SaveableItemType;
  refId: string;
  title: string;
  subtitle: string;
  regionName: string;
  savedAt: string;
}

export interface TripItem {
  id: string;
  itemType: SaveableItemType;
  refId: string;
  title: string;
  locationLabel: string;
  dayNumber: number;
  notes: string;
  mapX?: number;
  mapY?: number;
  latitude?: number;
  longitude?: number;
}

export interface TripPlan {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  notes: string;
  dayCount: number;
  items: TripItem[];
  updatedAt: string;
}

export interface CorrectionSubmission {
  id: string;
  targetTitle: string;
  targetType: string;
  note: string;
  sourceUrl: string;
  submittedAt: string;
  status: 'pending_review';
}

export interface PrototypeListingSubmission {
  id: string;
  businessName: string;
  category: 'Accommodation' | 'Experience provider';
  regionName: string;
  district: string;
  contactMethod: string;
  requestedVerification: boolean;
  listingStatus: ListingStatus;
  verificationStatus: VerificationStatus;
  submittedAt: string;
}
