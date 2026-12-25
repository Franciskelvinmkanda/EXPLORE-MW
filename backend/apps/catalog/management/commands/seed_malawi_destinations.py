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
        "description": (
            "Cape Maclear sits at the southern end of Lake Malawi and provides "
            "access to Lake Malawi National Park, its islands and freshwater "
            "habitats. Tourism sources describe water-based activities and "
            "nature viewing in the area."
        ),
        "sources": [
            (VISIT_SCENERY, "Scenery", "Visit Malawi", "official_tourism"),
            (LAKE_PARK, "Lake Malawi National Park", "Malawi Tourism", "other"),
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
        "description": (
            "Liwonde National Park is a southern Malawi wildlife destination. "
            "Tourism information highlights the Shire River landscape and "
            "wildlife viewing, including boat-based experiences."
        ),
        "sources": [
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            (MTC_BEST, "Best places to visit", "Malawi Tourism Council", "tourism_council"),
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
        "description": (
            "Mount Mulanje is a major highland landscape in southern Malawi. "
            "Tourism sources identify the massif as a destination for hiking "
            "and outdoor exploration."
        ),
        "sources": [
            (VISIT_TOP, "Top destinations", "Visit Malawi", "official_tourism"),
            (MTC_BEST, "Best places to visit", "Malawi Tourism Council", "tourism_council"),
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
        "description": (
            "Nyika National Park is in northern Malawi and extends across "
            "Rumphi, Chitipa and Karonga districts. Official tourism information "
            "describes plateau scenery, grasslands, forests, waterfalls and rivers."
        ),
        "sources": [
            (VISIT_SCENERY, "Scenery", "Visit Malawi", "official_tourism"),
            (MTC_BEST, "Best places to visit", "Malawi Tourism Council", "tourism_council"),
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
        "description": (
            "Zomba Plateau is a southern Malawi highland destination. Tourism "
            "information highlights its views and forest activities, including "
            "walking, trekking and mountain biking."
        ),
        "sources": [
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            (MTC_BEST, "Best places to visit", "Malawi Tourism Council", "tourism_council"),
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
        "description": (
            "Majete Wildlife Reserve is a southern Malawi conservation and "
            "wildlife destination. The Malawi Tourism Council highlights its "
            "safari experiences and conservation work."
        ),
        "sources": [
            (MTC_BEST, "Best places to visit", "Malawi Tourism Council", "tourism_council"),
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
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
        "description": (
            "Nkhata Bay is one of the lakeshore destinations featured in "
            "Malawi travel information. The settlement provides access to "
            "Lake Malawi's shoreline and lake-based travel experiences."
        ),
        "sources": [
            (MALAWI_GUIDE, "A first-timers guide to Malawi", "Malawi Tourism", "other"),
            (VISIT_SCENERY, "Scenery", "Visit Malawi", "official_tourism"),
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
        "description": (
            "Likoma Island is one of the Lake Malawi island destinations "
            "included in Malawi travel guidance. The island is reached by "
            "lake transport and forms part of the country's lakeshore tourism offer."
        ),
        "sources": [
            (MALAWI_GUIDE, "A first-timers guide to Malawi", "Malawi Tourism", "other"),
            (MTC_BEST, "Best places to visit", "Malawi Tourism Council", "tourism_council"),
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
        "description": (
            "Livingstonia is a historic mission settlement in the northern "
            "highlands. Tourism information highlights its heritage buildings, "
            "elevated setting and views over Lake Malawi."
        ),
        "sources": [
            (VISIT_NORTH, "Northern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_NORTH, "North Malawi", "Malawi Tourism", "other"),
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
        "description": (
            "Vwaza Marsh Wildlife Reserve is a protected area in northern "
            "Malawi. Its landscapes include marshland, open plains and the "
            "Lake Kazuni area, supporting wildlife viewing and birdlife."
        ),
        "sources": [
            (VISIT_NORTH, "Northern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_NORTH, "North Malawi", "Malawi Tourism", "other"),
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
        "description": (
            "Chintheche is a northern lakeshore destination. Malawi tourism "
            "guidance highlights its beaches and lakeside accommodation."
        ),
        "sources": [
            (VISIT_NORTH, "Northern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_NORTH, "North Malawi", "Malawi Tourism", "other"),
        ],
    },
    {
        "name": "Karonga", "slug": "karonga",
        "region": "Northern Region", "district": "Karonga",
        "summary": "A northern lakeshore town with archaeological and cultural heritage.",
        "description": (
            "Karonga is a northern Malawi town with a strong archaeological "
            "and cultural heritage profile. Tourism sources highlight its "
            "museum and the area's prehistoric discoveries."
        ),
        "sources": [
            (VISIT_NORTH, "Northern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_NORTH, "North Malawi", "Malawi Tourism", "other"),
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
        "description": (
            "Nkhotakota Wildlife Reserve is a central Malawi wilderness "
            "area known for miombo woodland and the Bua River landscape. "
            "Tourism sources describe its wildlife and conservation value."
        ),
        "sources": [
            (VISIT_CENTRAL, "Central Region", "Visit Malawi", "official_tourism"),
            (MALAWI_CENTRAL, "Central Malawi", "Malawi Tourism", "other"),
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
        "sources": [
            (VISIT_CENTRAL, "Central Region", "Visit Malawi", "official_tourism"),
            (MALAWI_CENTRAL, "Central Malawi", "Malawi Tourism", "other"),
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
        "description": (
            "Senga Bay is a central lakeshore destination with beaches and "
            "lakeside accommodation. It also provides access to the Marelli "
            "Islands in Lake Malawi National Park."
        ),
        "sources": [
            (VISIT_CENTRAL, "Central Region", "Visit Malawi", "official_tourism"),
            (MALAWI_CENTRAL, "Central Malawi", "Malawi Tourism", "other"),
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
        "description": (
            "Dzalanyama Forest Reserve is a natural area west of Lilongwe. "
            "Tourism guidance identifies it as a place for nature exploration "
            "and birdwatching."
        ),
        "sources": [
            (VISIT_CENTRAL, "Central Region", "Visit Malawi", "official_tourism"),
            (MALAWI_CENTRAL, "Central Malawi", "Malawi Tourism", "other"),
        ],
    },
    {
        "name": "Mua Mission", "slug": "mua-mission",
        "region": "Central Region", "district": "Dedza",
        "summary": "A cultural heritage centre known for wood carving and its museum.",
        "description": (
            "Mua Mission is a cultural destination in the Dedza area. "
            "Malawi tourism sources highlight its cultural museum and "
            "wood-carving tradition."
        ),
        "sources": [
            (VISIT_CENTRAL, "Central Region", "Visit Malawi", "official_tourism"),
            (MALAWI_CENTRAL, "Central Malawi", "Malawi Tourism", "other"),
        ],
    },
    {
        "name": "Lengwe National Park", "slug": "lengwe-national-park",
        "region": "Southern Region", "district": "Chikwawa",
        "summary": "A protected lowland park known for dry woodland and birdlife.",
        "description": (
            "Lengwe National Park is in the Lower Shire Valley. Tourism "
            "information highlights its distinctive vegetation, birdlife "
            "and wildlife viewing."
        ),
        "sources": [
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_SOUTH, "South Malawi", "Malawi Tourism", "other"),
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
        "description": (
            "Blantyre is Malawi's commercial capital. Tourism sources "
            "highlight its historic buildings, cultural attractions and "
            "position in the southern highlands."
        ),
        "sources": [
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_SOUTH, "South Malawi", "Malawi Tourism", "other"),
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
        "sources": [
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_SOUTH, "South Malawi", "Malawi Tourism", "other"),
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
        "description": (
            "Monkey Bay is a port town on Lake Malawi and an important "
            "transport point for the southern lakeshore. It is associated "
            "with lake travel and access to nearby destinations."
        ),
        "sources": [
            (VISIT_SOUTH, "Southern Region", "Visit Malawi", "official_tourism"),
            (MALAWI_SOUTH, "South Malawi", "Malawi Tourism", "other"),
        ],
    },
]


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
                    "summary": item["summary"],
                    "description": item["description"],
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
                        "is_approved": True,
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
