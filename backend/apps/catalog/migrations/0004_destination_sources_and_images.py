import uuid

import django.db.models.deletion
from django.db import migrations, models
from django.db.models import Q


class Migration(migrations.Migration):
    dependencies = [  # noqa: RUF012
        ("catalog", "0003_destination_coordinate_constraints"),
    ]

    operations = [  # noqa: RUF012
        migrations.CreateModel(
            name="DestinationSource",
            fields=[
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "id",
                    models.UUIDField(
                        default=uuid.uuid4,
                        editable=False,
                        primary_key=True,
                        serialize=False,
                    ),
                ),
                (
                    "source_type",
                    models.CharField(
                        choices=[
                            ("official_tourism", "Official tourism source"),
                            ("tourism_council", "Tourism council or industry source"),
                            ("conservation", "Conservation organisation"),
                            ("heritage", "Heritage organisation"),
                            ("other", "Other"),
                        ],
                        max_length=24,
                    ),
                ),
                ("title", models.CharField(max_length=240)),
                ("publisher", models.CharField(max_length=180)),
                ("url", models.URLField(max_length=500)),
                ("notes", models.TextField(blank=True)),
                (
                    "destination",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="sources",
                        to="catalog.destination",
                    ),
                ),
            ],
            options={"ordering": ["publisher", "title"]},
        ),
        migrations.AddConstraint(
            model_name="destinationsource",
            constraint=models.UniqueConstraint(
                fields=("destination", "url"),
                name="catalog_unique_destination_source_url",
            ),
        ),
        migrations.CreateModel(
            name="DestinationImage",
            fields=[
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "id",
                    models.UUIDField(
                        default=uuid.uuid4,
                        editable=False,
                        primary_key=True,
                        serialize=False,
                    ),
                ),
                ("image_url", models.URLField(max_length=1000)),
                ("source_url", models.URLField(max_length=500)),
                ("creator", models.CharField(max_length=180)),
                ("license_name", models.CharField(max_length=120)),
                ("license_url", models.URLField(max_length=500)),
                ("attribution_text", models.CharField(max_length=500)),
                ("alt_text", models.CharField(max_length=240)),
                ("is_cover", models.BooleanField(default=False)),
                ("is_approved", models.BooleanField(default=False)),
                ("sort_order", models.PositiveSmallIntegerField(default=0)),
                (
                    "destination",
                    models.ForeignKey(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="images",
                        to="catalog.destination",
                    ),
                ),
            ],
            options={"ordering": ["sort_order", "created_at"]},
        ),
        migrations.AddConstraint(
            model_name="destinationimage",
            constraint=models.UniqueConstraint(
                fields=("destination", "image_url"),
                name="catalog_unique_destination_image_url",
            ),
        ),
        migrations.AddConstraint(
            model_name="destinationimage",
            constraint=models.UniqueConstraint(
                condition=Q(is_cover=True),
                fields=("destination",),
                name="catalog_one_cover_image_per_destination",
            ),
        ),
    ]
