from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [  # noqa: RUF012
        ("catalog", "0004_destination_sources_and_images"),
    ]

    operations = [  # noqa: RUF012
        migrations.AddField(
            model_name="destination",
            name="destination_type",
            field=models.CharField(
                choices=[
                    ("nature", "Nature"),
                    ("wildlife", "Wildlife"),
                    ("lakeshore", "Lakeshore"),
                    ("mountain", "Mountain"),
                    ("island", "Island"),
                    ("town", "Town"),
                    ("historical_site", "Historical site"),
                    ("museum", "Museum"),
                    ("cultural_heritage", "Cultural heritage"),
                    ("religious_heritage", "Religious heritage"),
                    ("other", "Other"),
                ],
                default="other",
                max_length=24,
            ),
        ),
    ]
