from urllib.parse import quote

from django.core.management.base import BaseCommand
from django.utils.text import slugify

from apps.catalog.models import (
    Destination,
    DestinationImage,
    DestinationSource,
    District,
    Region,
)

VISIT_SCENERY = "https://visitmalawi.mw/scenery/"
VISIT_TOP = "https://visitmalawi.mw/top-destinations/"
VISIT_SOUTH = "https://visitmalawi.mw/southern-region/"
MTC_BEST = "https://mtc.mw/best-places-to-visit/"
MALAWI_GUIDE = "https://www.malawitourism.com/news-blogs/a-first-timers-guide-to-malawi/"
LAKE_PARK = "https://www.malawitourism.com/regions/south-malawi/lake-malawi-national-park/"
VISIT_NORTH = "https://visitmalawi.mw/northern-region/"
VISIT_CENTRAL = "https://visitmalawi.mw/central-region/"
MALAWI_NORTH = "https://www.malawitourism.com/regions/north-malawi/"
MALAWI_CENTRAL = "https://www.malawitourism.com/regions/central-malawi/"
MALAWI_SOUTH = "https://www.malawitourism.com/regions/south-malawi/"

# The source district is a catalogue anchor. Some protected areas span districts.
# Coordinates are deliberately omitted until an authoritative point is reviewed.
STARTER_DESTINATIONS = [
    {
        "name": "Cape Maclear", "slug": "cape-maclear",
        "region": "Southern Region", "district": "Mangochi",
        "summary": "A lakeshore settlement beside Lake Malawi National Park.",
        "latitude": "-14.016670",
        "longitude": "34.850000",
        "coordinate_source_url": "https://www.geonames.org/931618/cape-maclear.html",
        "coordinate_note": "GeoNames populated-place reference for Cape Maclear village; it is not a specific beach, lodge or boat launch.",
        "description": (
            "Cape Maclear sits at the southern end of Lake Malawi and provides "
            "access to Lake Malawi National Park, its islands and freshwater "
            "habitats. Tourism sources describe water-based activities and "
            "nature viewing in the area."
        ),
        "sources": [
            (VISIT_SCENERY, "Scenery", "Visit Malawi", "official_tourism"),
            (LAKE_PARK, "Lake Malawi National Park", "Malawi Tourism", "other"),
            ("https://www.geonames.org/931618/cape-maclear.html", "Cape Maclear coordinates", "GeoNames", "other"),
        ],
        "image": (
            "Sunset at Cape Macclear (Malawi).jpg", "Hans Hillewaert",
            "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/",
            "© Hans Hillewaert, CC BY-SA 4.0",
            "Sunset over Lake Malawi at Cape Maclear.",
        ),
    },
    {
        "name": "Liwonde National Park", "slug": "liwonde-national-park",
        "region": "Southern Region", "district": "Machinga",
        "summary": "A protected wildlife area associated with the Shire River.",
        "latitude": "-15.038520",
        "longitude": "35.254220",
        "coordinate_source_url": "https://mw.geoview.info/liwonde_national_park_main_entrance_gate,437238527w",
        "coordinate_note": "OpenStreetMap feature for the Liwonde National Park Main Entrance Gate; this is the visitor gate, not a park-centre or wildlife-sighting point.",
        "description": (
            "Liwonde National Park is a southern Malawi wildlife destination. "
            "Tourism information highlights the Shire River landscape and "
            "wildlife viewing, including boat-based experiences."
        ),
        "visitor_information": "African Parks describes boat safaris on the Shire River, game drives and walking experiences. Park accommodation and activities are arranged through park operators.",
        "access_notes": "Contact the park or an authorised accommodation operator to arrange entry, activities and accommodation. Wildlife activities are guided; do not enter restricted areas independently.",
        "sources": [
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            (MTC_BEST, "Best places to visit", "Malawi Tourism Council", "tourism_council"),
            ["https://www.africanparks.org/the-parks/liwonde/contact","Liwonde visitor contact","African Parks","conservation"],
            ("https://mw.geoview.info/liwonde_national_park_main_entrance_gate,437238527w", "Liwonde National Park Main Entrance Gate", "OpenStreetMap contributors", "other"),
        ],
        "image": (
            "Liwonde-Park.jpg", "Dr. Ferdinand Groeger",
            "GNU Free Documentation License 1.2 or later",
            "https://www.gnu.org/licenses/fdl-1.2.html",
            "Dr. Ferdinand Groeger, GFDL 1.2 or later",
            "Landscape in Liwonde National Park beside the Shire River.",
        ),
    },
    {
        "name": "Mount Mulanje", "slug": "mount-mulanje",
        "region": "Southern Region", "district": "Mulanje",
        "summary": "A mountain massif and hiking destination in southern Malawi.",
        "latitude": "-15.949722",
        "longitude": "35.593611",
        "coordinate_source_url": "https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf#page=5",
        "coordinate_note": "PCGN's Malawi Toponymic Factfile lists this point for Mount Mulanje; it is a mountain reference point, not a specific trailhead or lodge.",
        "description": (
            "Mount Mulanje is a major highland landscape in southern Malawi. "
            "Tourism sources identify the massif as a destination for hiking "
            "and outdoor exploration."
        ),
        "visitor_information": "The massif has a network of hiking routes and mountain huts. Options range from short walks to multi-day treks. Guides and porters can be arranged at the foot of the mountain.",
        "access_notes": "Use a qualified local guide for unfamiliar or multi-day routes. Confirm hut availability, guide arrangements, weather and route conditions before departure.",
        "best_visit_period": "Check current mountain weather and trail conditions with local guides before choosing dates.",
        "sources": [
            (VISIT_TOP, "Top destinations", "Visit Malawi", "official_tourism"),
            (MTC_BEST, "Best places to visit", "Malawi Tourism Council", "tourism_council"),
            ("https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf#page=5", "Malawi Toponymic Factfile coordinates", "Permanent Committee on Geographical Names (UK)", "other"),
        ],
        "image": (
            "Mulanje Mountain, Malawi.jpg", "Wetcha116", "CC BY-SA 4.0",
            "https://creativecommons.org/licenses/by-sa/4.0/",
            "Wetcha116, CC BY-SA 4.0",
            "Mountain landscape of the Mulanje Massif in Malawi.",
        ),
    },
    {
        "name": "Nyika National Park", "slug": "nyika-national-park",
        "region": "Northern Region", "district": "Rumphi",
        "summary": "A highland national park with open grassland and woodland.",
        "latitude": "-10.833333",
        "longitude": "33.583333",
        "coordinate_source_url": "https://nyika-vwaza-trust.org/wp-content/uploads/Sig-Book-CC-04.07.23-PDF-version-indd-file.pdf#page=4",
        "coordinate_note": "Nyika-Vwaza Trust visitor guide gives this coordinate for Thazima Entrance, one of the park's visitor gates; it is not the park centroid.",
        "description": (
            "Nyika National Park is in northern Malawi and extends across "
            "Rumphi, Chitipa and Karonga districts. Official tourism information "
            "describes plateau scenery, grasslands, forests, waterfalls and rivers."
        ),
        "visitor_information": "The high plateau supports hiking, wildlife viewing and scenic drives. The park spans Rumphi, Chitipa and Karonga districts.",
        "access_notes": "This is a remote highland park. Confirm road conditions, park entry arrangements, accommodation and transport with the park authority before travelling.",
        "sources": [
            (VISIT_SCENERY, "Scenery", "Visit Malawi", "official_tourism"),
            (MTC_BEST, "Best places to visit", "Malawi Tourism Council", "tourism_council"),
            ("https://nyika-vwaza-trust.org/wp-content/uploads/Sig-Book-CC-04.07.23-PDF-version-indd-file.pdf#page=4", "Nyika National Park Thazima Entrance coordinates", "Nyika-Vwaza Trust", "other"),
        ],
        "image": (
            "Nyika National Park, Malawi (2489516573).jpg", "Joachim Huber",
            "CC BY-SA 2.0", "https://creativecommons.org/licenses/by-sa/2.0/",
            "Joachim Huber, CC BY-SA 2.0",
            "Grassland and woodland in Nyika National Park.",
        ),
    },
    {
        "name": "Zomba Plateau", "slug": "zomba-plateau",
        "region": "Southern Region", "district": "Zomba",
        "summary": "A forested plateau overlooking the city of Zomba.",
        "latitude": "-15.32715",
        "longitude": "35.32094",
        "coordinate_source_url": "https://mapcarta.com/14192254",
        "coordinate_note": "OpenStreetMap/GeoNames-derived Zomba Plateau landform reference. This is a plateau feature point, not a visitor entrance.",
        "description": (
            "Zomba Plateau is a southern Malawi highland destination. Tourism "
            "information highlights its views and forest activities, including "
            "walking, trekking and mountain biking."
        ),
        "visitor_information": "The plateau can be explored by road, on foot and by mountain bike. Viewpoints, forest, streams and waterfalls are among the features described by Visit Malawi.",
        "access_notes": "Local tourism guidance recommends exploring Zomba and the plateau with a local guide. Confirm road and trail conditions before departure.",
        "sources": [
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            (MTC_BEST, "Best places to visit", "Malawi Tourism Council", "tourism_council"),
            ("https://mapcarta.com/14192254", "Zomba Plateau coordinates", "Mapcarta / GeoNames", "other"),
        ],
        "image": (
            "Zomba Plateau seen from south.jpg", "Felefuchs", "CC BY-SA 3.0",
            "https://creativecommons.org/licenses/by-sa/3.0/",
            "Felefuchs, CC BY-SA 3.0",
            "View of Zomba Plateau from the south.",
        ),
    },
    {
        "name": "Majete Wildlife Reserve", "slug": "majete-wildlife-reserve",
        "region": "Southern Region", "district": "Chikwawa",
        "summary": "A wildlife reserve in southern Malawi.",
        "latitude": "-15.9215",
        "longitude": "34.6194",
        "coordinate_source_url": "https://www.keybiodiversityareas.org/en/site/factsheet/201404",
        "coordinate_note": "Key Biodiversity Areas central coordinate for the reserve; this is a protected-area reference point, not the main gate.",
        "description": (
            "Majete Wildlife Reserve is a southern Malawi conservation and "
            "wildlife destination. The Malawi Tourism Council highlights its "
            "safari experiences and conservation work."
        ),
        "visitor_information": "African Parks describes Majete as a restored wildlife reserve with guided safari and community tourism experiences.",
        "access_notes": "Contact the reserve before travel to confirm entry, accommodation, activity availability and current road conditions.",
        "sources": [
            (MTC_BEST, "Best places to visit", "Malawi Tourism Council", "tourism_council"),
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            ["https://www.africanparks.org/the-parks/majete/contact","Majete visitor contact","African Parks","conservation"],
            ("https://www.keybiodiversityareas.org/en/site/factsheet/201404", "Majete Wildlife Reserve coordinates", "Key Biodiversity Areas", "other"),
        ],
        "image": (
            "Majete wildlife reserve.jpg", "David Davies", "CC BY-SA 2.0",
            "https://creativecommons.org/licenses/by-sa/2.0/",
            "David Davies, CC BY-SA 2.0",
            "Landscape in Majete Wildlife Reserve, Malawi.",
        ),
    },
    {
        "name": "Nkhata Bay", "slug": "nkhata-bay",
        "region": "Northern Region", "district": "Nkhata Bay",
        "summary": "A lakeshore destination on the northern shore of Lake Malawi.",
        "latitude": "-11.608333",
        "longitude": "34.298056",
        "coordinate_source_url": "https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf#page=3",
        "coordinate_note": "PCGN's Malawi Toponymic Factfile lists this as the Nkhata Bay administrative-centre location; it is a town reference point, not a specific lakeshore lodge.",
        "description": (
            "Nkhata Bay is one of the lakeshore destinations featured in "
            "Malawi travel information. The settlement provides access to "
            "Lake Malawi's shoreline and lake-based travel experiences."
        ),
        "sources": [
            (MALAWI_GUIDE, "A first-timers guide to Malawi", "Malawi Tourism", "other"),
            (VISIT_SCENERY, "Scenery", "Visit Malawi", "official_tourism"),
            ("https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf#page=3", "Malawi Toponymic Factfile coordinates", "Permanent Committee on Geographical Names (UK)", "other"),
        ],
        "image": (
            "Nkhatabay Malawi.jpg", "Chenthwere", "CC0 1.0",
            "https://creativecommons.org/publicdomain/zero/1.0/",
            "Chenthwere, CC0 1.0 (attribution appreciated)",
            "Lake Malawi shoreline at Nkhata Bay.",
        ),
    },
    {
        "name": "Likoma Island", "slug": "likoma-island",
        "region": "Northern Region", "district": "Likoma",
        "summary": "An island destination in Lake Malawi.",
        "latitude": "-12.066111",
        "longitude": "34.730556",
        "coordinate_source_url": "https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf#page=5",
        "coordinate_note": "PCGN's Malawi Toponymic Factfile lists this point for Likoma Island as a named island feature; it is an island reference point, not a landing jetty.",
        "description": (
            "Likoma Island is one of the Lake Malawi island destinations "
            "included in Malawi travel guidance. The island is reached by "
            "lake transport and forms part of the country's lakeshore tourism offer."
        ),
        "sources": [
            (MALAWI_GUIDE, "A first-timers guide to Malawi", "Malawi Tourism", "other"),
            (MTC_BEST, "Best places to visit", "Malawi Tourism Council", "tourism_council"),
            ("https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf#page=5", "Malawi Toponymic Factfile coordinates", "Permanent Committee on Geographical Names (UK)", "other"),
        ],
        "image": (
            "Ilala in Likoma Island.jpg", "Davidktorza", "CC BY-SA 4.0",
            "https://creativecommons.org/licenses/by-sa/4.0/",
            "Davidktorza, CC BY-SA 4.0",
            "The Ilala ferry beside the shore of Likoma Island.",
        ),
    },

    {
        "name": "Livingstonia", "slug": "livingstonia",
        "region": "Northern Region", "district": "Rumphi",
        "summary": "A historic highland settlement overlooking Lake Malawi.",
        "latitude": "-10.606030",
        "longitude": "34.107880",
        "coordinate_source_url": "https://www.geonames.org/927856/livingstonia.html",
        "coordinate_note": "GeoNames gazetteer reference for the populated place Livingstonia (the wider town and mission settlement), not a precise Stone House Museum entrance.",
        "description": (
            "Livingstonia is a historic mission settlement in the northern "
            "highlands. Tourism information highlights its heritage buildings, "
            "elevated setting and views over Lake Malawi."
        ),
        "sources": [
            (VISIT_NORTH, "Northern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_NORTH, "North Malawi", "Malawi Tourism", "other"),
            ("https://www.geonames.org/927856/livingstonia.html", "Livingstonia coordinates", "GeoNames", "other"),
        ],
        "image": (
            "The Livingstonia Mission. The manse at Livingstonia.jpg",
            "Society of Malawi, Historical and Scientific", "CC BY-SA 4.0",
            "https://creativecommons.org/licenses/by-sa/4.0/",
            "Society of Malawi, Historical and Scientific, CC BY-SA 4.0",
            "The historic manse at Livingstonia Mission.",
        ),
    },
    {
        "name": "Viphya Highlands", "slug": "viphya-highlands",
        "region": "Northern Region", "district": "Mzimba",
        "summary": "A forested highland plateau in northern Malawi.",
        "description": (
            "The Viphya Highlands form part of northern Malawi's elevated "
            "forest landscape. Tourism sources describe opportunities for "
            "walking, mountain biking and nature exploration."
        ),
        "sources": [
            (VISIT_NORTH, "Northern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_NORTH, "North Malawi", "Malawi Tourism", "other"),
        ],
        "image": (
            "Viphya1.jpg", "Dr. Thomas Wagner",
            "GNU Free Documentation License 1.2 or later",
            "https://www.gnu.org/licenses/fdl-1.2.html",
            "Dr. Thomas Wagner, GFDL 1.2 or later",
            "Indigenous forest on the Viphya Plateau.",
        ),
    },
    {
        "name": "Vwaza Marsh Wildlife Reserve", "slug": "vwaza-marsh-wildlife-reserve",
        "region": "Northern Region", "district": "Rumphi",
        "summary": "A wetland and woodland wildlife reserve in northern Malawi.",
        "latitude": "-11.0113",
        "longitude": "33.48221",
        "coordinate_source_url": "https://mapcarta.com/28067662",
        "coordinate_note": "OpenStreetMap/GeoNames-derived wildlife-reserve reference point; not a visitor entrance.",
        "description": (
            "Vwaza Marsh Wildlife Reserve is a protected area in northern "
            "Malawi. Its landscapes include marshland, open plains and the "
            "Lake Kazuni area, supporting wildlife viewing and birdlife."
        ),
        "sources": [
            (VISIT_NORTH, "Northern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_NORTH, "North Malawi", "Malawi Tourism", "other"),
            ("https://mapcarta.com/28067662", "Vwaza Marsh Wildlife Reserve coordinates", "Mapcarta / GeoNames", "other"),
        ],
        "image": (
            "Kazuni 1.jpg", "Dr. Thomas Wagner", "CC BY-SA 3.0",
            "https://creativecommons.org/licenses/by-sa/3.0/",
            "Dr. Thomas Wagner, CC BY-SA 3.0",
            "Lake Kazuni in Vwaza Marsh Wildlife Reserve.",
        ),
    },
    {
        "name": "Chintheche", "slug": "chintheche",
        "region": "Northern Region", "district": "Nkhata Bay",
        "summary": "A lakeshore area known for its beaches on Lake Malawi.",
        "latitude": "-11.830950",
        "longitude": "34.167030",
        "coordinate_source_url": "https://www.geonames.org/930727/chintheche.html",
        "coordinate_note": "GeoNames populated-place reference for Chintheche settlement in Nkhata Bay District; it is not a particular beach, lodge or airstrip.",
        "description": (
            "Chintheche is a northern lakeshore destination. Malawi tourism "
            "guidance highlights its beaches and lakeside accommodation."
        ),
        "sources": [
            (VISIT_NORTH, "Northern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_NORTH, "North Malawi", "Malawi Tourism", "other"),
            ("https://www.geonames.org/930727/chintheche.html", "Chintheche coordinates", "GeoNames", "other"),
        ],
    },
    {
        "name": "Karonga", "slug": "karonga",
        "region": "Northern Region", "district": "Karonga",
        "summary": "A northern lakeshore town with archaeological and cultural heritage.",
        "latitude": "-9.933333",
        "longitude": "33.933333",
        "coordinate_source_url": "https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf#page=2",
        "coordinate_note": "PCGN's Malawi Toponymic Factfile lists this as the Karonga administrative-centre location; it is a town reference point, not the museum entrance.",
        "description": (
            "Karonga is a northern Malawi town with a strong archaeological "
            "and cultural heritage profile. Tourism sources highlight its "
            "museum and the area's prehistoric discoveries."
        ),
        "sources": [
            (VISIT_NORTH, "Northern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_NORTH, "North Malawi", "Malawi Tourism", "other"),
            ("https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf#page=2", "Malawi Toponymic Factfile coordinates", "Permanent Committee on Geographical Names (UK)", "other"),
        ],
    },
    {
        "name": "Kasungu National Park", "slug": "kasungu-national-park",
        "region": "Central Region", "district": "Kasungu",
        "summary": "A large protected woodland and grassland area in central Malawi.",
        "description": (
            "Kasungu National Park is a major protected area in central "
            "Malawi, with miombo woodland, open grassland and wildlife "
            "viewing opportunities."
        ),
        "visitor_information": "The park contains woodland and grassland habitats with wildlife viewing and birdwatching opportunities.",
        "access_notes": "Confirm park entry, accommodation, road conditions and available facilities before travelling. Services may be more limited than at major southern safari destinations.",
        "sources": [
            (VISIT_CENTRAL, "Central Region", "Visit Malawi", "official_tourism"),
            (MALAWI_CENTRAL, "Central Malawi", "Malawi Tourism", "other"),
        ],
        "image": (
            "Buffalo herd in Kasungu National Park.jpg", "Salix Oculus",
            "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/",
            "Salix Oculus, CC BY-SA 4.0",
            "A herd of buffalo in Kasungu National Park.",
        ),
    },
    {
        "name": "Nkhotakota Wildlife Reserve", "slug": "nkhotakota-wildlife-reserve",
        "region": "Central Region", "district": "Nkhotakota",
        "summary": "A large miombo woodland reserve crossed by the Bua River.",
        "latitude": "-12.8725",
        "longitude": "34.0350",
        "coordinate_source_url": "https://www.keybiodiversityareas.org/en/site/factsheet/6671",
        "coordinate_note": "Key Biodiversity Areas central coordinate for the reserve; not a visitor entrance or lodge.",
        "description": (
            "Nkhotakota Wildlife Reserve is a central Malawi wilderness "
            "area known for miombo woodland and the Bua River landscape. "
            "Tourism sources describe its wildlife and conservation value."
        ),
        "visitor_information": "The reserve protects a large miombo woodland and river-valley landscape. Tourism is developing alongside conservation and community programmes.",
        "access_notes": "Contact African Parks directly before travel to confirm visitor access, accommodation, transport and available activities.",
        "sources": [
            (VISIT_CENTRAL, "Central Region", "Visit Malawi", "official_tourism"),
            (MALAWI_CENTRAL, "Central Malawi", "Malawi Tourism", "other"),
            ["https://www.africanparks.org/the-parks/nkhotakota/contact","Nkhotakota visitor contact","African Parks","conservation"],
            ("https://www.keybiodiversityareas.org/en/site/factsheet/6671", "Nkhotakota Wildlife Reserve coordinates", "Key Biodiversity Areas", "other"),
        ],
        "image": (
            "Nkhotakota Wildlife Reserve, Malawi (2499240070).jpg",
            "Joachim Huber", "CC BY-SA 2.0",
            "https://creativecommons.org/licenses/by-sa/2.0/",
            "Joachim Huber, CC BY-SA 2.0",
            "Landscape in Nkhotakota Wildlife Reserve.",
        ),
    },
    {
        "name": "Chongoni Rock Art Area", "slug": "chongoni-rock-art-area",
        "region": "Central Region", "district": "Dedza",
        "summary": "A UNESCO World Heritage landscape of ancient rock art.",
        "description": (
            "The Chongoni Rock Art Area lies in the forested granite hills "
            "near Dedza. It contains an important collection of rock art "
            "and is recognised as a UNESCO World Heritage Site."
        ),
        "latitude": "-14.218521",
        "longitude": "34.207074",
        "coordinate_source_url": "https://whc.unesco.org/en/list/476/maps",
        "coordinate_note": "UNESCO property reference point, not a visitor entrance or turn-by-turn navigation pin.",
        "access_notes": "This is a dispersed landscape of 127 rock-art sites, not a single visitor attraction. Malawi Tourism reports no visitor reception or centre and advises visitors to seek local guidance. Some shelters remain active ceremonial places. Confirm permission with local custodians and the Department of Antiquities before visiting; never enter a sacred or restricted site without permission.",
        "visitor_information": "The rock-art landscape preserves BaTwa hunter-gatherer and Chewa agriculturalist traditions and remains culturally significant. Arrange a locally knowledgeable guide before travelling to individual shelters.",
        "access_status": "confirm_before_visit",
        "sources": [
            (VISIT_CENTRAL, "Central Region", "Visit Malawi", "official_tourism"),
            (MALAWI_CENTRAL, "Central Malawi", "Malawi Tourism", "other"),
            ["https://whc.unesco.org/en/list/476/maps","Chongoni Rock-Art Area map and coordinates","UNESCO World Heritage Centre","heritage"],
        ],
        "image": (
            "Chongoni rock art.jpg", "Malawi", "Public domain",
            "https://creativecommons.org/publicdomain/mark/1.0/",
            "Malawi, public domain",
            "Rock painting at Mphunzi in the Chongoni Rock Art Area.",
        ),
    },
    {
        "name": "Senga Bay", "slug": "senga-bay",
        "region": "Central Region", "district": "Salima",
        "summary": "A popular Lake Malawi beach destination near Salima.",
        "latitude": "-13.75",
        "longitude": "34.61667",
        "coordinate_source_url": "https://mapcarta.com/14193560",
        "coordinate_note": "GeoNames-derived bay feature reference; not a specific beach, lodge or boat launch.",
        "description": (
            "Senga Bay is a central lakeshore destination with beaches and "
            "lakeside accommodation. It also provides access to the Marelli "
            "Islands in Lake Malawi National Park."
        ),
        "sources": [
            (VISIT_CENTRAL, "Central Region", "Visit Malawi", "official_tourism"),
            (MALAWI_CENTRAL, "Central Malawi", "Malawi Tourism", "other"),
            ("https://mapcarta.com/14193560", "Senga Bay coordinates", "Mapcarta / GeoNames", "other"),
        ],
        "image": (
            "Senga Bay Strand.JPG", "Brian Dell", "Public domain",
            "https://creativecommons.org/publicdomain/mark/1.0/",
            "Brian Dell, public domain",
            "Looking northeast along the beach at Senga Bay.",
        ),
    },
    {
        "name": "Dzalanyama Forest Reserve", "slug": "dzalanyama-forest-reserve",
        "region": "Central Region", "district": "Lilongwe",
        "summary": "A forest reserve in the hills west of Lilongwe.",
        "latitude": "-14.3706",
        "longitude": "33.6107",
        "coordinate_source_url": "https://www.keybiodiversityareas.org/en/site/factsheet/6673/site",
        "coordinate_note": "Key Biodiversity Areas central coordinate for the forest reserve; not the lodge or visitor gate.",
        "description": (
            "Dzalanyama Forest Reserve is a natural area west of Lilongwe. "
            "Tourism guidance identifies it as a place for nature exploration "
            "and birdwatching."
        ),
        "sources": [
            (VISIT_CENTRAL, "Central Region", "Visit Malawi", "official_tourism"),
            (MALAWI_CENTRAL, "Central Malawi", "Malawi Tourism", "other"),
            ("https://www.keybiodiversityareas.org/en/site/factsheet/6673/site", "Dzalanyama Forest Reserve coordinates", "Key Biodiversity Areas", "other"),
        ],
    },
    {
        "name": "Mua Mission", "slug": "mua-mission",
        "region": "Central Region", "district": "Dedza",
        "summary": "A cultural heritage centre known for wood carving and its museum.",
        "latitude": "-14.198542",
        "longitude": "34.525144",
        "coordinate_source_url": "https://www.google.mw/maps/place/Mua/@-14.201528,33.9645338,9z/data=!4m5!3m4!1s0x18df883dd6d016ef:0x65835991a1e0eb4d!8m2!3d-14.1985423!4d34.525144?hl=en",
        "coordinate_note": "The official Kungoni Centre location page links to this Google Maps place pin for Mua Mission. Treat it as the mission visitor reference point, not the boundary of the wider mission estate.",
        "description": (
            "Mua Mission is a cultural destination in the Dedza area. "
            "Malawi tourism sources highlight its cultural museum and "
            "wood-carving tradition."
        ),
        "image": (
            "Mua mission malawi.jpg", "Moongateclimber", "CC BY-SA 3.0",
            "https://creativecommons.org/licenses/by-sa/3.0/", "Moongateclimber, CC BY-SA 3.0",
            "The mission at Mua in central Malawi.",
        ),
        "sources": [
            (VISIT_CENTRAL, "Central Region", "Visit Malawi", "official_tourism"),
            (MALAWI_CENTRAL, "Central Malawi", "Malawi Tourism", "other"),
            ("https://kungoni.org/location-contact.html", "Location, contact and opening hours", "Kungoni Centre of Culture and Art", "heritage"),
        ],
    },
    {
        "name": "Lengwe National Park", "slug": "lengwe-national-park",
        "region": "Southern Region", "district": "Chikwawa",
        "summary": "A protected lowland park known for dry woodland and birdlife.",
        "latitude": "-16.25778",
        "longitude": "34.75139",
        "coordinate_source_url": "https://www.geonames.org/9613580/lengwe-national-park.html",
        "coordinate_note": "GeoNames national-park feature reference; not a specific visitor entrance.",
        "description": (
            "Lengwe National Park is in the Lower Shire Valley. Tourism "
            "information highlights its distinctive vegetation, birdlife "
            "and wildlife viewing."
        ),
        "sources": [
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_SOUTH, "South Malawi", "Malawi Tourism", "other"),
            ("https://www.geonames.org/9613580/lengwe-national-park.html", "Lengwe National Park coordinates", "Mapcarta / GeoNames", "other"),
        ],
        "image": (
            "Lengwe.jpg", "Dr. Thomas Wagner",
            "GNU Free Documentation License 1.2 or later",
            "https://www.gnu.org/licenses/fdl-1.2.html",
            "Dr. Thomas Wagner, GFDL 1.2 or later",
            "Landscape in Lengwe National Park, Malawi.",
        ),
    },
    {
        "name": "Thyolo Tea Estates", "slug": "thyolo-tea-estates",
        "region": "Southern Region", "district": "Thyolo",
        "summary": "A scenic tea-growing landscape in the Shire Highlands.",
        "description": (
            "The Thyolo area is associated with Malawi's tea-growing "
            "landscape. Tourism sources describe the tea estates as a "
            "distinctive part of the southern highlands scenery."
        ),
        "sources": [
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_SOUTH, "South Malawi", "Malawi Tourism", "other"),
        ],
        "image": (
            "Teeplantage bei Thyolo.jpg", "Dr. Ferdinand Groeger",
            "GNU Free Documentation License 1.2 or later",
            "https://www.gnu.org/licenses/fdl-1.2.html",
            "Dr. Ferdinand Groeger, GFDL 1.2 or later",
            "Tea plantation landscape near Thyolo.",
        ),
    },
    {
        "name": "Blantyre", "slug": "blantyre",
        "region": "Southern Region", "district": "Blantyre",
        "summary": "Malawi's commercial centre with historic buildings and city attractions.",
        "latitude": "-15.786944",
        "longitude": "35.013889",
        "coordinate_source_url": "https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf#page=2",
        "coordinate_note": "PCGN's Malawi Toponymic Factfile lists this as the Blantyre administrative-centre location; it is a city reference point, not an individual attraction entrance.",
        "description": (
            "Blantyre is Malawi's commercial capital. Tourism sources "
            "highlight its historic buildings, cultural attractions and "
            "position in the southern highlands."
        ),
        "sources": [
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_SOUTH, "South Malawi", "Malawi Tourism", "other"),
            ("https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf#page=2", "Malawi Toponymic Factfile coordinates", "Permanent Committee on Geographical Names (UK)", "other"),
        ],
    },
    {
        "name": "Lake Chilwa", "slug": "lake-chilwa",
        "region": "Southern Region", "district": "Zomba",
        "summary": "A shallow inland lake and important wetland landscape.",
        "description": (
            "Lake Chilwa is a shallow inland lake in southern Malawi. "
            "It is a significant wetland landscape with ecological and "
            "birdlife interest."
        ),
        "latitude": "-15.300000",
        "longitude": "35.700000",
        "coordinate_source_url": "https://whc.unesco.org/en/tentativelists/6906/",
        "coordinate_note": "Reference coordinate in Malawi's UNESCO Tentative List entry for the Lake Chilwa wetland, not a visitor entrance or boat launch.",
        "visitor_information": "Lake Chilwa is a shallow closed-basin wetland in southern Malawi. Malawi's UNESCO Tentative List entry describes open water, marshes, Typha swamps, floodplains and surrounding cultivated areas across Machinga, Phalombe and Zomba districts.",
        "access_notes": "The coordinate is a wetland reference point, not a public access point. Confirm a suitable local access location and community arrangements before visiting. Water levels and wetland conditions vary.",
        "access_status": "confirm_before_visit",
        "sources": [
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_SOUTH, "South Malawi", "Malawi Tourism", "other"),
            ["https://whc.unesco.org/en/tentativelists/6906/","Lake Chilwa Wetland tentative list entry","UNESCO World Heritage Centre","heritage"],
        ],
        "image": (
            "Chilwa.jpg", "NASA", "Public domain",
            "https://creativecommons.org/publicdomain/mark/1.0/",
            "NASA, public domain",
            "Satellite image of Lake Chilwa.",
        ),
    },
    {
        "name": "Mangochi Lakeshore", "slug": "mangochi-lakeshore",
        "region": "Southern Region", "district": "Mangochi",
        "summary": "A stretch of Lake Malawi shoreline with beaches and resorts.",
        "description": (
            "The Mangochi Lakeshore is a well-established tourism area on "
            "the southern part of Lake Malawi, with a range of beachside "
            "accommodation and lake activities."
        ),
        "sources": [
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_SOUTH, "South Malawi", "Malawi Tourism", "other"),
        ],
    },
    {
        "name": "Monkey Bay", "slug": "monkey-bay",
        "region": "Southern Region", "district": "Mangochi",
        "summary": "A Lake Malawi port town and gateway to the southern lakeshore.",
        "latitude": "-14.082390",
        "longitude": "34.916520",
        "coordinate_source_url": "https://www.geonames.org/926308/monkey-bay.html",
        "coordinate_note": "GeoNames populated-place reference for Monkey Bay town in Mangochi District; it is not a specific port jetty or lodge.",
        "description": (
            "Monkey Bay is a port town on Lake Malawi and an important "
            "transport point for the southern lakeshore. It is associated "
            "with lake travel and access to nearby destinations."
        ),
        "sources": [
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_SOUTH, "South Malawi", "Malawi Tourism", "other"),
            ("https://www.geonames.org/926308/monkey-bay.html", "Monkey Bay coordinates", "GeoNames", "other"),
        ],
    },
    {
        "name": "Mandala House and Museum", "slug": "mandala-house-museum",
        "region": "Southern Region", "district": "Blantyre",
        "destination_type": "museum",
        "summary": "Historic building housing collections on Malawi's history.",
        "latitude": "-15.792720",
        "longitude": "35.011510",
        "coordinate_source_url": "https://mapcarta.com/N4377684339",
        "coordinate_note": "Mapcarta's OpenStreetMap-derived Mandala House museum feature; this is the historic building point, not the wider Blantyre heritage district.",
        "description": "Mandala House is a historic building in Blantyre and home to the Society of Malawi. It preserves books, records and other materials relating to the country's history.",
        "image": (
            "Mandala Manager's House, Blantyre.jpg", "Wandumi", "CC BY-SA 3.0",
            "https://creativecommons.org/licenses/by-sa/3.0/", "Wandumi, CC BY-SA 3.0", "Historic Mandala Manager's House in Blantyre.",
        ),
        "visitor_information": "Mandala House is associated with the early history of Blantyre and houses a museum collection. Visit Malawi identifies it as a key historic attraction in the city.",
        "access_notes": "Current opening hours and admission arrangements were not confirmed in the official material reviewed. Contact the Department of Museums and Monuments before visiting.",
        "sources": [
            ("https://visitmalawi.mw/museums-and-monuments/", "Museums and Monuments", "Visit Malawi", "heritage"),
            ("https://visitmalawi.mw/blantyre-city/", "Blantyre City", "Visit Malawi", "official_tourism"),
            ("https://mapcarta.com/N4377684339", "Mandala House and Museum map feature", "OpenStreetMap via Mapcarta", "other"),
        ],
    },
    {
        "name": "Chichiri Museum", "slug": "chichiri-museum",
        "region": "Southern Region", "district": "Blantyre",
        "destination_type": "museum",
        "summary": "Malawi's national museum in Blantyre.",
        "latitude": "-15.804080",
        "longitude": "35.039480",
        "coordinate_source_url": "https://mapcarta.com/N3047298959",
        "coordinate_note": "OpenStreetMap museum feature for Chichiri Museum, operated by Museums of Malawi; this is the museum building point.",
        "description": "Chichiri Museum is a purpose-built museum at Chichiri Hill. Its collections cover natural history, ethnography, history and archaeology, with additional open-air exhibits.",
        "image": (
            "Chichiri Museum, Blantyre.jpg", "Wandumi", "CC BY-SA 3.0",
            "https://creativecommons.org/licenses/by-sa/3.0/", "Wandumi, CC BY-SA 3.0", "The Chichiri Museum building in Blantyre.",
        ),
        "opening_hours": "08:00–16:00, Monday–Sunday (published in a Malawi Embassy cultural guide; confirm directly before travel).",
        "visitor_information": "The national museum in Blantyre presents natural history, ethnography, history and archaeology, with indoor and outdoor exhibits.",
        "access_notes": "Opening hours are reproduced from a published embassy cultural guide and have not been independently confirmed as current. Contact the Department of Museums and Monuments before visiting, especially on public holidays.",
        "sources": [
            ("https://visitmalawi.mw/museums-and-monuments/", "Museums and Monuments", "Visit Malawi", "heritage"),
            ["https://www.malawiembassy.de/.cm4all/uproc.php/0/Experience%20the%20Cultural%20Heritage.pdf?_=18a9842bbec&cdp=a","Experience the Cultural Heritage guide","Malawi Embassy","other"],
            ("https://mapcarta.com/N3047298959", "Chichiri Museum map feature", "OpenStreetMap via Mapcarta", "other"),
        ],
    },
    {
        "name": "St Michael and All Angels Church", "slug": "st-michael-and-all-angels-church",
        "region": "Southern Region", "district": "Blantyre",
        "destination_type": "religious_heritage",
        "summary": "A landmark church associated with Blantyre's early history.",
        "latitude": "-15.784140",
        "longitude": "35.020760",
        "coordinate_source_url": "https://mapcarta.com/W266259053",
        "coordinate_note": "OpenStreetMap place-of-worship feature for St Michael and All Angels Church, Blantyre; this is the church building point.",
        "description": "St Michael and All Angels Church is one of Blantyre's notable historic landmarks.",
        "image": (
            "St Michael and All Angels Church facade, Blantyre, Malawi.JPG", "AndrewDressel", "CC BY-SA 3.0",
            "https://creativecommons.org/licenses/by-sa/3.0/", "AndrewDressel, CC BY-SA 3.0",
            "Facade of St Michael and All Angels Church in Blantyre.",
        ),
        "sources": [
            ("https://visitmalawi.mw/blantyre-city/", "Blantyre City", "Visit Malawi", "official_tourism"),
            ("https://mapcarta.com/W266259053", "St Michael and All Angels Church map feature", "OpenStreetMap via Mapcarta", "other"),
        ],
    },
    {
        "name": "Independence Arch", "slug": "independence-arch",
        "region": "Southern Region", "district": "Blantyre",
        "destination_type": "historical_site",
        "summary": "A monument commemorating Malawi's independence in 1964.",
        "latitude": "-15.804410",
        "longitude": "35.043550",
        "coordinate_source_url": "https://mapcarta.com/W265971916",
        "coordinate_note": "OpenStreetMap historic-monument feature listed as Independence Arc; it is the Blantyre Independence Arch monument point.",
        "description": "The Independence Arch in Blantyre commemorates Malawi's independence from Britain in 1964.",
        "image": (
            "Independence Arch, Blantyre.jpg", "Wandumi", "CC BY-SA 3.0",
            "https://creativecommons.org/licenses/by-sa/3.0/", "Wandumi, CC BY-SA 3.0",
            "Independence Arch in Blantyre, Malawi.",
        ),
        "visitor_information": "The arch in Blantyre commemorates Malawi's independence in 1964.",
        "access_notes": "Confirm safe pedestrian access and any restrictions or event-related closures locally.",
        "sources": [
            ("https://visitmalawi.mw/museums-and-monuments/", "Museums and Monuments", "Visit Malawi", "heritage"),
            ("https://mapcarta.com/W265971916", "Independence Arch map feature", "OpenStreetMap via Mapcarta", "other"),
        ],
    },
    {
        "name": "Mangochi Historic Monuments", "slug": "mangochi-historic-monuments",
        "region": "Southern Region", "district": "Mangochi",
        "destination_type": "historical_site",
        "summary": "Lakeshore monuments reflecting Mangochi's colonial and maritime history.",
        "description": "Mangochi contains historic monuments including a clock tower, a naval gun associated with the Gwendolen and a memorial to the MV Viphya disaster. Confirm public access locally.",
        "sources": [
            ("https://www.malawitourism.com/regions/south-malawi/mangochi/", "Mangochi", "Malawi Tourism", "other"),
        ],
    },
    {
        "name": "Lake Malawi Museum", "slug": "lake-malawi-museum",
        "region": "Southern Region", "district": "Mangochi",
        "destination_type": "museum",
        "summary": "A museum exploring the people, environment and transport history of Lake Malawi.",
        "latitude": "-14.480000",
        "longitude": "35.272360",
        "coordinate_source_url": "https://mapcarta.com/N902487985",
        "coordinate_note": "OpenStreetMap museum feature for Lake Malawi Museum in Mangochi town, near the Queen Victoria memorial and Bakili Muluzi Bridge.",
        "description": "The Lake Malawi Museum in Mangochi presents natural history, archaeology, ethnography and lake transport history, including displays connected with the Gwendolen gunboat.",
        "visitor_information": "The museum's exhibition theme is the people of Lake Malawi and their environment, including natural history, archaeology, ethnography and lake transport heritage.",
        "access_notes": "The museum is associated with the old Gymkhana Club in Mangochi. Current public opening arrangements were not confirmed in the available official material. Contact the Department of Museums and Monuments before visiting.",
        "sources": [
            ("https://visitmalawi.mw/museums-and-monuments/", "Museums and Monuments", "Visit Malawi", "heritage"),
            ("https://mapcarta.com/N902487985", "Lake Malawi Museum map feature", "OpenStreetMap via Mapcarta", "other"),
        ],
    },
    {
        "name": "Mtengatenga Postal Hut Museum", "slug": "mtengatenga-postal-hut-museum",
        "region": "Southern Region", "district": "Chiradzulu",
        "destination_type": "museum",
        "summary": "A restored postal rest hut interpreting early mail services.",
        "description": "The museum at Namaka interprets early postal services and foot-based mail routes between Blantyre and Zomba.",
        "visitor_information": "The restored postal rest hut interprets early mail routes and the development of postal services in Malawi. It is located at Namaka in Chiradzulu District along the Chilembwe Highway.",
        "access_notes": "A current public opening schedule was not found. Contact the Department of Museums and Monuments or local authorities before making a special trip.",
        "sources": [
            ("https://visitmalawi.mw/museums-and-monuments/", "Museums and Monuments", "Visit Malawi", "heritage"),
        ],
    },
    {
        "name": "Zomba Historic Town", "slug": "zomba-historic-town",
        "region": "Southern Region", "district": "Zomba",
        "destination_type": "town",
        "summary": "Malawi's former capital, with historic administrative buildings.",
        "latitude": "-15.385833",
        "longitude": "35.318889",
        "coordinate_source_url": "https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf#page=3",
        "coordinate_note": "PCGN's Malawi Toponymic Factfile lists this as the Zomba administrative-centre location; it is a town reference point, not the war memorial entrance.",
        "description": "Zomba served as the colonial administrative capital and later the capital of independent Malawi until 1975. Historic places include the former Governor's Residence and old Parliament building.",
        "image": (
            "Government House Zomba-Nyasaland.jpg", "National Archives of Malawi", "CC BY-SA 4.0",
            "https://creativecommons.org/licenses/by-sa/4.0/", "National Archives of Malawi, CC BY-SA 4.0",
            "Historic Government House in Zomba, Malawi.",
        ),
        "sources": [
            ("https://visitmalawi.mw/zomba/", "Zomba", "Visit Malawi", "official_tourism"),
            ("https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf#page=3", "Malawi Toponymic Factfile coordinates", "Permanent Committee on Geographical Names (UK)", "other"),
        ],
    },
    {
        "name": "Zomba War Memorial", "slug": "zomba-war-memorial",
        "region": "Southern Region", "district": "Zomba",
        "destination_type": "historical_site",
        "summary": "A memorial to East African Forces personnel who died during the Second World War.",
        "latitude": "-15.3938",
        "longitude": "35.31202",
        "coordinate_source_url": "https://mapcarta.com/N902534157",
        "coordinate_note": "OpenStreetMap monument feature for the King's African Rifles War Memorial in Zomba.",
        "description": "The Zomba War Memorial is within the Kings African Rifles Cantonment Cemetery at Cobbe Barracks. Confirm access because the site is within a military barracks.",
        "visitor_information": "The memorial commemorates members of the East African Forces who died in Malawi during the Second World War.",
        "access_notes": "Visit Malawi locates the memorial inside Cobbe Barracks. This is a controlled military site. Do not attempt entry without prior permission from the relevant authorities.",
        "access_status": "restricted",
        "sources": [
            ("https://visitmalawi.mw/museums-and-monuments/", "Museums and Monuments", "Visit Malawi", "heritage"),
            ("https://mapcarta.com/N902534157", "Zomba War Memorial coordinates", "Mapcarta / GeoNames", "other"),
        ],
    },
    {
        "name": "Khulubvi and Mbona Sacred Shrines", "slug": "khulubvi-mbona-sacred-shrines",
        "region": "Southern Region", "district": "Nsanje",
        "destination_type": "cultural_heritage",
        "summary": "Living sacred heritage sites associated with the Mbona rainmaking tradition.",
        "description": "The Khulubvi and Mbona shrines in the Lower Shire Valley are living cultural and spiritual heritage sites. Visits must be arranged respectfully with recognised local custodians.",
        "sources": [
            ("https://www.malawitourism.com/news-blogs/malawi-home-to-three-unesco-world-heritage-sites-and-counting/", "Malawi's heritage sites", "Malawi Tourism", "other"),
        ],
    },
    {
        "name": "National Memorial Tower", "slug": "national-memorial-tower",
        "region": "Central Region", "district": "Lilongwe",
        "destination_type": "historical_site",
        "summary": "A monument honouring those who died in the World Wars and other military operations.",
        "description": "The National Memorial Tower in central Lilongwe commemorates soldiers and civilians who died in the First and Second World Wars and other military operations.",
        "sources": [
            ("https://visitmalawi.mw/museums-and-monuments/", "Museums and Monuments", "Visit Malawi", "heritage"),
        ],
    },
    {
        "name": "Kamuzu Mausoleum", "slug": "kamuzu-mausoleum",
        "region": "Central Region", "district": "Lilongwe",
        "destination_type": "historical_site",
        "summary": "The mausoleum of Malawi's first president in Lilongwe.",
        "description": "The Kamuzu Mausoleum is the final resting place of Malawi's first president, Hastings Kamuzu Banda.",
        "sources": [
            ("https://visitmalawi.mw/museums-and-monuments/", "Museums and Monuments", "Visit Malawi", "heritage"),
        ],
    },
    {
        "name": "Nkhotakota Historic Heritage Sites", "slug": "nkhotakota-historic-heritage-sites",
        "region": "Central Region", "district": "Nkhotakota",
        "destination_type": "historical_site",
        "summary": "Lakeshore sites connected with the slave trade and David Livingstone's journeys.",
        "description": "Nkhotakota has important history connected with the nineteenth-century slave trade. Heritage points include the Livingstone Tree and remains associated with an early mosque. Use knowledgeable local guides and approach this history with care.",
        "sources": [
            ("https://www.malawitourism.com/regions/central-malawi/nkhotakota/", "Nkhotakota", "Malawi Tourism", "other"),
            ("https://www.malawitourism.com/news-blogs/in-the-footsteps-of-david-livingstone-discovering-nkhotakotas-historic-past/", "David Livingstone in Nkhotakota", "Malawi Tourism", "other"),
        ],
    },
    {
        "name": "Kungoni Centre of Culture and Art", "slug": "kungoni-centre-of-culture-and-art",
        "region": "Central Region", "district": "Dedza",
        "destination_type": "museum",
        "summary": "A cultural centre and ethnographic museum at Mua Mission.",
        "description": "The Kungoni Centre at Mua Mission preserves and interprets Malawi's cultural and artistic traditions through its ethnographic museum and wood-carving collections.",
        "opening_hours": "Monday–Saturday 08:00–16:00; closed Sunday. Public and church holiday hours should be checked.",
        "visitor_information": "The Chamare Museum, art gallery and showroom are at Mua Mission. The centre also offers cultural courses and group visits.",
        "access_notes": "The centre asks groups and cultural-course visitors to arrange visits in advance. Sunday visits may be arranged by email. The final approach includes a short dirt road or walk.",
        "sources": [
            ("https://www.kungoni.org/", "Kungoni Centre", "Kungoni Centre", "heritage"),
            ("https://www.malawitourism.com/regions/central-malawi/mua-mission/", "Mua Mission", "Malawi Tourism", "other"),
            ["https://kungoni.org/location-contact.html","Location, contact and opening hours","Kungoni Centre of Culture and Art","heritage"],
        ],
    },
    {
        "name": "Culture and Museum Centre Karonga", "slug": "culture-museum-centre-karonga",
        "region": "Northern Region", "district": "Karonga",
        "destination_type": "museum",
        "summary": "A museum presenting northern Malawi's history from prehistory to democracy.",
        "description": "The Culture and Museum Centre Karonga preserves and presents the area's natural and cultural heritage. Its exhibition theme, 'From Stone Age to Democracy', includes dinosaur fossils and prehistoric human remains.",
        "image": (
            "Karonga Museum.jpg", "Michaelphoya", "CC BY-SA 4.0",
            "https://creativecommons.org/licenses/by-sa/4.0/", "Michaelphoya, CC BY-SA 4.0", "The Culture and Museum Centre Karonga building.",
        ),
        "opening_hours": "Monday–Saturday 08:30–17:00; Sunday 13:00–17:00 (hours published by the centre; confirm before travel).",
        "visitor_information": "The From Stone Age to Democracy exhibition covers human origins and the natural and cultural history of the Karonga area, including Malawisaurus fossil material.",
        "access_notes": "Hours are published by the centre's visitor information page. Confirm current hours, group arrangements and any holiday changes before travelling.",
        "sources": [
            ("https://visitmalawi.mw/museums-and-monuments/", "Museums and Monuments", "Visit Malawi", "heritage"),
            ("https://www.malawitourism.com/regions/north-malawi/karonga/", "Karonga", "Malawi Tourism", "other"),
            ["https://www.warmheartofmalawi.org/","Visitor information","Cultural & Museum Centre Karonga","heritage"],
        ],
    },
    {
        "name": "Livingstonia Mission Stone House Museum", "slug": "livingstonia-stone-house-museum",
        "region": "Northern Region", "district": "Rumphi",
        "destination_type": "museum",
        "summary": "A museum in the former home of Livingstonia Mission founder Dr Robert Laws.",
        "description": "The Stone House Museum at Livingstonia interprets the history of the mission and early missionary activity. The building was once the home of Dr Robert Laws and is recognised as a national monument.",
        "image": (
            "Stone House, Livingstonia.jpg", "Michael Phoya", "CC BY-SA 3.0",
            "https://creativecommons.org/licenses/by-sa/3.0/", "Michael Phoya, CC BY-SA 3.0",
            "The Stone House, built in 1903, at Livingstonia Mission.",
        ),
        "visitor_information": "The Stone House museum at Khondowe interprets the history of the Livingstonia Mission and the life and work of Dr Robert Laws.",
        "access_notes": "The museum is part of the Livingstonia historic mission settlement. Confirm opening arrangements and local access before travelling.",
        "sources": [
            ("https://visitmalawi.mw/museums-and-monuments/", "Museums and Monuments", "Visit Malawi", "heritage"),
        ],
    },
    {
        "name": "Bandawe Mission Historic Site", "slug": "bandawe-mission-historic-site",
        "region": "Northern Region", "district": "Nkhata Bay",
        "destination_type": "historical_site",
        "summary": "A lakeshore site associated with an early Livingstonia mission settlement.",
        "latitude": "-11.921180",
        "longitude": "34.171850",
        "coordinate_source_url": "https://www.geonames.org/12178166/old-bandawe-church.html",
        "coordinate_note": "GeoNames point for Old Bandawe Church, a church feature in Nkhata Bay District, Northern Region. This is a site feature reference, not the boundary of the wider historic mission estate.",
        "description": "Bandawe near Chintheche is associated with an early phase of the Livingstonia mission before it moved farther north. Confirm access with local custodians.",
        "image": (
            '"Old Mission Station, Bandawe, Livingstonia", Malawi, ca.1910 (imp-cswc-GB-237-CSWC47-LS4-1-003).jpg', "Unknown photographer; Centre for the Study of World Christianity collection", "Public Domain Mark 1.0",
            "https://creativecommons.org/publicdomain/mark/1.0/", "Unknown photographer, International Mission Photography Archive, Public Domain Mark 1.0",
            "Archival photograph of the old Bandawe Mission station, circa 1910.",
        ),
        "visitor_information": "Bandawe is associated with an early phase of the Livingstonia mission before the mission moved farther north.",
        "access_notes": "This historic site is not presented as a staffed visitor attraction. Confirm access with local custodians and community representatives before travelling.",
        "sources": [
            ("https://www.malawitourism.com/experiences/culture/", "Culture", "Malawi Tourism", "other"),
            ("https://visitmalawi.mw/northern-region/", "Northern Region", "Visit Malawi", "official_tourism"),
            ("https://www.geonames.org/12178166/old-bandawe-church.html", "Old Bandawe Church coordinates", "GeoNames", "other"),
        ],
    },
    {
        "name": "Chizumulu Island", "slug": "chizumulu-island",
        "region": "Northern Region", "district": "Likoma",
        "destination_type": "island",
        "summary": "One of the two inhabited islands in Lake Malawi.",
        "latitude": "-12.019722",
        "longitude": "34.623611",
        "coordinate_source_url": "https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf#page=5",
        "coordinate_note": "PCGN's Malawi Toponymic Factfile lists this point for Chizumulu Island as a named island feature; it is an island reference point, not a landing jetty.",
        "description": "Chizumulu is one of the two inhabited islands in Lake Malawi. Transport and visitor arrangements should be checked before travel.",
        "sources": [
            ("https://visitmalawi.mw/likoma-and-chizumulu-islands/", "Likoma and Chizumulu Islands", "Visit Malawi", "official_tourism"),
            ("https://assets.publishing.service.gov.uk/media/68aee2f02f1856648215588f/Malawi_Toponymic_Factfile.pdf#page=5", "Malawi Toponymic Factfile coordinates", "Permanent Committee on Geographical Names (UK)", "other"),
        ],
    },
    {
        "name": "Nankoma Island", "slug": "nankoma-island",
        "region": "Central Region", "district": "Salima",
        "destination_type": "island",
        "summary": "An island in the Marelli Archipelago, home to Blue Zebra Island Lodge.",
        "latitude": "-13.902222",
        "longitude": "34.626944",
        "coordinate_source_url": "https://bluezebra.mw/wp-content/uploads/2020/03/Blue-Zebra-Directions-Matundu-Cottage-Collection-Point.pdf#page=1",
        "coordinate_note": "Blue Zebra's official directions PDF lists the Nankoma Island lodge at 13°54′08″ S, 34°37′37″ E. The separate 13.8138° S, 34.5929° E point is the Matundu Cottage mainland collection point, not the island lodge.",
        "description": "Nankoma Island is part of the Marelli Archipelago in Lake Malawi National Park. Blue Zebra Island Lodge is located on the island. Access is by boat; visitors should confirm transfers and current arrangements directly with the lodge before travelling.",
        "visitor_information": "Blue Zebra Island Lodge offers accommodation and lake-based activities. Confirm current services, rates and availability directly with the lodge.",
        "access_notes": "The island is reached by boat. Confirm departure point, transfer arrangements and timing with Blue Zebra Island Lodge before travel.",
        "sources": [
            ("https://bluezebra.mw/", "Blue Zebra Island Lodge", "Blue Zebra Island Lodge", "other"),
            ("https://bluezebra.mw/location/", "Location and directions", "Blue Zebra Island Lodge", "other"),
        ],
    },
]


DESTINATION_TYPE_BY_SLUG = {
    "cape-maclear": "lakeshore",
    "liwonde-national-park": "wildlife",
    "mount-mulanje": "mountain",
    "nyika-national-park": "wildlife",
    "zomba-plateau": "mountain",
    "majete-wildlife-reserve": "wildlife",
    "nkhata-bay": "lakeshore",
    "likoma-island": "island",
    "livingstonia": "historical_site",
    "viphya-highlands": "nature",
    "vwaza-marsh-wildlife-reserve": "wildlife",
    "chintheche": "lakeshore",
    "karonga": "town",
    "kasungu-national-park": "wildlife",
    "nkhotakota-wildlife-reserve": "wildlife",
    "chongoni-rock-art-area": "cultural_heritage",
    "senga-bay": "lakeshore",
    "dzalanyama-forest-reserve": "nature",
    "mua-mission": "cultural_heritage",
    "lengwe-national-park": "wildlife",
    "thyolo-tea-estates": "cultural_heritage",
    "blantyre": "town",
    "lake-chilwa": "nature",
    "mangochi-lakeshore": "lakeshore",
    "monkey-bay": "lakeshore"
}


class Command(BaseCommand):
    help = "Load an idempotent, sourced draft catalogue of Malawi destinations and images."

    def handle(self, *args, **options):
        created_destinations = created_sources = created_images = 0

        for item in STARTER_DESTINATIONS:
            region, _ = Region.objects.update_or_create(
                slug=slugify(item["region"]),
                defaults={"name": item["region"], "is_published": True},
            )
            district, _ = District.objects.update_or_create(
                region=region,
                slug=slugify(item["district"]),
                defaults={"name": item["district"], "is_published": True},
            )
            destination, created = Destination.objects.update_or_create(
                district=district,
                slug=item["slug"],
                defaults={
                    "name": item["name"],
                    "destination_type": item.get(
                        "destination_type",
                        DESTINATION_TYPE_BY_SLUG.get(item["slug"], "other"),
                    ),
                    "summary": item["summary"],
                    "description": item["description"],
                    "visitor_information": item.get("visitor_information", ""),
                    "access_notes": item.get("access_notes", ""),
                    "opening_hours": item.get("opening_hours", ""),
                    "best_visit_period": item.get("best_visit_period", ""),
                    "suggested_duration_minutes": item.get("suggested_duration_minutes"),
                    "access_status": item.get("access_status", "confirm_before_visit"),
                    "latitude": item.get("latitude"),
                    "longitude": item.get("longitude"),
                    "coordinate_source_url": item.get("coordinate_source_url", ""),
                    "coordinate_note": item.get("coordinate_note", ""),
                },
            )
            created_destinations += int(created)

            for url, title, publisher, source_type in item["sources"]:
                _, was_created = DestinationSource.objects.update_or_create(
                    destination=destination,
                    url=url,
                    defaults={
                        "source_type": source_type,
                        "title": title,
                        "publisher": publisher,
                    },
                )
                created_sources += int(was_created)

            if image := item.get("image"):
                filename, creator, license_name, license_url, attribution, alt_text = image
                encoded = quote(filename, safe="(),_-")
                image_url = (
                    "https://commons.wikimedia.org/wiki/Special:FilePath/"
                    f"{encoded}?width=1600"
                )
                source_url = f"https://commons.wikimedia.org/wiki/File:{encoded}"
                _, was_created = DestinationImage.objects.update_or_create(
                    destination=destination,
                    image_url=image_url,
                    defaults={
                        "source_url": source_url,
                        "creator": creator,
                        "license_name": license_name,
                        "license_url": license_url,
                        "attribution_text": attribution,
                        "alt_text": alt_text,
                        "is_cover": True,
                        "is_approved": False,
                        "sort_order": 0,
                    },
                )
                created_images += int(was_created)

        self.stdout.write(
            self.style.SUCCESS(
                f"Processed {len(STARTER_DESTINATIONS)} destinations: "
                f"{created_destinations} new destinations, {created_sources} "
                f"new source records and {created_images} new images. "
                "Destination records remain drafts until editorial approval."
            )
        )
