import uuid

from django.conf import settings
from django.db import models
from django.db.models import Q


class Trip(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="trips",
    )
    title = models.CharField(max_length=140, default="My Malawi trip")
    guest_token_hash = models.CharField(max_length=160, blank=True)
    guest_expires_at = models.DateTimeField(null=True, blank=True)
    claimed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]
        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(owner__isnull=False, guest_token_hash="", guest_expires_at__isnull=True)
                    | Q(owner__isnull=True, guest_token_hash__gt="", guest_expires_at__isnull=False)
                ),
                name="trips_exactly_one_access_owner",
            ),
        ]

    def __str__(self):
        return self.title


class TripDay(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name="days")
    day_number = models.PositiveSmallIntegerField()
    date = models.DateField(null=True, blank=True)
    notes = models.CharField(max_length=500, blank=True)

    class Meta:
        ordering = ["day_number"]
        constraints = [
            models.UniqueConstraint(
                fields=["trip", "day_number"],
                name="trips_unique_day_number",
            ),
        ]


class TripItem(models.Model):
    day = models.ForeignKey(TripDay, on_delete=models.CASCADE, related_name="items")
    destination = models.ForeignKey(
        "catalog.Destination", on_delete=models.CASCADE, null=True, blank=True
    )
    experience = models.ForeignKey(
        "catalog.ExperienceProfile", on_delete=models.CASCADE, null=True, blank=True
    )
    accommodation = models.ForeignKey(
        "catalog.AccommodationProfile", on_delete=models.CASCADE, null=True, blank=True
    )
    note = models.CharField(max_length=500, blank=True)
    position = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["position", "id"]
        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(destination__isnull=False, experience__isnull=True, accommodation__isnull=True)
                    | Q(destination__isnull=True, experience__isnull=False, accommodation__isnull=True)
                    | Q(destination__isnull=True, experience__isnull=True, accommodation__isnull=False)
                ),
                name="trips_item_exactly_one_catalogue_target",
            ),
        ]
