import uuid
from django.conf import settings
from django.db import models

class Timestamped(models.Model):
    created_at=models.DateTimeField(auto_now_add=True)
    updated_at=models.DateTimeField(auto_now=True)
    class Meta: abstract=True

class Region(Timestamped):
    name=models.CharField(max_length=80,unique=True); slug=models.SlugField(unique=True)
    class Meta: ordering=['name']
    def __str__(self): return self.name
class District(Timestamped):
    name=models.CharField(max_length=100); slug=models.SlugField(); region=models.ForeignKey(Region,on_delete=models.PROTECT,related_name='districts')
    class Meta: ordering=['name']; constraints=[models.UniqueConstraint(fields=['region','slug'],name='unique_district_slug_per_region')]
    def __str__(self): return self.name
class Destination(Timestamped):
    class Kind(models.TextChoices): NATURE='nature','Nature'; CULTURE='culture','Culture'; LAKE='lake','Lake & beaches'; WILDLIFE='wildlife','Wildlife'; ADVENTURE='adventure','Adventure'; OTHER='other','Other'
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False); name=models.CharField(max_length=160); slug=models.SlugField(unique=True); summary=models.CharField(max_length=280,blank=True); description=models.TextField(blank=True); kind=models.CharField(max_length=20,choices=Kind.choices,default=Kind.OTHER)
    region=models.ForeignKey(Region,on_delete=models.PROTECT,related_name='destinations',null=True,blank=True); district=models.ForeignKey(District,on_delete=models.PROTECT,related_name='destinations',null=True,blank=True); locality=models.CharField(max_length=160,blank=True)
    latitude=models.DecimalField(max_digits=9,decimal_places=6,null=True,blank=True); longitude=models.DecimalField(max_digits=9,decimal_places=6,null=True,blank=True); coordinates_verified=models.BooleanField(default=False); image_url=models.URLField(blank=True); gallery_images=models.JSONField(default=list,blank=True); best_time_to_visit=models.CharField(max_length=240,blank=True); getting_there=models.TextField(blank=True); facilities=models.TextField(blank=True); entry_fee_notes=models.TextField(blank=True); accessibility_notes=models.TextField(blank=True); is_published=models.BooleanField(default=False)
    class Meta: ordering=['name']
    def __str__(self): return self.name
class Business(Timestamped):
    class Status(models.TextChoices): DRAFT='draft','Draft'; SUBMITTED='submitted','Submitted'; REVIEW='in_review','In review'; APPROVED='approved','Approved'; CHANGES='changes_requested','Changes requested'; REJECTED='rejected','Rejected'; SUSPENDED='suspended','Suspended'
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False); name=models.CharField(max_length=180); slug=models.SlugField(unique=True); category=models.CharField(max_length=40); description=models.TextField(blank=True); status=models.CharField(max_length=24,choices=Status.choices,default=Status.DRAFT); is_verified=models.BooleanField(default=False); is_premium=models.BooleanField(default=False); website_url=models.URLField(blank=True)
    class Meta: ordering=['name']
    def __str__(self): return self.name
class BusinessMember(Timestamped):
    class Role(models.TextChoices): OWNER='owner','Owner'; MANAGER='manager','Manager'
    business=models.ForeignKey(Business,on_delete=models.CASCADE,related_name='members'); user=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name='business_memberships'); role=models.CharField(max_length=12,choices=Role.choices,default=Role.MANAGER)
    class Meta: constraints=[models.UniqueConstraint(fields=['business','user'],name='unique_business_member')]
class Branch(Timestamped):
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False); business=models.ForeignKey(Business,on_delete=models.CASCADE,related_name='branches'); name=models.CharField(max_length=160,blank=True); address=models.CharField(max_length=240,blank=True); locality=models.CharField(max_length=160,blank=True); district=models.ForeignKey(District,on_delete=models.PROTECT,null=True,blank=True,related_name='branches')
    latitude=models.DecimalField(max_digits=9,decimal_places=6,null=True,blank=True); longitude=models.DecimalField(max_digits=9,decimal_places=6,null=True,blank=True); coordinates_verified=models.BooleanField(default=False); phone=models.CharField(max_length=40,blank=True); email=models.EmailField(blank=True); booking_url=models.URLField(blank=True); is_public=models.BooleanField(default=True)
    class Meta: ordering=['business__name','name']
class Accommodation(Timestamped):
    class Kind(models.TextChoices): HOTEL='hotel','Hotel'; LODGE='lodge','Lodge'; RESORT='resort','Resort'; GUESTHOUSE='guesthouse','Guest house'; CAMPSITE='campsite','Campsite'; HOLIDAY_HOME='holiday_home','Holiday home'
    branch=models.OneToOneField(Branch,on_delete=models.CASCADE,related_name='accommodation'); kind=models.CharField(max_length=24,choices=Kind.choices); amenities=models.JSONField(default=list,blank=True); price_amount=models.DecimalField(max_digits=12,decimal_places=2,null=True,blank=True); price_currency=models.CharField(max_length=3,blank=True); price_checked_at=models.DateField(null=True,blank=True)
class Experience(Timestamped):
    branch=models.ForeignKey(Branch,on_delete=models.CASCADE,related_name='experiences'); title=models.CharField(max_length=160); slug=models.SlugField(unique=True); kind=models.CharField(max_length=40); description=models.TextField(blank=True); duration_minutes=models.PositiveIntegerField(null=True,blank=True); is_published=models.BooleanField(default=False)
    class Meta: ordering=['title']
class Enquiry(Timestamped):
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False); branch=models.ForeignKey(Branch,on_delete=models.CASCADE,related_name='enquiries'); name=models.CharField(max_length=120); email=models.EmailField(); phone=models.CharField(max_length=40,blank=True); message=models.TextField(max_length=3000); status=models.CharField(max_length=20,default='received')
class Guide(Timestamped):
    title=models.CharField(max_length=180); slug=models.SlugField(unique=True); summary=models.CharField(max_length=300,blank=True); body=models.TextField(); category=models.CharField(max_length=60,blank=True); source_references=models.JSONField(default=list,blank=True); is_published=models.BooleanField(default=False); published_at=models.DateTimeField(null=True,blank=True)
    class Meta: ordering=['-published_at','title']
    def __str__(self): return self.title
