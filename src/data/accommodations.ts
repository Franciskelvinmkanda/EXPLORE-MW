import type { AccommodationRecord } from '../types';

/**
 * Public reference accommodation directory.
 *
 * These are discovery records sourced from Malawi Tourism's accommodation
 * directory and Sunbird Hotels & Resorts' published portfolio. They are NOT
 * represented as independently verified by EXPLORE MW. Availability, prices,
 * facilities and booking links must be confirmed with each provider.
 */
const directorySource = 'https://www.malawitourism.com/accommodation/';
const sunbirdSource = 'https://www.malawitourism.com/news-blogs/sunbird-joins-malawi-travel-marketing-consortium/';

const record = (
  id: string,
  slug: string,
  name: string,
  regionSlug: AccommodationRecord['regionSlug'],
  regionName: string,
  district: string,
  destinationSlug: string,
  accommodationType: AccommodationRecord['accommodationType'],
  summary: string,
  sourceUrl = directorySource,
  mapX = 120,
  mapY = 230,
): AccommodationRecord => ({
  id,
  slug,
  name,
  regionSlug,
  regionName,
  district,
  destinationSlug,
  accommodationType,
  summary,
  description: summary,
  amenities: [],
  listingStatus: 'submitted',
  verificationStatus: 'pending',
  premiumStatus: 'free',
  externalBookingLabel: 'Contact property directly',
  contactNote: 'Directory reference only. Contact the property directly to confirm current availability, rates, facilities and booking arrangements.',
  priceDisplay: 'Not published',
  lastChecked: '2026-12-29',
  mapX,
  mapY,
});

export const REFERENCE_ACCOMMODATIONS: AccommodationRecord[] = [
  // Northern Region
  record('stay-n-01', 'sunbird-chintheche', 'Sunbird Chintheche', 'northern-region', 'Northern Region', 'Nkhata Bay', 'chintheche', 'Lodge', 'A lakeside inn on the northern shores of Lake Malawi.', sunbirdSource, 126, 104),
  record('stay-n-02', 'makuzi-beach-lodge', 'Makuzi Beach Lodge', 'northern-region', 'Northern Region', 'Nkhata Bay', 'chintheche', 'Lodge', 'A private-bay lakeshore lodge near Chintheche.', directorySource, 129, 116),
  record('stay-n-03', 'butterfly-space', 'Butterfly Space', 'northern-region', 'Northern Region', 'Nkhata Bay', 'nkhata-bay', 'Guesthouse', 'A community-based lodge on the shores of Nkhata Bay.', directorySource, 133, 128),
  record('stay-n-04', 'kaya-mawa-lodge', 'Kaya Mawa Lodge', 'northern-region', 'Northern Region', 'Likoma', 'likoma-island', 'Lodge', 'A lakeside lodge on Likoma Island.', directorySource, 150, 145),
  record('stay-n-05', 'ulisa-bay-lodge', 'Ulisa Bay Lodge', 'northern-region', 'Northern Region', 'Likoma', 'likoma-island', 'Lodge', 'A lodge on the western side of Likoma Island.', directorySource, 150, 145),
  record('stay-n-06', 'chelinda-camp', 'Chelinda Camp', 'northern-region', 'Northern Region', 'Rumphi', 'nyika-national-park', 'Campsite', 'A camp located in Nyika National Park.', directorySource, 104, 91),
  record('stay-n-07', 'chelinda-lodge', 'Chelinda Lodge', 'northern-region', 'Northern Region', 'Rumphi', 'nyika-national-park', 'Lodge', 'A lodge in the Nyika highlands.', directorySource, 104, 91),
  record('stay-n-08', 'luwawa-forest-lodge', 'Luwawa Forest Lodge', 'northern-region', 'Northern Region', 'Mzimba', 'viphya-plateau', 'Eco-lodge', 'A forest lodge in the Viphya highlands.', directorySource, 113, 121),

  // Central Region
  record('stay-c-01', 'sunbird-capital', 'Sunbird Capital', 'central-region', 'Central Region', 'Lilongwe', 'lilongwe-city', 'Hotel', 'A city hotel in Malawi’s capital.', sunbirdSource, 112, 220),
  record('stay-c-02', 'sunbird-lilongwe', 'Sunbird Lilongwe', 'central-region', 'Central Region', 'Lilongwe', 'lilongwe-city', 'Hotel', 'A city hotel in central Lilongwe.', sunbirdSource, 112, 220),
  record('stay-c-03', 'sunbird-livingstonia', 'Sunbird Livingstonia', 'central-region', 'Central Region', 'Salima', 'senga-bay', 'Hotel', 'A lakeside resort at Senga Bay in Salima.', sunbirdSource, 144, 230),
  record('stay-c-04', 'sunbird-waterfront', 'Sunbird Waterfront', 'central-region', 'Central Region', 'Salima', 'senga-bay', 'Hotel', 'A lakeside hotel on the Lake Malawi shoreline at Salima.', sunbirdSource, 144, 230),
  record('stay-c-05', 'tongole-wilderness-retreat', 'Tongole Wilderness Retreat', 'central-region', 'Central Region', 'Nkhotakota', 'nkhotakota-wildlife-reserve', 'Eco-lodge', 'A wilderness retreat in Nkhotakota Wildlife Reserve.', directorySource, 157, 251),
  record('stay-c-06', 'bua-river-lodge', 'Bua River Lodge', 'central-region', 'Central Region', 'Nkhotakota', 'nkhotakota-wildlife-reserve', 'Lodge', 'A small lodge inside Nkhotakota Wildlife Reserve.', directorySource, 157, 251),
  record('stay-c-07', 'kumbali-country-lodge', 'Kumbali Country Lodge', 'central-region', 'Central Region', 'Lilongwe', 'lilongwe-city', 'Lodge', 'A country lodge outside Lilongwe city centre.', directorySource, 112, 220),
  record('stay-c-08', 'kuti-camp', 'Kuti Camp', 'central-region', 'Central Region', 'Salima', 'kuti-wildlife-reserve', 'Campsite', 'A camp within Kuti Wildlife Reserve near Salima.', directorySource, 137, 237),

  // Southern Region
  record('stay-s-01', 'sunbird-mount-soche', 'Sunbird Mount Soche', 'southern-region', 'Southern Region', 'Blantyre', 'blantyre-city', 'Hotel', 'A city hotel in Blantyre’s commercial centre.', sunbirdSource, 119, 354),
  record('stay-s-02', 'sunbird-ku-chawe', 'Sunbird Ku Chawe', 'southern-region', 'Southern Region', 'Zomba', 'zomba-plateau', 'Hotel', 'A mountain resort on Zomba Plateau.', sunbirdSource, 143, 346),
  record('stay-s-03', 'sunbird-nkopola', 'Sunbird Nkopola', 'southern-region', 'Southern Region', 'Mangochi', 'mangochi-town', 'Hotel', 'A beach resort on the southern shores of Lake Malawi.', sunbirdSource, 164, 317),
  record('stay-s-04', 'prote a-blantyre-ryalls', 'Protea Hotel by Marriott Blantyre Ryalls', 'southern-region', 'Southern Region', 'Blantyre', 'blantyre-city', 'Hotel', 'A city hotel in Blantyre.', 'https://www.marriott.com/', 119, 354),
  record('stay-s-05', 'amaryllis-hotel', 'Amaryllis Hotel', 'southern-region', 'Southern Region', 'Blantyre', 'blantyre-city', 'Hotel', 'A hotel in Blantyre.', 'https://www.amaryllis.com/', 119, 354),
  record('stay-s-06', 'mkulumadzi-lodge', 'Mkulumadzi Lodge', 'southern-region', 'Southern Region', 'Chikwawa', 'majete-wildlife-reserve', 'Lodge', 'A safari lodge in the Majete area.', directorySource, 103, 382),
  record('stay-s-07', 'kuthengo-camp', 'Kuthengo Camp', 'southern-region', 'Southern Region', 'Machinga', 'liwonde-national-park', 'Campsite', 'A safari camp in Liwonde National Park.', directorySource, 155, 329),
  record('stay-s-08', 'mumbo-island-camp', 'Mumbo Island Camp', 'southern-region', 'Southern Region', 'Mangochi', 'cape-maclear', 'Campsite', 'An island camp in Lake Malawi National Park.', directorySource, 169, 312),
];
