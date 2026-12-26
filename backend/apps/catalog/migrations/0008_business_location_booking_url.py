from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("catalog", "0007_travel_guide"),
    ]

    operations = [
        migrations.AddField(
            model_name="businesslocation",
            name="booking_url",
            field=models.URLField(blank=True),
        ),
    ]
