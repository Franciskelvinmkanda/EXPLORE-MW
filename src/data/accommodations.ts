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
const touringSource = 'https://www.malawitourism.com/touring-malawi/';
const hiddenGemsSource = 'https://www.malawitourism.com/news-blogs/discover-malawi-beaches-safaris-hidden-gems/';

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
  sourceUrl,
  priceDisplay: 'Not published',
  lastChecked: '2026-12-29',
  mapX,
  mapY,
});

const accommodationRecords: AccommodationRecord[] = [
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

  // Additional properties referenced by Malawi Tourism's destination and touring guides.
  record('stay-s-09', 'mvuu-lodge', 'Mvuu Lodge', 'southern-region', 'Southern Region', 'Machinga', 'liwonde-national-park', 'Lodge', 'Safari lodge beside the Shire River in Liwonde National Park.', touringSource, 155, 329),
  record('stay-s-10', 'mvuu-camp', 'Mvuu Camp', 'southern-region', 'Southern Region', 'Machinga', 'liwonde-national-park', 'Campsite', 'Tented safari accommodation beside the Shire River in Liwonde National Park.', touringSource, 155, 329),
  record('stay-s-11', 'chimwala-bush-camp', 'Chimwala Bush Camp', 'southern-region', 'Southern Region', 'Machinga', 'liwonde-national-park', 'Campsite', 'A rustic safari camp associated with the Liwonde area.', touringSource, 155, 329),
  record('stay-s-12', 'rafiki-safari-camp', 'Rafiki Safari Camp', 'southern-region', 'Southern Region', 'Machinga', 'liwonde-national-park', 'Campsite', 'Safari accommodation near the eastern boundary of Liwonde National Park.', touringSource, 155, 329),
  record('stay-s-13', 'thawale-camp', 'Thawale Camp', 'southern-region', 'Southern Region', 'Chikwawa', 'majete-wildlife-reserve', 'Campsite', 'Safari camp within Majete Wildlife Reserve.', touringSource, 103, 382),
  record('stay-s-14', 'villa-33', 'Villa 33', 'southern-region', 'Southern Region', 'Blantyre', 'blantyre-city', 'Lodge', 'Garden property and accommodation option in Blantyre.', touringSource, 119, 354),
  record('stay-s-15', 'zomba-forest-lodge', 'Zomba Forest Lodge', 'southern-region', 'Southern Region', 'Zomba', 'zomba-plateau', 'Lodge', 'Forest lodge in the Zomba highlands.', touringSource, 143, 346),
  record('stay-s-16', 'hill-springs-lodge', 'Hill Springs Lodge', 'southern-region', 'Southern Region', 'Zomba', 'zomba-plateau', 'Lodge', 'Lodge accommodation near Zomba town and the plateau.', touringSource, 143, 346),
  record('stay-s-17', 'huntingdon-house', 'Huntingdon House', 'southern-region', 'Southern Region', 'Thyolo', 'thyolo-tea-estates', 'Lodge', 'Historic estate-house accommodation on Satemwa Tea Estate.', touringSource, 131, 365),
  record('stay-s-18', 'chawani-bungalow', 'Chawani Bungalow', 'southern-region', 'Southern Region', 'Thyolo', 'thyolo-tea-estates', 'Lodge', 'Estate bungalow accommodation on Satemwa Tea Estate.', touringSource, 131, 365),
  record('stay-s-19', 'makokola-retreat', 'The Makokola Retreat', 'southern-region', 'Southern Region', 'Mangochi', 'mangochi-town', 'Hotel', 'Lakeside resort on the Mangochi lakeshore.', touringSource, 164, 317),
  record('stay-s-20', 'zaburi-beach', 'Zaburi Beach by Serendib', 'southern-region', 'Southern Region', 'Mangochi', 'mangochi-town', 'Lodge', 'Beachfront accommodation on the southern Lake Malawi shore.', touringSource, 164, 317),
  record('stay-s-21', 'pumulani-lodge', 'Pumulani Lodge', 'southern-region', 'Southern Region', 'Mangochi', 'cape-maclear', 'Lodge', 'Lakeside lodge near Cape Maclear and Lake Malawi National Park.', hiddenGemsSource, 169, 312),
  record('stay-c-09', 'ntchisi-forest-lodge', 'Ntchisi Forest Lodge', 'central-region', 'Central Region', 'Ntchisi', 'ntchisi-forest-reserve', 'Eco-lodge', 'Forest lodge in the Ntchisi highlands.', touringSource, 140, 204),
  record('stay-c-10', 'dzalanyama-forest-house', 'Dzalanyama Forest House', 'central-region', 'Central Region', 'Lilongwe', 'dzalanyama-forest-reserve', 'Lodge', 'Forest accommodation in the Dzalanyama area west of Lilongwe.', touringSource, 93, 239),
  record('stay-s-22', 'game-haven-lodge', 'Game Haven Lodge', 'southern-region', 'Southern Region', 'Thyolo', 'chimwenya-game-park', 'Lodge', 'Lodge accommodation associated with Chimwenya Game Park in Thyolo.', touringSource, 128, 362),

  record('stay-n-09', 'kande-beach-resort', 'Kande Beach Resort', 'northern-region', 'Northern Region', 'Nkhata Bay', 'kande-beach', 'Hotel', 'Beach resort and campsite on the northern shore of Lake Malawi.', 'https://www.kandebeach.com/location/', 129, 116),
  record('stay-c-11', 'dedza-pottery-lodge', 'Dedza Pottery Lodge', 'central-region', 'Central Region', 'Dedza', 'dedza-pottery', 'Hotel', 'Hotel and lodge accommodation at the Dedza Pottery craft centre.', 'https://www.dedza-pottery.com/contact-and-directions', 121, 250),

  record('stay-n-10', 'mwaya-beach-visitor-chalets', 'Mwaya Beach Visitor Chalets', 'northern-region', 'Northern Region', 'Nkhata Bay', 'mwaya-beach', 'Lodge', 'Visitor chalets and guest accommodation operated by Ripple Africa at Mwaya Beach.', 'https://rippleafrica.org/lake-malawi-accommodation/', 132, 145),
];


const providerWebsites: Record<string, string> = {
  'sunbird-chintheche': 'https://www.sunbirdmalawi.com/hotels/sunbird-chintheche.html',
  'makuzi-beach-lodge': 'https://www.makuzibeachlodge.com/',
  'butterfly-space': 'https://butterflyspacemalawi.com/',
  'kaya-mawa-lodge': 'https://greensafaris.com/kaya-mawa/',
  'luwawa-forest-lodge': 'https://luwawalodge.com/',
  'sunbird-capital': 'https://www.sunbirdmalawi.com/hotels/sunbird-capital.html',
  'sunbird-lilongwe': 'https://www.sunbirdmalawi.com/hotels/sunbird-lilongwe.html',
  'sunbird-livingstonia': 'https://www.sunbirdmalawi.com/hotels/sunbird-livingstonia.html',
  'sunbird-waterfront': 'https://www.sunbirdmalawi.com/hotels/sunbird-waterfront.html',
  'sunbird-mount-soche': 'https://www.sunbirdmalawi.com/hotels/sunbird-mount-soche.html',
  'sunbird-ku-chawe': 'https://www.sunbirdmalawi.com/hotels/sunbird-ku-chawe.html',
  'sunbird-nkopola': 'https://www.sunbirdmalawi.com/hotels/sunbird-nkopola.html',
  'mvuu-lodge': 'https://cawsmw.com/lodges/mvuu-lodge/',
  'tongole-wilderness-retreat': 'https://tongole.com/',
  'rafiki-safari-camp': 'https://rafikicamp.com/',
  'kuthengo-camp': 'https://www.robinpopesafaris.net/camps-lodges/kuthengo-camp/',
  'mumbo-island-camp': 'https://mumboisland.com/',
  'pumulani-lodge': 'https://www.robinpopesafaris.net/camps-lodges/pumulani-lodge/',
  'makokola-retreat': 'https://makokola.com/',
  'prote a-blantyre-ryalls': 'https://www.marriott.com/blzry',
};

const propertyGalleries: Record<string, AccommodationRecord['galleryImages']> = {
  'makuzi-beach-lodge': [
    { url: 'https://static.wixstatic.com/media/9484a6_5e1b1314f5bb456cb1f7ac75feb86443~mv2_d_4000_3000_s_4_2.jpg/v1/fill/w_779%2Ch_584%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/9484a6_5e1b1314f5bb456cb1f7ac75feb86443~mv2_d_4000_3000_s_4_2.jpg', alt: 'Makuzi Beach Lodge lakeshore', sourceUrl: 'https://www.makuzibeachlodge.com/' },
    { url: 'https://static.wixstatic.com/media/9484a6_f85b02a4261d47adb1b1bd107ba84648~mv2.jpg/v1/fit/w_416%2Ch_234%2Cq_90%2Cenc_avif%2Cquality_auto/9484a6_f85b02a4261d47adb1b1bd107ba84648~mv2.jpg', alt: 'Makuzi Beach Lodge accommodation', sourceUrl: 'https://www.makuzibeachlodge.com/' },
    { url: 'https://static.wixstatic.com/media/9484a6_184dfab9309e419fafc40c394b031747~mv2.jpg/v1/fit/w_416%2Ch_234%2Cq_90%2Cenc_avif%2Cquality_auto/9484a6_184dfab9309e419fafc40c394b031747~mv2.jpg', alt: 'Makuzi Beach Lodge property', sourceUrl: 'https://www.makuzibeachlodge.com/' },
  ],
  'mumbo-island-camp': [
    { url: 'https://mumboisland.com/wp-content/uploads/sites/6/2017/12/Mumbo-Accommodation-3.jpg', alt: 'Mumbo Island chalet deck overlooking Lake Malawi', sourceUrl: 'https://mumboisland.com/accommodation/' },
    { url: 'https://mumboisland.com/wp-content/uploads/sites/6/2017/12/Mumbo-Accommodation-5.jpg', alt: 'Mumbo Island chalet interior', sourceUrl: 'https://mumboisland.com/accommodation/' },
    { url: 'https://mumboisland.com/wp-content/uploads/sites/6/2017/12/Mumbo-Deck.jpg', alt: 'Mumbo Island communal deck', sourceUrl: 'https://mumboisland.com/accommodation/' },
  ],
  'pumulani-lodge': [
    { url: 'https://www.robinpopesafaris.net/wp-content/uploads/camporlodge-pumulani-lodge-65-1000x563.jpg', alt: 'Pumulani Lodge villa bedroom and private deck', sourceUrl: 'https://www.robinpopesafaris.net/camps-lodges/pumulani-lodge/' },
    { url: 'https://www.robinpopesafaris.net/wp-content/uploads/Pumulani-Lodge-Activity-10-1000x563.jpg', alt: 'Pumulani Lodge activity and lake view', sourceUrl: 'https://www.robinpopesafaris.net/camps-lodges/pumulani-lodge/' },
    { url: 'https://www.robinpopesafaris.net/wp-content/uploads/safari-safari-october-54-1000x563.jpg', alt: 'Pumulani Lodge grounds and lake setting', sourceUrl: 'https://www.robinpopesafaris.net/camps-lodges/pumulani-lodge/' },
  ],
  'kuthengo-camp': [
    { url: 'https://www.robinpopesafaris.net/wp-content/uploads/RPS-Kuthengo-118e-1000x563.jpg', alt: 'Kuthengo safari tent at dusk beside the Shire River', sourceUrl: 'https://www.robinpopesafaris.net/camps-lodges/kuthengo-camp/' },
    { url: 'https://www.robinpopesafaris.net/wp-content/uploads/RPS-Kuthengo-116e-1000x563.jpg', alt: 'Kuthengo Camp accommodation tent', sourceUrl: 'https://www.robinpopesafaris.net/camps-lodges/kuthengo-camp/' },
    { url: 'https://www.robinpopesafaris.net/wp-content/uploads/18-2-1000x563.jpg', alt: 'Riverside safari accommodation at Kuthengo', sourceUrl: 'https://www.robinpopesafaris.net/camps-lodges/kuthengo-camp/' },
  ],
  'kaya-mawa-lodge': [
    { url: 'https://greensafaris.com/img/kaya-mawa/accommodation/accommodation-standard-rooms.webp', alt: 'Kaya Mawa standard room', sourceUrl: 'https://greensafaris.com/kaya-mawa/' },
    { url: 'https://greensafaris.com/img/processed/kaya-new/kaya-mawa-lodge-nkhwazi-bath.jpg', alt: 'Kaya Mawa Nkhwazi bathroom', sourceUrl: 'https://greensafaris.com/kaya-mawa/' },
    { url: 'https://greensafaris.com/img/kaya-mawa/accommodation/accommodation-mbamba.webp', alt: 'Kaya Mawa Mbamba room', sourceUrl: 'https://greensafaris.com/kaya-mawa/' },
  ],
};

export const REFERENCE_ACCOMMODATIONS: AccommodationRecord[] = accommodationRecords.map((stay) => ({
  ...stay,
  ...(providerWebsites[stay.slug] ? { providerWebsiteUrl: providerWebsites[stay.slug] } : {}),
  ...(propertyGalleries[stay.slug] ? { galleryImages: propertyGalleries[stay.slug] } : {}),
}));
