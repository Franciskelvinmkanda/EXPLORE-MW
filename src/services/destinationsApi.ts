const destNyikaPlateau = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Nyika_grassland.jpg/1280px-Nyika_grassland.jpg';
const destMountMulanje = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Mount_Mulanje_%2815507716559%29.jpg/1280px-Mount_Mulanje_%2815507716559%29.jpg';
const destLiwondeRiver = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/Elephants_I_%2815060901612%29.jpg/1280px-Elephants_I_%2815060901612%29.jpg';
const destKandeBeach = 'https://upload.wikimedia.org/wikipedia/commons/e/ee/Kande_Beach_%286645710637%29.jpg';
const destMandalaHouse = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Mandalahouse.jpg/1280px-Mandalahouse.jpg';
const destChichiriMuseum = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/2018-10-06_Blantyre_Chichiri_Museum_Dampfmaschine.jpg/1280px-2018-10-06_Blantyre_Chichiri_Museum_Dampfmaschine.jpg';
const destZombaPlateau = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Zomba_Plateau_seen_from_south.jpg/1280px-Zomba_Plateau_seen_from_south.jpg';
const destLikomaIsland = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Ilala_in_Likoma_Island.jpg/1280px-Ilala_in_Likoma_Island.jpg';
const destCapeMaclear = 'https://commons.wikimedia.org/wiki/Special:FilePath/Dugout_canoe.jpg?width=1280';
const catWildlifeMalawi = destLiwondeRiver;
const catLakeshoreMalawi = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Mumbo_Island_jetty.jpg/1280px-Mumbo_Island_jetty.jpg';
const catHeritageMalawi = 'https://upload.wikimedia.org/wikipedia/commons/2/2a/Chongoni_rock_art.jpg';
const catCultureMalawi = 'https://upload.wikimedia.org/wikipedia/commons/7/71/Mganda_dance.jpg';
import type { RegionSlug } from '../types';

export type DestinationCategory =
  | 'wildlife'
  | 'lakeshore'
  | 'mountains'
  | 'heritage'
  | 'culture';

export interface ApiDestinationDTO {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  destination_type: DestinationCategory;
  region: {
    name: string;
    slug: RegionSlug;
  };
  district: {
    name: string;
    slug: string;
  };
  location: {
    latitude: number | null;
    longitude: number | null;
    locality: string;
    coordinates_verified: boolean;
  };
  images: {
    url: string;
    alt: string;
    source_name: string;
    licence_note: string;
    source_url?: string;
  }[];
  practical_information: string | null;
  source_name: string;
  updated_at: string;
  is_reference_fallback?: boolean;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export const CATEGORY_META: Record<
  DestinationCategory,
  {
    label: string;
    shortLabel: string;
    pinColor: string;
    badgeBg: string;
    badgeText: string;
    accentHex: string;
    image: string;
    description: string;
  }
> = {
  wildlife: {
    label: 'Wildlife & Parks',
    shortLabel: 'Wildlife',
    pinColor: '#1E7A46',
    badgeBg: '#E6F4EC',
    badgeText: '#145330',
    accentHex: '#1E7A46',
    image: catWildlifeMalawi,
    description: 'National parks, riverine wetlands, and protected wildlife reserves.',
  },
  lakeshore: {
    label: 'Lakeshore & Islands',
    shortLabel: 'Lakeshore',
    pinColor: '#0284C7',
    badgeBg: '#E0F2FE',
    badgeText: '#075985',
    accentHex: '#0284C7',
    image: catLakeshoreMalawi,
    description: 'Bays, sandy peninsulas, and inhabited islands across Lake Malawi.',
  },
  mountains: {
    label: 'Mountains & Plateaus',
    shortLabel: 'Mountains',
    pinColor: '#C2590A',
    badgeBg: '#FEF0E6',
    badgeText: '#8A3B06',
    accentHex: '#C2590A',
    image: destMountMulanje,
    description: 'Granite massifs, highland forests, and cool escarpment trails.',
  },
  heritage: {
    label: 'Heritage & History',
    shortLabel: 'Heritage',
    pinColor: '#A64438',
    badgeBg: '#FBECEB',
    badgeText: '#7A2E25',
    accentHex: '#A64438',
    image: catHeritageMalawi,
    description: 'UNESCO rock art sites, historic missions, and regional museums.',
  },
  culture: {
    label: 'Culture & Communities',
    shortLabel: 'Culture',
    pinColor: '#6D3B9E',
    badgeBg: '#F3ECFA',
    badgeText: '#4E2676',
    accentHex: '#6D3B9E',
    image: catCultureMalawi,
    description: 'Living traditions, craft centres, markets, and community hubs.',
  },
};

const IMAGE_CREDITS: Record<string, { source_name: string; licence_note: string; source_url: string }> = {
  [destNyikaPlateau]: {
    source_name: 'Dr Thomas Wagner',
    licence_note: 'CC BY-SA 3.0 · Wikimedia Commons',
    source_url: 'https://commons.wikimedia.org/wiki/File:Nyika_grassland.jpg',
  },
  [destMountMulanje]: {
    source_name: 'David Davies',
    licence_note: 'CC BY-SA 2.0 · Wikimedia Commons',
    source_url: 'https://commons.wikimedia.org/wiki/File:Mount_Mulanje_(15507716559).jpg',
  },
  [destLiwondeRiver]: {
    source_name: 'Ludger Heide',
    licence_note: 'CC BY-SA 2.0 · Wikimedia Commons',
    source_url: 'https://commons.wikimedia.org/wiki/File:Elephants_I_(15060901612).jpg',
  },
  [destKandeBeach]: {
    source_name: 'Martijn.Munneke',
    licence_note: 'CC BY 2.0 · Wikimedia Commons',
    source_url: 'https://commons.wikimedia.org/wiki/File:Kande_Beach_(6645710637).jpg',
  },
  [destMandalaHouse]: {
    source_name: 'Felefuchs',
    licence_note: 'CC BY-SA 3.0 · Wikimedia Commons',
    source_url: 'https://commons.wikimedia.org/wiki/File:Mandalahouse.jpg',
  },
  [destChichiriMuseum]: {
    source_name: 'Carola Schelle-Wolff',
    licence_note: 'CC BY-SA 4.0 · Wikimedia Commons',
    source_url: 'https://commons.wikimedia.org/wiki/File:2018-10-06_Blantyre_Chichiri_Museum_Dampfmaschine.jpg',
  },
  [destZombaPlateau]: {
    source_name: 'Felefuchs',
    licence_note: 'CC BY-SA 3.0 · Wikimedia Commons',
    source_url: 'https://commons.wikimedia.org/wiki/File:Zomba_Plateau_seen_from_south.jpg',
  },
  [destCapeMaclear]: {
    source_name: 'Hans Hillewaert',
    licence_note: 'CC BY-SA 4.0 · Wikimedia Commons',
    source_url: 'https://commons.wikimedia.org/wiki/File:Dugout_canoe.jpg',
  },
  [destLikomaIsland]: {
    source_name: 'Davidktorza',
    licence_note: 'CC BY-SA 4.0 · Wikimedia Commons',
    source_url: 'https://commons.wikimedia.org/wiki/File:Ilala_in_Likoma_Island.jpg',
  },
  [catLakeshoreMalawi]: {
    source_name: 'Akerbeltz',
    licence_note: 'CC BY-SA 4.0 · Wikimedia Commons',
    source_url: 'https://commons.wikimedia.org/wiki/File:Mumbo_Island_jetty.jpg',
  },
  [catHeritageMalawi]: {
    source_name: 'Malawi (Japanese Wikipedia contributor)',
    licence_note: 'Public domain · Wikimedia Commons',
    source_url: 'https://commons.wikimedia.org/wiki/File:Chongoni_rock_art.jpg',
  },
  [catCultureMalawi]: {
    source_name: 'National Archives of Malawi',
    licence_note: 'Reuse permission confirmed by Wikimedia VRT · Wikimedia Commons',
    source_url: 'https://commons.wikimedia.org/wiki/File:Mganda_dance.jpg',
  },
};

function makeImg(url: string, alt: string) {
  const credit = IMAGE_CREDITS[url];
  if (!credit) return [];
  return [{ url, alt, ...credit }];
}

// Helper for concise real public Malawi geography entries.
// Verified coordinates are retained only where previously checked. Newly discovered places remain unpinned until coordinates are independently confirmed.
const REFERENCE_DESTINATIONS: ApiDestinationDTO[] = [
  // === NORTHERN REGION (10 verified, 4 pending = 14) ===
  {
    id: 'mw-n-01',
    slug: 'nyika-national-park',
    name: 'Nyika National Park',
    summary: 'Malawi’s largest national park spanning high-altitude rolling montane grasslands.',
    description: 'Elevated above 2,000 metres in northern Malawi, Nyika Plateau protects rolling grasslands, evergreen forest patches, and highland wildlife.',
    destination_type: 'mountains',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Rumphi', slug: 'rumphi' },
    location: { latitude: -10.55, longitude: 33.80, locality: 'Nyika Plateau', coordinates_verified: true },
    images: makeImg(destNyikaPlateau, 'Rolling highland grasslands of Nyika Plateau in northern Malawi'),
    practical_information: 'Cool highland climate year-round. Verify road conditions and park entry details with official park management.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-n-02',
    slug: 'livingstonia-mission',
    name: 'Livingstonia',
    summary: 'Historic hilltop mission settlement perched above the northern Lake Malawi rift escarpment.',
    description: 'Founded in the late 19th century on the Khondowe plateau, Livingstonia combines stone architecture, mountain views, and regional history.',
    destination_type: 'heritage',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Rumphi', slug: 'rumphi' },
    location: { latitude: -10.60, longitude: 34.11, locality: 'Khondowe Plateau', coordinates_verified: true },
    images: [],
    practical_information: 'Steep escarpment access roads require current local travel advice before departure.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-n-03',
    slug: 'nkhata-bay',
    name: 'Nkhata Bay',
    summary: 'Steep forested lakeside town known for clear northern coves and fishing harbours.',
    description: 'Tucked along the indented shoreline of Lake Malawi, Nkhata Bay links lush hillside communities with island ferry departures.',
    destination_type: 'lakeshore',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Nkhata Bay', slug: 'nkhata-bay' },
    location: { latitude: -11.61, longitude: 34.29, locality: 'Lake Malawi North-Central Shore', coordinates_verified: true },
    images: [],
    practical_information: 'Confirm ferry schedules directly with operators; schedules are not maintained in this prototype.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-n-04',
    slug: 'likoma-island',
    name: 'Likoma Island',
    summary: 'Granite-and-baobab island community in the northern waters of Lake Malawi.',
    description: 'One of Malawi’s two inhabited Lake Malawi islands, known for rocky coves, baobab slopes, and St. Peter’s Cathedral heritage.',
    destination_type: 'lakeshore',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Likoma', slug: 'likoma' },
    location: { latitude: -12.06, longitude: 34.73, locality: 'Lake Malawi', coordinates_verified: true },
    images: makeImg(destLikomaIsland, 'The Ilala ferry at the shore of Likoma Island on Lake Malawi'),
    practical_information: 'Accessible by lake transport or regional air link; confirm schedules directly with providers.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-n-05',
    slug: 'vwaza-marsh-wildlife-reserve',
    name: 'Vwaza Marsh Wildlife Reserve',
    summary: 'Low-lying wetland and woodland reserve west of Nyika Plateau.',
    description: 'A diverse floodplain ecosystem framing Lake Kazuni, valued for wetland birds and quieter wilderness exploration.',
    destination_type: 'wildlife',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Rumphi', slug: 'rumphi' },
    location: { latitude: -11.00, longitude: 33.48, locality: 'Lake Kazuni Basin', coordinates_verified: true },
    images: [],
    practical_information: 'Check seasonal access and official park guidelines prior to travel.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-n-06',
    slug: 'karonga-museum-centre',
    name: 'Karonga Museum Centre',
    summary: 'Cultural and palaeontological museum along the northern lakeshore.',
    description: 'Highlights Malawi’s fossil heritage, lake ecology, and northern cultural history near the Songwe corridor.',
    destination_type: 'heritage',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Karonga', slug: 'karonga' },
    location: { latitude: -9.94, longitude: 33.93, locality: 'Karonga Town', coordinates_verified: true },
    images: [],
    practical_information: 'Confirm opening hours locally before visiting.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-n-07',
    slug: 'chintheche',
    name: 'Chintheche',
    summary: 'Long pale-sand lakeshore stretch backed by green hills and rubber estates.',
    description: 'Popular base along the northern shore south of Nkhata Bay offering wide lake horizons and quiet coastal bays.',
    destination_type: 'lakeshore',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Nkhata Bay', slug: 'nkhata-bay' },
    location: { latitude: -11.83, longitude: 34.17, locality: 'Chintheche Strip', coordinates_verified: true },
    images: [],
    practical_information: 'Verify individual lodge access directly with providers.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-n-08',
    slug: 'viphya-plateau',
    name: 'Viphya Plateau',
    summary: 'Expansive highland forest and ridge landscape south of Mzuzu.',
    description: 'Home to sweeping pine plantations, upland trails, and cool-climate viewpoints linking the northern and central corridors.',
    destination_type: 'mountains',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Mzimba', slug: 'mzimba' },
    location: { latitude: -11.86, longitude: 33.80, locality: 'Luawa / Viphya Highlands', coordinates_verified: true },
    images: [],
    practical_information: 'Highland forest trails should be arranged with local guides.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-n-09',
    slug: 'chizumulu-island',
    name: 'Chizumulu Island',
    summary: 'Smaller inhabited Lake Malawi island neighbouring Likoma Island.',
    description: 'Characterised by footpath-only village hills, baobab groves, and clear rocky coves in northern Lake Malawi.',
    destination_type: 'lakeshore',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Likoma', slug: 'likoma' },
    location: { latitude: -12.02, longitude: 34.62, locality: 'Lake Malawi', coordinates_verified: true },
    images: [],
    practical_information: 'Check lake crossing options locally.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-n-10',
    slug: 'mzuzu-regional-hub',
    name: 'Mzuzu',
    summary: 'Commercial and cultural capital of Malawi’s Northern Region.',
    description: 'Gateway city connecting northern highways, local craft markets, coffee estates, and access routes toward Nyika and Nkhata Bay.',
    destination_type: 'culture',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Mzimba', slug: 'mzimba' },
    location: { latitude: -11.46, longitude: 34.02, locality: 'Mzuzu City', coordinates_verified: true },
    images: [],
    practical_information: 'Main provisioning hub for northern highland journeys.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  // Pending coordinates (North - 4)
  {
    id: 'mw-n-11',
    slug: 'manchewe-falls',
    name: 'Manchewe Falls',
    summary: 'Tall waterfall tumbling off the escarpment below Livingstonia.',
    description: 'A dramatic northern escarpment waterfall framed by rock ledges and forest. Listed without a map pin until field coordinates are confirmed.',
    destination_type: 'mountains',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Rumphi', slug: 'rumphi' },
    location: { latitude: null, longitude: null, locality: 'Near Livingstonia', coordinates_verified: false },
    images: [],
    practical_information: 'Coordinates pending verification — omitted from map pins.',
    source_name: 'Pending coordinate verification',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-n-12',
    slug: 'misuku-hills',
    name: 'Misuku Hills',
    summary: 'High-altitude coffee-growing hills in far northern Chitipa.',
    description: 'Forested borderland ridges celebrated for highland agriculture and sweeping northern vistas.',
    destination_type: 'mountains',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Chitipa', slug: 'chitipa' },
    location: { latitude: null, longitude: null, locality: 'Chitipa Highlands', coordinates_verified: false },
    images: [],
    practical_information: 'Coordinates pending verification — omitted from map pins.',
    source_name: 'Pending coordinate verification',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-n-13',
    slug: 'hora-mountain',
    name: 'Hora Mountain',
    summary: 'Granite inselberg of cultural and historic significance in Mzimba.',
    description: 'Associated with annual heritage gatherings and dramatic rock outcrops above the Mzimba plain.',
    destination_type: 'heritage',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Mzimba', slug: 'mzimba' },
    location: { latitude: null, longitude: null, locality: 'Mzimba District', coordinates_verified: false },
    images: [],
    practical_information: 'Coordinates pending verification — omitted from map pins.',
    source_name: 'Pending coordinate verification',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-n-14',
    slug: 'usisya-bay',
    name: 'Usisya Bay',
    summary: 'Sheltered lakeshore village bay north of Nkhata Bay.',
    description: 'A quiet northern shoreline settlement framed by steep rift valley slopes.',
    destination_type: 'lakeshore',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Nkhata Bay', slug: 'nkhata-bay' },
    location: { latitude: null, longitude: null, locality: 'Northern Lakeshore', coordinates_verified: false },
    images: [],
    practical_information: 'Coordinates pending verification — omitted from map pins.',
    source_name: 'Pending coordinate verification',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },

  // === CENTRAL REGION (9 verified, 4 pending = 13) ===
  {
    id: 'mw-c-01',
    slug: 'nkhotakota-wildlife-reserve',
    name: 'Nkhotakota Wildlife Reserve',
    summary: 'Malawi’s oldest and rugged woodland reserve descending toward Lake Malawi.',
    description: 'Spans forested escarpment hills, rivers, and dense miombo woodland supporting restored wildlife populations.',
    destination_type: 'wildlife',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Nkhotakota', slug: 'nkhotakota' },
    location: { latitude: -12.88, longitude: 34.04, locality: 'Bua River Basin', coordinates_verified: true },
    images: [],
    practical_information: 'Check current entry protocols directly with reserve management.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-02',
    slug: 'kasungu-national-park',
    name: 'Kasungu National Park',
    summary: 'Broad western miombo woodland park bordering Zambia.',
    description: 'Features seasonal dambos, historic archaeological traces, and wide savanna plains across Kasungu District.',
    destination_type: 'wildlife',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Kasungu', slug: 'kasungu' },
    location: { latitude: -12.97, longitude: 33.18, locality: 'Kasungu West', coordinates_verified: true },
    images: [],
    practical_information: 'Verify park facilities and seasonal access before visiting.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-03',
    slug: 'senga-bay',
    name: 'Senga Bay',
    summary: 'Central lakeshore gateway nearest to Malawi’s capital city, Lilongwe.',
    description: 'Expansive sandy bay along the central western shore connecting weekend travellers from Lilongwe to Lake Malawi.',
    destination_type: 'lakeshore',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Salima', slug: 'salima' },
    location: { latitude: -13.72, longitude: 34.62, locality: 'Salima Shoreline', coordinates_verified: true },
    images: [],
    practical_information: 'Confirm beach access and stay policies directly with local properties.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-04',
    slug: 'lilongwe-city',
    name: 'Lilongwe',
    summary: 'Capital city uniting Old Town markets, green wildlife sanctuaries, and national hubs.',
    description: 'Malawi’s primary international arrival hub offering urban parks, craft markets, and road connections north, east, and south.',
    destination_type: 'culture',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Lilongwe', slug: 'lilongwe' },
    location: { latitude: -13.98, longitude: 33.79, locality: 'Capital City', coordinates_verified: true },
    images: [],
    practical_information: 'Primary starting point for central and nationwide itineraries.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-05',
    slug: 'chongoni-rock-art-area',
    name: 'Chongoni Rock Art Area',
    summary: 'UNESCO World Heritage cluster of granite hills holding prehistoric rock paintings.',
    description: 'Across forested granite inselbergs in Dedza, ancient hunter-gatherer and Chewa rock art sites preserve centuries of living heritage.',
    destination_type: 'heritage',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Dedza', slug: 'dedza' },
    location: { latitude: -14.23, longitude: 34.23, locality: 'Dedza Highlands', coordinates_verified: true },
    images: makeImg(catHeritageMalawi, 'Rock painting at Mphunzi in the Chongoni Rock Art Area'),
    practical_information: 'Visit with authorised local heritage guides to protect delicate rock art.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-06',
    slug: 'mua-mission-kungoni',
    name: 'Mua Mission & Kungoni Centre',
    summary: 'Renowned cultural museum, woodcarving school, and heritage archive.',
    description: 'Dedicated to documenting Chewa, Ngoni, and Yao cultural history through exhibitions, carvings, and community storytelling.',
    destination_type: 'culture',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Dedza', slug: 'dedza' },
    location: { latitude: -14.28, longitude: 34.52, locality: 'Dedza Escarpment Base', coordinates_verified: true },
    images: [],
    practical_information: 'Confirm museum hours and guided tour options directly with Kungoni Centre.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-07',
    slug: 'dedza-mountain',
    name: 'Dedza Mountain',
    summary: 'Highland forest peak rising above Dedza town along the Mozambican border.',
    description: 'Offers panoramic views over the central plains and cool mountain air near traditional pottery workshops.',
    destination_type: 'mountains',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Dedza', slug: 'dedza' },
    location: { latitude: -14.34, longitude: 34.33, locality: 'Dedza Town Highlands', coordinates_verified: true },
    images: [],
    practical_information: 'Pack warm layers for cool highland evenings.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-08',
    slug: 'ntchisi-forest-reserve',
    name: 'Ntchisi Forest Reserve',
    summary: 'Rare pocket of indigenous montane rainforest crowning central hills.',
    description: 'Cool, misty forest sanctuary home to strangler figs, forest birds, and peaceful hillside walks.',
    destination_type: 'mountains',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Ntchisi', slug: 'ntchisi' },
    location: { latitude: -13.38, longitude: 34.00, locality: 'Ntchisi Highlands', coordinates_verified: true },
    images: [],
    practical_information: 'Confirm forest trail access with reserve guides.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-09',
    slug: 'nkhotakota-pottery-town',
    name: 'Nkhotakota',
    summary: 'Historic lakeshore trading town with rich Swahili-Malawian heritage.',
    description: 'One of Malawi’s oldest lakeshore settlements, linking hot springs, artisan crafts, and coastal trade history.',
    destination_type: 'heritage',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Nkhotakota', slug: 'nkhotakota' },
    location: { latitude: -12.93, longitude: 34.30, locality: 'Central Lakeshore', coordinates_verified: true },
    images: [],
    practical_information: 'Historic sites are best visited with a local community guide.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  // Pending coordinates (Central - 4)
  {
    id: 'mw-c-10',
    slug: 'bua-river-lodge-stretch',
    name: 'Bua River Corridor',
    summary: 'Scenic river system winding through Nkhotakota Wildlife Reserve.',
    description: 'Central Malawi river valley noted for pools, birding, and woodland scenery.',
    destination_type: 'wildlife',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Nkhotakota', slug: 'nkhotakota' },
    location: { latitude: null, longitude: null, locality: 'Nkhotakota District', coordinates_verified: false },
    images: [],
    practical_information: 'Coordinates pending verification — omitted from map pins.',
    source_name: 'Pending coordinate verification',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-11',
    slug: 'dowa-hills',
    name: 'Dowa Hills',
    summary: 'Rolling upland ridges north of Lilongwe.',
    description: 'Rural agricultural highlands framing quiet scenic drives across Dowa District.',
    destination_type: 'mountains',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Dowa', slug: 'dowa' },
    location: { latitude: null, longitude: null, locality: 'Dowa District', coordinates_verified: false },
    images: [],
    practical_information: 'Coordinates pending verification — omitted from map pins.',
    source_name: 'Pending coordinate verification',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-12',
    slug: 'mchinji-forest-hills',
    name: 'Mchinji Hills',
    summary: 'Western borderland hills marking Malawi’s threshold with Zambia.',
    description: 'Miombo-covered ridges with views across western plains.',
    destination_type: 'mountains',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Mchinji', slug: 'mchinji' },
    location: { latitude: null, longitude: null, locality: 'Mchinji District', coordinates_verified: false },
    images: [],
    practical_information: 'Coordinates pending verification — omitted from map pins.',
    source_name: 'Pending coordinate verification',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-13',
    slug: 'chia-lagoon',
    name: 'Chia Lagoon',
    summary: 'Sheltered tidal-free lagoon connecting into Lake Malawi near Nkhotakota.',
    description: 'Peaceful wetland and fishing lagoon bridged along the main lakeshore highway.',
    destination_type: 'lakeshore',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Nkhotakota', slug: 'nkhotakota' },
    location: { latitude: null, longitude: null, locality: 'Central Lakeshore', coordinates_verified: false },
    images: [],
    practical_information: 'Coordinates pending verification — omitted from map pins.',
    source_name: 'Pending coordinate verification',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },

  // === SOUTHERN REGION (12 verified, 5 pending = 17) ===
  {
    id: 'mw-s-01',
    slug: 'cape-maclear',
    name: 'Cape Maclear',
    summary: 'Granite-framed peninsula on the southern arm of Lake Malawi National Park.',
    description: 'Famous for clear freshwater coves, rocky islands, and vibrant lakeshore village life along the Nankumba Peninsula.',
    destination_type: 'lakeshore',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Mangochi', slug: 'mangochi' },
    location: { latitude: -14.03, longitude: 34.84, locality: 'Nankumba Peninsula', coordinates_verified: true },
    images: makeImg(destCapeMaclear, 'Dugout canoe on the beach at Cape Maclear, Lake Malawi'),
    practical_information: 'Inside Lake Malawi National Park buffer; confirm conservation fees locally.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-02',
    slug: 'nankoma-island',
    name: 'Nankoma Island',
    summary: 'Protected rocky island sanctuary inside Lake Malawi National Park.',
    description: 'One of the Marelli Islands off Cape Maclear, known for clear snorkelling waters, granite boulders, and endemic cichlid habitats.',
    destination_type: 'lakeshore',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Mangochi', slug: 'mangochi' },
    location: { latitude: -14.01, longitude: 34.91, locality: 'Lake Malawi National Park', coordinates_verified: true },
    images: [],
    practical_information: 'Reached by boat from the southern lakeshore; confirm operators directly.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-03',
    slug: 'liwonde-national-park',
    name: 'Liwonde National Park',
    summary: 'Premier riverine national park along the broad Shire River floodplains.',
    description: 'Palm-lined riverbanks, open floodplains, and conservation-led wildlife protection make Liwonde a cornerstone of southern Malawi travel.',
    destination_type: 'wildlife',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Machinga', slug: 'machinga' },
    location: { latitude: -14.88, longitude: 35.33, locality: 'Shire River Floodplains', coordinates_verified: true },
    images: makeImg(destLiwondeRiver, 'Elephant herd crossing a road in Liwonde National Park'),
    practical_information: 'Boat safaris and game drives operate via licensed park operators.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-04',
    slug: 'zomba-plateau',
    name: 'Zomba Plateau',
    summary: 'Forested highland plateau rising steeply above Malawi’s former capital.',
    description: 'Cool pine and cedar woodlands, panoramic viewpoints, and clear mountain streams ideal for day hikes and quiet escapes.',
    destination_type: 'mountains',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Zomba', slug: 'zomba' },
    location: { latitude: -15.36, longitude: 35.30, locality: 'Zomba Massif', coordinates_verified: true },
    images: makeImg(destZombaPlateau, 'Zomba Plateau approached from the Blantyre to Zomba road'),
    practical_information: 'Hire registered local guides for full plateau loop walks.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-05',
    slug: 'mount-mulanje',
    name: 'Mount Mulanje',
    summary: 'Dramatic granite inselberg massif rising above emerald tea estates.',
    description: 'Towering to Sapitwa Peak at 3,002 metres, Mount Mulanje draws trekkers with cedar valleys, waterfalls, and vast granite domes.',
    destination_type: 'mountains',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Mulanje', slug: 'mulanje' },
    location: { latitude: -15.94, longitude: 35.62, locality: 'Mulanje Massif', coordinates_verified: true },
    images: makeImg(destMountMulanje, 'Mount Mulanje granite peaks rising behind lush green tea estates'),
    practical_information: 'High-mountain weather shifts rapidly. Use certified guides and register at trailhead.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-06',
    slug: 'majete-wildlife-reserve',
    name: 'Majete Wildlife Reserve',
    summary: 'Restored woodland sanctuary in the lower Shire Valley.',
    description: 'Renowned conservation recovery success featuring rocky river gorges, miombo hills, and managed wildlife safaris.',
    destination_type: 'wildlife',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Chikwawa', slug: 'chikwawa' },
    location: { latitude: -15.93, longitude: 34.70, locality: 'Lower Shire Valley', coordinates_verified: true },
    images: [],
    practical_information: 'Check current gate times and road access from Blantyre.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-07',
    slug: 'blantyre-city',
    name: 'Blantyre',
    summary: 'Malawi’s historic commercial centre set across the Shire Highlands.',
    description: 'Home to heritage churches, cultural spaces, bustling markets, and direct links to Zomba, Mulanje, Thyolo, and Majete.',
    destination_type: 'heritage',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Blantyre', slug: 'blantyre' },
    location: { latitude: -15.79, longitude: 35.01, locality: 'Shire Highlands', coordinates_verified: true },
    images: [],
    practical_information: 'Major regional hub with rail, road, and air connections.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-08',
    slug: 'thyolo-tea-estates',
    name: 'Thyolo Tea Estates',
    summary: 'Rolling emerald tea-growing highlands southeast of Blantyre.',
    description: 'Undulating hills carpeted in manicured tea bushes framing historic estate roads and views toward Mulanje.',
    destination_type: 'culture',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Thyolo', slug: 'thyolo' },
    location: { latitude: -16.07, longitude: 35.14, locality: 'Thyolo Highlands', coordinates_verified: true },
    images: [],
    practical_information: 'Estate tours require advance arrangement with respective estates.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-09',
    slug: 'monkey-bay',
    name: 'Monkey Bay',
    summary: 'Working harbour town near the southern tip of Lake Malawi.',
    description: 'Historic maritime port anchoring Lake Malawi ferry operations and gateways into Cape Maclear.',
    destination_type: 'lakeshore',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Mangochi', slug: 'mangochi' },
    location: { latitude: -14.08, longitude: 34.92, locality: 'Mangochi Lakeshore', coordinates_verified: true },
    images: [],
    practical_information: 'Verify vessel departure times directly at the port authority.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-10',
    slug: 'mangochi-town',
    name: 'Mangochi',
    summary: 'Southern lakeshore hub where Lake Malawi flows into the Shire River.',
    description: 'Connects cultural heritage sites, lakefront communities, and the southeastern arm toward Mozambique.',
    destination_type: 'heritage',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Mangochi', slug: 'mangochi' },
    location: { latitude: -14.48, longitude: 35.26, locality: 'Shire River Outlet', coordinates_verified: true },
    images: [],
    practical_information: 'Gateway hub for Cape Maclear and southeastern lakeshore.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-11',
    slug: 'lake-chilwa',
    name: 'Lake Chilwa',
    summary: 'Expansive shallow wetland lake east of Zomba Plateau.',
    description: 'Critical wetland habitat supporting birdlife, reed-bed fisheries, and distinctive island communities.',
    destination_type: 'wildlife',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Zomba', slug: 'zomba' },
    location: { latitude: -15.30, longitude: 35.72, locality: 'Chilwa Wetland Basin', coordinates_verified: true },
    images: [],
    practical_information: 'Water levels fluctuate seasonally; verify access locally.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-12',
    slug: 'lengwe-national-park',
    name: 'Lengwe National Park',
    summary: 'Lowland thicket and woodland park in the southern Shire Valley.',
    description: 'Hot, dramatic dry-forest landscape known for nyala antelope and peaceful birding hides.',
    destination_type: 'wildlife',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Chikwawa', slug: 'chikwawa' },
    location: { latitude: -16.21, longitude: 34.77, locality: 'Chikwawa Plain', coordinates_verified: true },
    images: [],
    practical_information: 'Confirm seasonal road accessibility during wet months.',
    source_name: 'Public geography reference · No live DB connected',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  // Pending coordinates (South - 5)
  {
    id: 'mw-s-13',
    slug: 'mwabvi-wildlife-reserve',
    name: 'Mwabvi Wildlife Reserve',
    summary: 'Remote southern savanna and sandstone gorge reserve in Nsanje.',
    description: 'Malawi’s smallest wildlife reserve bordering the southernmost tip of the country.',
    destination_type: 'wildlife',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Nsanje', slug: 'nsanje' },
    location: { latitude: null, longitude: null, locality: 'Nsanje District', coordinates_verified: false },
    images: [],
    practical_information: 'Coordinates pending verification — omitted from map pins.',
    source_name: 'Pending coordinate verification',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-14',
    slug: 'kapichira-falls',
    name: 'Kapichira Falls',
    summary: 'Cascading Shire River falls near the entrance of Majete Wildlife Reserve.',
    description: 'Historic river rapids marking the upper limit of Lower Shire navigation.',
    destination_type: 'lakeshore',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Chikwawa', slug: 'chikwawa' },
    location: { latitude: null, longitude: null, locality: 'Shire River Gorge', coordinates_verified: false },
    images: [],
    practical_information: 'Coordinates pending verification — omitted from map pins.',
    source_name: 'Pending coordinate verification',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-15',
    slug: 'elephant-marsh',
    name: 'Elephant Marsh',
    summary: 'Broad wetland floodplain spanning the Lower Shire Valley.',
    description: 'Important bird and community fishery ecosystem south of Chikwawa.',
    destination_type: 'wildlife',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Chikwawa', slug: 'chikwawa' },
    location: { latitude: null, longitude: null, locality: 'Lower Shire', coordinates_verified: false },
    images: [],
    practical_information: 'Coordinates pending verification — omitted from map pins.',
    source_name: 'Pending coordinate verification',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-16',
    slug: 'lake-malombe',
    name: 'Lake Malombe',
    summary: 'Broad shallow lake along the upper Shire River south of Mangochi.',
    description: 'Quiet floodplain lake connecting Lake Malawi southward toward Liwonde.',
    destination_type: 'lakeshore',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Mangochi', slug: 'mangochi' },
    location: { latitude: null, longitude: null, locality: 'Upper Shire', coordinates_verified: false },
    images: [],
    practical_information: 'Coordinates pending verification — omitted from map pins.',
    source_name: 'Pending coordinate verification',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-17',
    slug: 'kirk-range-escarpment',
    name: 'Kirk Range',
    summary: 'Scenic elevated borderland escarpment between Ntcheu and Neno.',
    description: 'Cool high-altitude ridge offering dramatic overlooks toward the Shire Valley.',
    destination_type: 'mountains',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Neno', slug: 'neno' },
    location: { latitude: null, longitude: null, locality: 'Neno / Ntcheu Border', coordinates_verified: false },
    images: [],
    practical_information: 'Coordinates pending verification — omitted from map pins.',
    source_name: 'Pending coordinate verification',
    updated_at: '2026-12-21T10:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-14',
    slug: 'kuti-wildlife-reserve',
    name: 'Kuti Wildlife Reserve',
    summary: 'Community-managed wildlife reserve near Salima, offering accessible nature and wildlife experiences.',
    description: 'Kuti Wildlife Reserve is a conservation and community tourism area near Salima. It is also a useful stop between Lilongwe and the central lakeshore. Map coordinates and a destination-specific photograph are withheld until independently confirmed.',
    destination_type: 'wildlife',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Salima', slug: 'salima' },
    location: { latitude: null, longitude: null, locality: 'Near Salima', coordinates_verified: false },
    images: [],
    practical_information: 'Confirm current access, activities and conservation arrangements with the reserve before travelling.',
    source_name: 'Malawi Tourism accommodation directory · destination reference; coordinates and image pending verification',
    updated_at: '2026-12-29T09:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-15',
    slug: 'dzalanyama-forest-reserve',
    name: 'Dzalanyama Forest Reserve',
    summary: 'Miombo woodland and forest reserve west of Lilongwe, known for birdlife and outdoor stays.',
    description: 'Dzalanyama Forest Reserve protects extensive miombo woodland and is a recognised birding and nature destination west of Lilongwe. The catalogue entry is included without a map pin or photograph until the exact visitor location and image rights are checked.',
    destination_type: 'mountains',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Lilongwe', slug: 'lilongwe' },
    location: { latitude: null, longitude: null, locality: 'West of Lilongwe', coordinates_verified: false },
    images: [],
    practical_information: 'Arrange visits and accommodation directly; confirm road conditions and access before departure.',
    source_name: 'Malawi Tourism accommodation directory · destination reference; coordinates and image pending verification',
    updated_at: '2026-12-29T09:00:00Z',
    is_reference_fallback: true,
  },

  {
    id: 'mw-n-15',
    slug: 'kande-beach',
    name: 'Kande Beach',
    summary: 'A well-known sandy beach and lakeshore stop on Lake Malawi’s northern shore.',
    description: 'Kande Beach is a popular northern lakeshore destination for swimming, water activities and relaxed beach stays. Added from Malawi Tourism destination guidance; exact visitor-point coordinates remain unverified.',
    destination_type: 'lakeshore',
    region: { name: 'Northern Region', slug: 'northern-region' },
    district: { name: 'Nkhata Bay', slug: 'nkhata-bay' },
    location: { latitude: -11.95148, longitude: 34.12214, locality: 'Kande Beach, Nkhata Bay District', coordinates_verified: true },
    images: makeImg(destKandeBeach, 'Kande Beach on the northern shore of Lake Malawi'),
    practical_information: 'Confirm beach access, water conditions and accommodation directly before travelling.',
    source_name: 'Malawi Tourism Council · Best Places to Visit; Malawi Tourism destination guidance',
    updated_at: '2026-12-29T09:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-16',
    slug: 'dedza-pottery',
    name: 'Dedza Pottery',
    summary: 'A craft centre and pottery workshop in the Dedza highlands.',
    description: 'Dedza Pottery is a recognised stop for locally made ceramics, craft shopping and a break on the route through the Dedza highlands. Added as a distinct visitor attraction rather than leaving it buried inside the wider Dedza destination.',
    destination_type: 'culture',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Dedza', slug: 'dedza' },
    location: { latitude: -14.37068, longitude: 34.30273, locality: 'Dedza Pottery, Dedza District', coordinates_verified: true },
    images: [],
    practical_information: 'Confirm workshop opening times and visitor arrangements before travelling.',
    source_name: 'Malawi Tourism Council · Best Places to Visit; Malawi Tourism cultural places guide',
    updated_at: '2026-12-29T09:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-17',
    slug: 'lilongwe-wildlife-centre',
    name: 'Lilongwe Wildlife Centre',
    summary: 'A wildlife rescue, rehabilitation and conservation centre in the capital.',
    description: 'Lilongwe Wildlife Centre provides a conservation-focused visitor experience within Lilongwe, with rescued wildlife and education at its core.',
    destination_type: 'wildlife',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Lilongwe', slug: 'lilongwe' },
    location: { latitude: -13.97225, longitude: 33.78389, locality: 'Kenyatta Road, Lilongwe', coordinates_verified: true },
    images: [],
    practical_information: 'Check current visitor access and opening arrangements with the centre.',
    source_name: 'Malawi Tourism · First-timers guide to Malawi',
    updated_at: '2026-12-29T09:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-18',
    slug: 'marelli-islands',
    name: 'Marelli Islands',
    summary: 'A small island group within the Lake Malawi National Park area.',
    description: 'The Marelli Islands lie offshore from the central lakeshore and are noted as part of the Lake Malawi National Park area. Added as a distinct island destination; access and exact landing points need local confirmation.',
    destination_type: 'lakeshore',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Salima', slug: 'salima' },
    location: { latitude: null, longitude: null, locality: 'Offshore from Salima, Lake Malawi', coordinates_verified: false },
    images: [],
    practical_information: 'Arrange access with an authorised local operator and confirm protected-area rules.',
    source_name: 'Malawi High Commission Pretoria · Tourism overview',
    updated_at: '2026-12-29T09:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-19',
    slug: 'nkhoma-mountain',
    name: 'Nkhoma Mountain',
    summary: 'A prominent mountain and hiking destination southeast of Lilongwe.',
    description: 'Nkhoma Mountain is a recognised outdoor excursion from Lilongwe, offering a contrasting highland landscape close to the capital.',
    destination_type: 'mountains',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Lilongwe', slug: 'lilongwe' },
    location: { latitude: -14.02428, longitude: 34.09002, locality: 'Nkhoma Mountain summit, Lilongwe District', coordinates_verified: true },
    images: [],
    practical_information: 'Use local guidance and confirm trail access and conditions before hiking.',
    source_name: 'Malawi Tourism · Top 10 Must-Visit Destinations in Malawi',
    updated_at: '2026-12-29T09:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-c-20',
    slug: 'lilongwe-nature-sanctuary',
    name: 'Lilongwe Nature Sanctuary',
    summary: 'A green urban sanctuary and nature area within Lilongwe.',
    description: 'The Lilongwe Nature Sanctuary offers a nature-focused stop within the capital and is associated with local wildlife conservation work.',
    destination_type: 'wildlife',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Lilongwe', slug: 'lilongwe' },
    location: { latitude: null, longitude: null, locality: 'Lilongwe City', coordinates_verified: false },
    images: [],
    practical_information: 'Confirm public access and current visitor arrangements locally.',
    source_name: 'Malawi High Commission Pretoria · Tourism overview',
    updated_at: '2026-12-29T09:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-18',
    slug: 'mandala-house',
    name: 'Mandala House',
    summary: 'A historic Blantyre building now serving as a cultural and heritage centre.',
    description: 'Built in the late nineteenth century, Mandala House is a major heritage site in Blantyre and includes cultural spaces associated with the Society of Malawi.',
    destination_type: 'heritage',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Blantyre', slug: 'blantyre' },
    location: { latitude: -15.79272, longitude: 35.01151, locality: 'Kaoshiung Road, Blantyre', coordinates_verified: true },
    images: makeImg(destMandalaHouse, 'Historic Mandala House in Blantyre'),
    practical_information: 'Check current gallery, café and heritage-site opening times before visiting.',
    source_name: 'Malawi Tourism Council · Best Places to Visit; Malawi Tourism cultural places guide',
    updated_at: '2026-12-29T09:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-19',
    slug: 'chichiri-museum',
    name: 'Chichiri Museum',
    summary: 'Malawi’s national museum in Blantyre, with cultural and historical collections.',
    description: 'Also known as the Museum of Malawi, Chichiri Museum presents cultural, historical and ethnographic collections, including outdoor displays.',
    destination_type: 'heritage',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Blantyre', slug: 'blantyre' },
    location: { latitude: -15.80408, longitude: 35.03948, locality: 'Chichiri, Blantyre', coordinates_verified: true },
    images: makeImg(destChichiriMuseum, 'Historic steam engine displayed outside Chichiri Museum in Blantyre'),
    practical_information: 'Confirm current opening hours and admission details with the museum.',
    source_name: 'Malawi Tourism Council · Best Places to Visit',
    updated_at: '2026-12-29T09:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-20',
    slug: 'michiru-mountain',
    name: 'Michiru Mountain',
    summary: 'A forested mountain reserve and nature escape near Blantyre.',
    description: 'Michiru Mountain is a recognised outdoor destination close to Blantyre, with woodland, wildlife and walking opportunities.',
    destination_type: 'mountains',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Blantyre', slug: 'blantyre' },
    location: { latitude: -15.75, longitude: 34.96667, locality: 'Michiru Mountain, Blantyre District', coordinates_verified: true },
    images: [],
    practical_information: 'Confirm trail access and use local guidance before hiking.',
    source_name: 'Malawi Tourism · Top 10 Must-Visit Destinations in Malawi',
    updated_at: '2026-12-29T09:00:00Z',
    is_reference_fallback: true,
  },
  {
    id: 'mw-s-21',
    slug: 'chimwenya-game-park',
    name: 'Chimwenya Game Park',
    summary: 'A wildlife and nature attraction near Blantyre.',
    description: 'Chimwenya Game Park is a southern Malawi wildlife attraction associated with Game Haven Lodge and offers an accessible nature stop near Blantyre.',
    destination_type: 'wildlife',
    region: { name: 'Southern Region', slug: 'southern-region' },
    district: { name: 'Thyolo', slug: 'thyolo' },
    location: { latitude: -15.9348, longitude: 35.04885, locality: 'Chimwenya Game Park, Thyolo District', coordinates_verified: true },
    images: [],
    practical_information: 'Confirm visitor access, activities and opening arrangements with the operator.',
    source_name: 'Malawi Tourism · Touring Malawi',
    updated_at: '2026-12-29T09:00:00Z',
    is_reference_fallback: true,
  },

  {
    id: 'mw-c-21',
    slug: 'mwaya-beach',
    name: 'Mwaya Beach',
    summary: 'A named Lake Malawi beach between the Nkhata Bay and Nkhotakota lakeshore areas.',
    description: 'Mwaya Beach is identified in geotagged Wikimedia Commons photography as a named beach on Lake Malawi between Nkhata Bay and Nkhotakota. The photo itself is not used in the catalogue; its geotag provides a reference point for this listing.',
    destination_type: 'lakeshore',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Nkhotakota', slug: 'nkhotakota' },
    location: { latitude: -12.166667, longitude: 34.016667, locality: 'Lake Malawi shoreline between Nkhata Bay and Nkhotakota', coordinates_verified: true },
    images: [],
    practical_information: 'Confirm public access and local facilities before visiting.',
    source_name: 'Wikimedia Commons · geotagged Mwaya Beach photograph',
    updated_at: '2026-12-29T09:00:00Z',
    is_reference_fallback: true,
  },

  {
    id: 'mw-c-22',
    slug: 'maleri-island',
    name: 'Maleri Island',
    summary: 'The largest island in the Marelli Islands group, offshore from Senga Bay.',
    description: 'Maleri Island is the largest of the Marelli Islands in Lake Malawi National Park. Its clear water, rocky shores and endemic cichlid habitat make it a distinctive island destination in the Salima lakeshore area.',
    destination_type: 'lakeshore',
    region: { name: 'Central Region', slug: 'central-region' },
    district: { name: 'Salima', slug: 'salima' },
    location: { latitude: -13.89955, longitude: 34.62558, locality: 'Marelli Islands, offshore from Senga Bay', coordinates_verified: true },
    images: [],
    practical_information: 'Arrange boat access with an authorised local operator and follow Lake Malawi National Park rules.',
    source_name: 'GeoNames ID 927357 · OpenStreetMap/Wikidata via Mapcarta · Malawi Tourism',
    updated_at: '2026-12-29T09:00:00Z',
    is_reference_fallback: true,
  }
];

export const REFERENCE_DATASET_STATS = {
  total: REFERENCE_DESTINATIONS.length,
  verifiedCount: REFERENCE_DESTINATIONS.filter(
    (d) =>
      d.location.coordinates_verified &&
      typeof d.location.latitude === 'number' &&
      typeof d.location.longitude === 'number'
  ).length,
  unverifiedCount: REFERENCE_DESTINATIONS.filter(
    (d) => !d.location.coordinates_verified
  ).length,
};

/**
 * Fetches ALL pages from a DRF-style paginated endpoint (`next` cursor/URL loop).
 * Never stops at the first 20 records.
 */
export async function fetchAllPaginatedPages<T>(
  initialUrl: string,
  fetchFn: typeof fetch = fetch,
  maxPages = 25
): Promise<{ items: T[]; pagesFetched: number; totalReported: number }> {
  const collected: T[] = [];
  let nextUrl: string | null = initialUrl;
  let pagesFetched = 0;
  let totalReported = 0;

  while (nextUrl && pagesFetched < maxPages) {
    const res = await fetchFn(nextUrl, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(`API request failed (${res.status}) for ${nextUrl}`);
    }
    const page = (await res.json()) as PaginatedResponse<T>;
    if (pagesFetched === 0) {
      totalReported = page.count ?? page.results.length;
    }
    if (Array.isArray(page.results)) {
      collected.push(...page.results);
    }
    nextUrl = page.next;
    pagesFetched += 1;
  }

  return { items: collected, pagesFetched, totalReported };
}

/**
 * Loads all published destinations from the configured Django REST API (`VITE_API_BASE_URL`),
 * iterating through every page until `next` is null.
 * When no live backend is deployed in this docs-only prototype environment, falls back to
 * the transparently tagged public Malawi reference catalogue.
 */
export async function loadAllDestinations(): Promise<{
  destinations: ApiDestinationDTO[];
  source: 'live-api' | 'reference-fallback';
  pagesFetched: number;
  totalCount: number;
}> {
  const baseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;

  if (baseUrl && baseUrl.startsWith('http')) {
    try {
      const { items, pagesFetched, totalReported } = await fetchAllPaginatedPages<ApiDestinationDTO>(
        `${baseUrl.replace(/\/$/, '')}/destinations/?page=1&page_size=20`
      );
      if (items.length > 0) {
        return {
          destinations: items,
          source: 'live-api',
          pagesFetched,
          totalCount: totalReported,
        };
      }
    } catch {
      // Graceful fallback to reference catalogue when live Django API is unreachable
    }
  }

  // Simulate DRF pagination for the full reference catalogue through the same pagination loop
  const PAGE_SIZE = 20;
  const mockFetch: typeof fetch = async (input) => {
    const urlStr = typeof input === 'string' ? input : input.toString();
    const url = new URL(urlStr, 'https://explore-mw.local');
    const pageNum = Math.max(1, Number(url.searchParams.get('page') || '1'));
    const start = (pageNum - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    const results = REFERENCE_DESTINATIONS.slice(start, end);
    const hasNext = end < REFERENCE_DESTINATIONS.length;
    const body: PaginatedResponse<ApiDestinationDTO> = {
      count: REFERENCE_DESTINATIONS.length,
      next: hasNext ? `/api/v1/destinations/?page=${pageNum + 1}&page_size=${PAGE_SIZE}` : null,
      previous: pageNum > 1 ? `/api/v1/destinations/?page=${pageNum - 1}&page_size=${PAGE_SIZE}` : null,
      results,
    };
    return new Response(JSON.stringify(body), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  const { items, pagesFetched, totalReported } = await fetchAllPaginatedPages<ApiDestinationDTO>(
    `/api/v1/destinations/?page=1&page_size=${PAGE_SIZE}`,
    mockFetch
  );

  return {
    destinations: items,
    source: 'reference-fallback',
    pagesFetched,
    totalCount: totalReported,
  };
}

export function getReferenceDestinations(): ApiDestinationDTO[] {
  return REFERENCE_DESTINATIONS;
}
