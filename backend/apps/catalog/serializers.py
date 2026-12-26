from rest_framework import serializers
from .models import Destination, Region, District, Branch, Business, Accommodation, Experience, Enquiry, Guide
class RegionSerializer(serializers.ModelSerializer):
    class Meta: model=Region; fields=['name','slug']
class DistrictSerializer(serializers.ModelSerializer):
    region=RegionSerializer(read_only=True)
    class Meta: model=District; fields=['name','slug','region']
class DestinationSerializer(serializers.ModelSerializer):
    region=RegionSerializer(read_only=True); district=DistrictSerializer(read_only=True); latitude=serializers.SerializerMethodField(); longitude=serializers.SerializerMethodField()
    class Meta: model=Destination; fields=['id','name','slug','summary','description','kind','region','district','locality','latitude','longitude','image_url','gallery_images','best_time_to_visit','getting_there','facilities','entry_fee_notes','accessibility_notes','updated_at']
    def get_latitude(self,obj): return obj.latitude if obj.coordinates_verified else None
    def get_longitude(self,obj): return obj.longitude if obj.coordinates_verified else None
class BranchSerializer(serializers.ModelSerializer):
    business_name=serializers.CharField(source='business.name',read_only=True); business_slug=serializers.CharField(source='business.slug',read_only=True); latitude=serializers.SerializerMethodField(); longitude=serializers.SerializerMethodField()
    class Meta: model=Branch; fields=['id','business_name','business_slug','name','address','locality','district','latitude','longitude','phone','email','booking_url']
    def get_latitude(self,obj): return obj.latitude if obj.coordinates_verified else None
    def get_longitude(self,obj): return obj.longitude if obj.coordinates_verified else None
class BusinessPublicSerializer(serializers.ModelSerializer):
    branches=BranchSerializer(many=True,read_only=True)
    class Meta: model=Business; fields=['id','name','slug','category','description','is_verified','is_premium','branches']
class AccommodationSerializer(serializers.ModelSerializer):
    branch=BranchSerializer(read_only=True); kind_label=serializers.CharField(source='get_kind_display',read_only=True); price_amount=serializers.SerializerMethodField(); price_currency=serializers.SerializerMethodField(); price_checked_at=serializers.SerializerMethodField()
    class Meta: model=Accommodation; fields=['id','branch','kind','kind_label','amenities','price_amount','price_currency','price_checked_at']
    def get_price_amount(self,obj): return obj.price_amount if obj.price_amount is not None and obj.price_currency and obj.price_checked_at else None
    def get_price_currency(self,obj): return obj.price_currency if obj.price_amount is not None and obj.price_currency and obj.price_checked_at else None
    def get_price_checked_at(self,obj): return obj.price_checked_at if obj.price_amount is not None and obj.price_currency and obj.price_checked_at else None
class ExperienceSerializer(serializers.ModelSerializer):
    branch=BranchSerializer(read_only=True)
    class Meta: model=Experience; fields=['id','title','slug','kind','description','duration_minutes','branch']
class EnquirySerializer(serializers.ModelSerializer):
    branch=serializers.PrimaryKeyRelatedField(queryset=Branch.objects.filter(is_public=True,business__status='approved'))
    class Meta: model=Enquiry; fields=['id','branch','name','email','phone','message','created_at']; read_only_fields=['id','created_at']
class GuideSerializer(serializers.ModelSerializer):
    class Meta: model=Guide; fields=['title','slug','summary','body','category','source_references','published_at','updated_at']
