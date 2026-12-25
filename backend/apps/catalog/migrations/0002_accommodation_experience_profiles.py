import uuid

import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [  # noqa: RUF012
        ("catalog", "0001_initial"),
    ]

    operations = [  # noqa: RUF012
        migrations.CreateModel(
            name="AccommodationProfile",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("accommodation_type", models.CharField(choices=[("hotel", "Hotel"), ("lodge", "Lodge"), ("guesthouse", "Guesthouse"), ("resort", "Resort"), ("campsite", "Campsite"), ("hostel", "Hostel"), ("self_catering", "Self-catering"), ("other", "Other")], max_length=24)),
                ("check_in_time", models.TimeField(blank=True, null=True)),
                ("check_out_time", models.TimeField(blank=True, null=True)),
                ("room_count", models.PositiveSmallIntegerField(blank=True, null=True)),
                ("amenities", models.JSONField(blank=True, default=list)),
                ("accessibility_info", models.TextField(blank=True)),
                ("location", models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name="accommodation_profile", to="catalog.businesslocation")),
            ],
            options={"ordering": ["location__business__name", "location__name"]},
        ),
        migrations.CreateModel(
            name="ExperienceProfile",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("experience_type", models.CharField(choices=[("adventure", "Adventure"), ("cultural", "Cultural"), ("wildlife", "Wildlife"), ("water", "Water"), ("hiking", "Hiking"), ("food", "Food and drink"), ("sightseeing", "Sightseeing"), ("other", "Other")], max_length=24)),
                ("duration_minutes", models.PositiveIntegerField(blank=True, null=True)),
                ("minimum_participants", models.PositiveSmallIntegerField(blank=True, null=True)),
                ("maximum_participants", models.PositiveSmallIntegerField(blank=True, null=True)),
                ("minimum_age", models.PositiveSmallIntegerField(blank=True, null=True)),
                ("starting_price", models.DecimalField(blank=True, decimal_places=2, max_digits=12, null=True)),
                ("price_currency", models.CharField(blank=True, choices=[("MWK", "Malawian Kwacha"), ("USD", "US Dollar")], max_length=3)),
                ("what_to_bring", models.TextField(blank=True)),
                ("included", models.TextField(blank=True)),
                ("accessibility_info", models.TextField(blank=True)),
                ("location", models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name="experience_profile", to="catalog.businesslocation")),
            ],
            options={"ordering": ["location__business__name", "location__name"]},
        ),
    ]
