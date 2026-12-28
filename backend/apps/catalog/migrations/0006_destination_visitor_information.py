from django.db import migrations, models
from django.db.models import Q


class Migration(migrations.Migration):
    dependencies = [  # noqa: RUF012
        ("catalog", "0005_destination_type"),
    ]

    operations = [  # noqa: RUF012
        migrations.AddField(model_name="destination", name="visitor_information", field=models.TextField(blank=True)),
        migrations.AddField(model_name="destination", name="access_notes", field=models.TextField(blank=True)),
        migrations.AddField(model_name="destination", name="opening_hours", field=models.CharField(blank=True, max_length=500)),
        migrations.AddField(model_name="destination", name="best_visit_period", field=models.CharField(blank=True, max_length=240)),
        migrations.AddField(model_name="destination", name="suggested_duration_minutes", field=models.PositiveSmallIntegerField(blank=True, null=True)),
        migrations.AddField(model_name="destination", name="access_status", field=models.CharField(choices=[("confirm_before_visit", "Confirm before visit"), ("scheduled_visit", "Scheduled visit required"), ("restricted", "Restricted access"), ("seasonal", "Seasonal access"), ("closed", "Closed")], default="confirm_before_visit", max_length=24)),
        migrations.AddField(model_name="destination", name="coordinate_source_url", field=models.URLField(blank=True, max_length=500)),
        migrations.AddField(model_name="destination", name="coordinate_note", field=models.CharField(blank=True, max_length=300)),
        migrations.AddConstraint(model_name="destination", constraint=models.CheckConstraint(condition=(Q(latitude__isnull=True, coordinate_source_url="") | (Q(latitude__isnull=False) & ~Q(coordinate_source_url=""))), name="catalog_destination_coordinate_source")),
    ]
