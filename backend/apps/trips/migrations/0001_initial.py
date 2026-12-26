import uuid
from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion

class Migration(migrations.Migration):
    initial = True
    dependencies = [('catalog','0001_initial'),migrations.swappable_dependency(settings.AUTH_USER_MODEL)]
    operations = [
        migrations.CreateModel(name='Trip',fields=[('id',models.UUIDField(default=uuid.uuid4,editable=False,primary_key=True,serialize=False)),('title',models.CharField(default='My Malawi trip',max_length=140)),('start_date',models.DateField(blank=True,null=True)),('end_date',models.DateField(blank=True,null=True)),('guest_token_hash',models.CharField(blank=True,max_length=160)),('created_at',models.DateTimeField(auto_now_add=True)),('updated_at',models.DateTimeField(auto_now=True)),('owner',models.ForeignKey(blank=True,null=True,on_delete=django.db.models.deletion.CASCADE,related_name='trips',to=settings.AUTH_USER_MODEL))],options={'ordering':['-updated_at']}),
        migrations.CreateModel(name='TripDay',fields=[('id',models.BigAutoField(auto_created=True,primary_key=True,serialize=False,verbose_name='ID')),('day_number',models.PositiveSmallIntegerField()),('date',models.DateField(blank=True,null=True)),('notes',models.CharField(blank=True,max_length=500)),('trip',models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,related_name='days',to='trips.trip'))],options={'ordering':['day_number']}),
        migrations.CreateModel(name='TripItem',fields=[('id',models.BigAutoField(auto_created=True,primary_key=True,serialize=False,verbose_name='ID')),('note',models.CharField(blank=True,max_length=500)),('position',models.PositiveSmallIntegerField(default=0)),('created_at',models.DateTimeField(auto_now_add=True)),('accommodation',models.ForeignKey(blank=True,null=True,on_delete=django.db.models.deletion.SET_NULL,to='catalog.accommodation')),('destination',models.ForeignKey(blank=True,null=True,on_delete=django.db.models.deletion.SET_NULL,to='catalog.destination')),('day',models.ForeignKey(on_delete=django.db.models.deletion.CASCADE,related_name='items',to='trips.tripday')),('experience',models.ForeignKey(blank=True,null=True,on_delete=django.db.models.deletion.SET_NULL,to='catalog.experience'))],options={'ordering':['position','id']}),
        migrations.AddConstraint(model_name='tripday',constraint=models.UniqueConstraint(fields=('trip','day_number'),name='unique_trip_day_number')),
    ]
