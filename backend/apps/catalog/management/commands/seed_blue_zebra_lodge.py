from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.accounts.models import User
from apps.catalog.models import (
    AccommodationProfile,
    Business,
    BusinessLocation,
    Destination,
    DestinationSource,
    District,
    Region,
)


class Command(BaseCommand):
    help = "Publish the sourced Blue Zebra Island Lodge accommodation listing."

    def handle(self, *args, **options):
        region, _ = Region.objects.update_or_create(
            slug="central-region",
            defaults={"name": "Central Region", "is_published": True},
        )
        district, _ = District.objects.update_or_create(
            region=region,
            slug="salima",
            defaults={"name": "Salima", "is_published": True},
        )
        destination, _ = Destination.objects.update_or_create(
            district=district,
            slug="nankoma-island",
            defaults={
                "name": "Nankoma Island",
                "destination_type": Destination.DestinationType.ISLAND,
                "summary": "An island in the Marelli Archipelago, home to Blue Zebra Island Lodge.",
                "description": (
                    "Nankoma Island is part of the Marelli Archipelago in Lake Malawi "
                    "National Park. Blue Zebra Island Lodge is located on the island. "
                    "Visitors should confirm current services and boat transfers "
                    "directly with the lodge before travelling."
                ),
                "visitor_information": (
                    "The lodge describes nature trails, birding, kayaking, snorkelling, "
                    "boat cruises, a spa and pool facilities. Confirm current services "
                    "and availability with the lodge."
                ),
                "access_notes": (
                    "Island access is by boat. The lodge's contact page currently lists "
                    "Whistlers Cottage, Senga Bay as its boat pick-up point, with a "
                    "scheduled arrival transfer at 12:00 and departure transfer at 11:00. "
                    "Advance bookings are required. Confirm the latest pick-up point, "
                    "schedule and operating status directly before travel."
                ),
                "access_status": "confirm_before_visit",
                "status": Destination.PublicationStatus.PUBLISHED,
                "published_at": timezone.now(),
            },
        )
        sources = (
            (
                "https://bluezebra.mw/",
                "Blue Zebra Island Lodge",
                "Blue Zebra Island Lodge",
            ),
            (
                "https://bluezebra.mw/contact-us/",
                "Reservations, location and boat transfers",
                "Blue Zebra Island Lodge",
            ),
            (
                "https://bluezebra.mw/experience/",
                "The Blue Zebra Experience",
                "Blue Zebra Island Lodge",
            ),
        )
        for url, title, publisher in sources:
            DestinationSource.objects.update_or_create(
                destination=destination,
                url=url,
                defaults={
                    "source_type": DestinationSource.SourceType.OTHER,
                    "title": title,
                    "publisher": publisher,
                },
            )

        owner_email = "catalog@explore-mw.invalid"
        owner, created = User.objects.get_or_create(
            email=owner_email,
            defaults={"first_name": "EXPLORE MW", "last_name": "Catalogue"},
        )
        if created:
            owner.set_unusable_password()
            owner.save(update_fields=["password"])

        business, _ = Business.objects.update_or_create(
            slug="blue-zebra-island-lodge",
            defaults={
                "owner": owner,
                "name": "Blue Zebra Island Lodge",
                "category": Business.Category.ACCOMMODATION,
                "description": (
                    "A conservation-focused island lodge on Nankoma Island in the "
                    "Marelli Archipelago, within Lake Malawi National Park. The lodge "
                    "lists nature trails, birding, kayaking, snorkelling, boat cruises, "
                    "a spa, pool and dining. Boat access is arranged in advance. Its "
                    "contact page lists Whistlers Cottage, Senga Bay as the pick-up "
                    "point, with scheduled transfers; contact the lodge to confirm "
                    "current transfer details, operating status, rates and availability."
                ),
                "public_email": "info@bluezebra.mw",
                "public_phone": "+265 992 244 244",
                "website_url": "https://bluezebra.mw/",
                "booking_url": "",
                "status": Business.ReviewStatus.APPROVED,
            },
        )
        location, _ = BusinessLocation.objects.update_or_create(
            business=business,
            slug="nankoma-island",
            defaults={
                "district": district,
                "name": "Nankoma Island",
                "locality": "Nankoma Island, Lake Malawi National Park",
                "address": "Nankoma Island, Lake Malawi National Park, Central Region, Malawi",
                "public_email": "info@bluezebra.mw",
                "public_phone": "+265 992 244 244",
                "booking_url": "",
                "is_primary": True,
                "is_published": True,
            },
        )
        AccommodationProfile.objects.update_or_create(
            location=location,
            defaults={
                "accommodation_type": AccommodationProfile.AccommodationType.LODGE,
                "amenities": [
                    "Pool",
                    "Dining",
                    "Spa",
                    "Kayaking",
                    "Snorkelling",
                    "Nature trails",
                    "Birdwatching",
                    "Boat cruises",
                ],
            },
        )

        self.stdout.write(
            self.style.SUCCESS(
                "Blue Zebra Island Lodge is published as an accommodation listing "
                "with sourced Nankoma Island access information."
            )
        )
