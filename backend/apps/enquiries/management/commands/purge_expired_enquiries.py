from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.enquiries.models import BusinessEnquiry


class Command(BaseCommand):
    help = "Permanently delete business enquiries past their retention date."

    def handle(self, *args, **options):
        deleted, _ = BusinessEnquiry.objects.filter(
            expires_at__lte=timezone.now()
        ).delete()
        self.stdout.write(
            self.style.SUCCESS(f"Deleted {deleted} expired enquiry record(s).")
        )
