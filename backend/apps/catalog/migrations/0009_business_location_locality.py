from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("catalog", "0008_business_location_booking_url"),
    ]

    operations = [
        migrations.AddField(
            model_name="businesslocation",
            name="locality",
            field=models.CharField(blank=True, max_length=160),
        ),
    ]
