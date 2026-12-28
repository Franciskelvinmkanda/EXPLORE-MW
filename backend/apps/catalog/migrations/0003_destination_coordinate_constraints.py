from django.db import migrations, models
from django.db.models import Q


class Migration(migrations.Migration):
    dependencies = [  # noqa: RUF012
        ("catalog", "0002_accommodation_experience_profiles"),
    ]

    operations = [  # noqa: RUF012
        migrations.AddConstraint(
            model_name="destination",
            constraint=models.CheckConstraint(
                condition=(
                    Q(latitude__isnull=True, longitude__isnull=True)
                    | Q(latitude__isnull=False, longitude__isnull=False)
                ),
                name="catalog_destination_coordinates_pair",
            ),
        ),
        migrations.AddConstraint(
            model_name="destination",
            constraint=models.CheckConstraint(
                condition=(
                    Q(latitude__isnull=True)
                    | Q(latitude__gte=-90, latitude__lte=90)
                ),
                name="catalog_destination_latitude_range",
            ),
        ),
        migrations.AddConstraint(
            model_name="destination",
            constraint=models.CheckConstraint(
                condition=(
                    Q(longitude__isnull=True)
                    | Q(longitude__gte=-180, longitude__lte=180)
                ),
                name="catalog_destination_longitude_range",
            ),
        ),
    ]
