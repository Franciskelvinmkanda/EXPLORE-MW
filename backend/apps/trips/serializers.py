from rest_framework import serializers
from apps.catalog.models import Destination, Experience, Accommodation
from .models import Trip, TripDay, TripItem
class TripItemSerializer(serializers.ModelSerializer):
    destination=serializers.PrimaryKeyRelatedField(queryset=Destination.objects.filter(is_published=True),required=False,allow_null=True)
    experience=serializers.PrimaryKeyRelatedField(queryset=Experience.objects.filter(is_published=True,branch__is_public=True,branch__business__status='approved'),required=False,allow_null=True)
    accommodation=serializers.PrimaryKeyRelatedField(queryset=Accommodation.objects.filter(branch__is_public=True,branch__business__status='approved'),required=False,allow_null=True)
    destination_name=serializers.CharField(source='destination.name',read_only=True,allow_null=True)
    experience_title=serializers.CharField(source='experience.title',read_only=True,allow_null=True)
    accommodation_name=serializers.CharField(source='accommodation.branch.business.name',read_only=True,allow_null=True)
    class Meta: model=TripItem; fields=['id','destination','destination_name','experience','experience_title','accommodation','accommodation_name','note','position']
    def validate(self,attrs):
        selected=sum(bool(attrs.get(key)) for key in ('destination','experience','accommodation'))
        if selected!=1: raise serializers.ValidationError('Select exactly one published destination, experience or accommodation.')
        return attrs
class TripDaySerializer(serializers.ModelSerializer):
    items=TripItemSerializer(many=True,read_only=True)
    class Meta: model=TripDay; fields=['id','day_number','date','notes','items']
class TripSerializer(serializers.ModelSerializer):
    days=TripDaySerializer(many=True,read_only=True)
    class Meta: model=Trip; fields=['id','title','start_date','end_date','days','created_at','updated_at']; read_only_fields=['id','days','created_at','updated_at']
