import uuid

import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("catalog", "0009_business_location_locality"),
    ]

    operations = [
        migrations.CreateModel(
            name="BusinessImage",
            fields=[
                ("id", models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True, serialize=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("image_url", models.URLField(max_length=1000)),
                ("source_url", models.URLField(blank=True, max_length=500)),
                ("creator", models.CharField(blank=True, max_length=180)),
                ("rights_holder", models.CharField(blank=True, max_length=180)),
                ("rights_basis", models.CharField(choices=[("creative_commons", "Creative Commons"), ("public_domain", "Public domain"), ("written_permission", "Written permission"), ("owner_submitted", "Submitted by business owner")], max_length=24)),
                ("license_name", models.CharField(blank=True, max_length=120)),
                ("license_url", models.URLField(blank=True, max_length=500)),
                ("rights_evidence", models.TextField(blank=True)),
                ("attribution_text", models.CharField(blank=True, max_length=500)),
                ("alt_text", models.CharField(max_length=240)),
                ("is_cover", models.BooleanField(default=False)),
                ("is_approved", models.BooleanField(default=False)),
                ("sort_order", models.PositiveSmallIntegerField(default=0)),
                ("business", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="images", to="catalog.business")),
            ],
            options={"ordering": ["sort_order", "created_at"]},
        ),
        migrations.AddConstraint(
            model_name="businessimage",
            constraint=models.UniqueConstraint(fields=("business", "image_url"), name="catalog_unique_business_image_url"),
        ),
        migrations.AddConstraint(
            model_name="businessimage",
            constraint=models.UniqueConstraint(condition=models.Q(("is_cover", True)), fields=("business",), name="catalog_one_business_cover_image"),
        ),
    ]
