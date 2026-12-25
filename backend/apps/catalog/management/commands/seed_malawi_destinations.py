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
            (LAKE_PARK, "Lake Malawi National Park", "Malawi Tourism", "tourism_council"),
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
            (MALAWI_GUIDE, "A first-timers guide to Malawi", "Malawi Tourism", "tourism_council"),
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
            (MALAWI_GUIDE, "A first-timers guide to Malawi", "Malawi Tourism", "tourism_council"),
            (MTC_BEST, "Best places to visit", "Malawi Tourism Council", "tourism_council"),
        ],
        "image": (
            "Ilala in Likoma Island.jpg", "Davidktorza", "CC BY-SA 4.0",
            "https://creativecommons.org/licenses/by-sa/4.0/",
            "Davidktorza, CC BY-SA 4.0",
            "The Ilala ferry beside the shore of Likoma Island.",
        ),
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

            filename, creator, license_name, license_url, attribution, alt_text = item["image"]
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
