import uuid

import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = [  # noqa: RUF012
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [  # noqa: RUF012
        migrations.CreateModel(
            name="Region",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("name", models.CharField(max_length=120, unique=True)),
                ("slug", models.SlugField(max_length=140, unique=True)),
                ("description", models.TextField(blank=True)),
                ("is_published", models.BooleanField(default=False)),
            ],
            options={"ordering": ["name"]},
        ),
        migrations.CreateModel(
            name="District",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("name", models.CharField(max_length=120)),
                ("slug", models.SlugField(max_length=140)),
                ("description", models.TextField(blank=True)),
                ("is_published", models.BooleanField(default=False)),
                ("region", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="districts", to="catalog.region")),
            ],
            options={"ordering": ["name"]},
        ),
        migrations.CreateModel(
            name="Destination",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("name", models.CharField(max_length=180)),
                ("slug", models.SlugField(max_length=200)),
                ("summary", models.CharField(blank=True, max_length=280)),
                ("description", models.TextField(blank=True)),
                ("latitude", models.DecimalField(blank=True, decimal_places=6, max_digits=9, null=True)),
                ("longitude", models.DecimalField(blank=True, decimal_places=6, max_digits=9, null=True)),
                ("status", models.CharField(choices=[("draft", "Draft"), ("published", "Published"), ("archived", "Archived")], default="draft", max_length=12)),
                ("is_featured", models.BooleanField(default=False)),
                ("published_at", models.DateTimeField(blank=True, null=True)),
                ("district", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="destinations", to="catalog.district")),
            ],
            options={"ordering": ["name"]},
        ),
        migrations.CreateModel(
            name="Business",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("name", models.CharField(max_length=180)),
                ("slug", models.SlugField(max_length=200, unique=True)),
                ("category", models.CharField(choices=[("accommodation", "Accommodation"), ("experience", "Experience"), ("tour_operator", "Tour operator"), ("transport", "Transport"), ("restaurant", "Restaurant"), ("other", "Other")], max_length=24)),
                ("description", models.TextField(blank=True)),
                ("public_email", models.EmailField(blank=True, max_length=254)),
                ("public_phone", models.CharField(blank=True, max_length=40)),
                ("website_url", models.URLField(blank=True, max_length=200)),
                ("booking_url", models.URLField(blank=True, max_length=200)),
                ("status", models.CharField(choices=[("draft", "Draft"), ("pending", "Pending review"), ("approved", "Approved"), ("rejected", "Rejected")], default="draft", max_length=12)),
                ("owner", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="businesses", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["name"]},
        ),
        migrations.CreateModel(
            name="BusinessLocation",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("name", models.CharField(max_length=160)),
                ("slug", models.SlugField(max_length=180)),
                ("address", models.TextField()),
                ("latitude", models.DecimalField(blank=True, decimal_places=6, max_digits=9, null=True)),
                ("longitude", models.DecimalField(blank=True, decimal_places=6, max_digits=9, null=True)),
                ("public_email", models.EmailField(blank=True, max_length=254)),
                ("public_phone", models.CharField(blank=True, max_length=40)),
                ("is_primary", models.BooleanField(default=False)),
                ("is_published", models.BooleanField(default=False)),
                ("business", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="locations", to="catalog.business")),
                ("district", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.PROTECT, related_name="business_locations", to="catalog.district")),
            ],
            options={"ordering": ["business__name", "name"]},
        ),
        migrations.AddConstraint(
            model_name="district",
            constraint=models.UniqueConstraint(fields=("region", "slug"), name="catalog_unique_district_slug_per_region"),
        ),
        migrations.AddConstraint(
            model_name="district",
            constraint=models.UniqueConstraint(fields=("region", "name"), name="catalog_unique_district_name_per_region"),
        ),
        migrations.AddConstraint(
            model_name="destination",
            constraint=models.UniqueConstraint(fields=("district", "slug"), name="catalog_unique_destination_slug_per_district"),
        ),
        migrations.AddConstraint(
            model_name="businesslocation",
            constraint=models.UniqueConstraint(fields=("business", "slug"), name="catalog_unique_location_slug_per_business"),
        ),
        migrations.AddConstraint(
            model_name="businesslocation",
            constraint=models.UniqueConstraint(condition=models.Q(("is_primary", True)), fields=("business",), name="catalog_one_primary_location_per_business"),
        ),
    ]
