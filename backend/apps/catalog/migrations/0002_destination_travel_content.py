from django.db import migrations, models
class Migration(migrations.Migration):
    dependencies=[('catalog','0001_initial')]
    operations=[
        migrations.AddField(model_name='destination',name='gallery_images',field=models.JSONField(blank=True,default=list)),
        migrations.AddField(model_name='destination',name='best_time_to_visit',field=models.CharField(blank=True,max_length=240)),
        migrations.AddField(model_name='destination',name='getting_there',field=models.TextField(blank=True)),
        migrations.AddField(model_name='destination',name='facilities',field=models.TextField(blank=True)),
        migrations.AddField(model_name='destination',name='entry_fee_notes',field=models.TextField(blank=True)),
        migrations.AddField(model_name='destination',name='accessibility_notes',field=models.TextField(blank=True)),
    ]
