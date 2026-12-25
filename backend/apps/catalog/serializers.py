from rest_framework import serializers
from .models import Destination, Region, District, Branch, Accommodation, Experience, Enquiry

class RegionSerializer(serializers.ModelSerializer):
    class Meta: model=Region; fields=['name','slug']
class DistrictSerializer(serializers.ModelSerializer):
    region=RegionSerializer(read_only=True)
    class Meta: model=District; fields=['name','slug','region']
class DestinationSerializer(serializers.ModelSerializer):
    region=RegionSerializer(read_only=True); district=DistrictSerializer(read_only=True)
    class Meta: model=Destination; fields=['id','name','slug','summary','description','kind','region','district','locality','latitude','longitude','image_url','updated_at']
class BranchSerializer(serializers.ModelSerializer):
    business_name=serializers.CharField(source='business.name',read_only=True)
    class Meta: model=Branch; fields=['id','business_name','name','address','locality','district','latitude','longitude','phone','email','booking_url']
class AccommodationSerializer(serializers.ModelSerializer):
    branch=BranchSerializer(read_only=True); kind_label=serializers.CharField(source='get_kind_display',read_only=True)
    class Meta: model=Accommodation; fields=['id','branch','kind','kind_label','amenities','price_amount','price_currency','price_checked_at']
class ExperienceSerializer(serializers.ModelSerializer):
    branch=BranchSerializer(read_only=True)
    class Meta: model=Experience; fields=['id','title','slug','kind','description','duration_minutes','branch']
class EnquirySerializer(serializers.ModelSerializer):
    branch=serializers.PrimaryKeyRelatedField(queryset=Branch.objects.filter(is_public=True,business__status='approved'))
    class Meta: model=Enquiry; fields=['id','branch','name','email','phone','message','created_at']; read_only_fields=['id','created_at']
