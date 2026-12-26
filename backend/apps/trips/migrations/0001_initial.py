# Generated for the guest and account trip planner.
import uuid

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ("catalog", "0006_destination_visitor_information"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="Trip",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("title", models.CharField(default="My Malawi trip", max_length=140)),
                ("guest_token_hash", models.CharField(blank=True, max_length=160)),
                ("guest_expires_at", models.DateTimeField(blank=True, null=True)),
                ("claimed_at", models.DateTimeField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("owner", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, related_name="trips", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["-updated_at"]},
        ),
        migrations.CreateModel(
            name="TripDay",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("day_number", models.PositiveSmallIntegerField()),
                ("date", models.DateField(blank=True, null=True)),
                ("notes", models.CharField(blank=True, max_length=500)),
                ("trip", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="days", to="trips.trip")),
            ],
            options={"ordering": ["day_number"]},
        ),
        migrations.CreateModel(
            name="TripItem",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("note", models.CharField(blank=True, max_length=500)),
                ("position", models.PositiveSmallIntegerField(default=0)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("accommodation", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, to="catalog.accommodationprofile")),
                ("day", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="items", to="trips.tripday")),
                ("destination", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, to="catalog.destination")),
                ("experience", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.CASCADE, to="catalog.experienceprofile")),
            ],
            options={"ordering": ["position", "id"]},
        ),
        migrations.AddConstraint(
            model_name="trip",
            constraint=models.CheckConstraint(
                condition=(
                    models.Q(owner__isnull=False, guest_token_hash="", guest_expires_at__isnull=True)
                    | models.Q(owner__isnull=True, guest_token_hash__gt="", guest_expires_at__isnull=False)
                ),
                name="trips_exactly_one_access_owner",
            ),
        ),
        migrations.AddConstraint(
            model_name="tripday",
            constraint=models.UniqueConstraint(fields=("trip", "day_number"), name="trips_unique_day_number"),
        ),
        migrations.AddConstraint(
            model_name="tripitem",
            constraint=models.CheckConstraint(
                condition=(
                    models.Q(destination__isnull=False, experience__isnull=True, accommodation__isnull=True)
                    | models.Q(destination__isnull=True, experience__isnull=False, accommodation__isnull=True)
                    | models.Q(destination__isnull=True, experience__isnull=True, accommodation__isnull=False)
                ),
                name="trips_item_exactly_one_catalogue_target",
            ),
        ),
    ]
