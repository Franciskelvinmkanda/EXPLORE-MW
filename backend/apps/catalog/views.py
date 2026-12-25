from rest_framework import filters, generics
from rest_framework.permissions import AllowAny
from .models import Destination, Region, District, Accommodation, Experience, Branch
from .serializers import DestinationSerializer, RegionSerializer, DistrictSerializer, AccommodationSerializer, ExperienceSerializer, EnquirySerializer

class PublicList(generics.ListAPIView):
    permission_classes=[AllowAny]
    filter_backends=[filters.SearchFilter]
    pagination_class=None
class RegionList(PublicList):
    queryset=Region.objects.all(); serializer_class=RegionSerializer
class DistrictList(PublicList):
    queryset=District.objects.select_related('region').all(); serializer_class=DistrictSerializer
class DestinationList(PublicList):
    serializer_class=DestinationSerializer; search_fields=['name','summary','description','locality']
    def get_queryset(self):
        qs=Destination.objects.filter(is_published=True).select_related('region','district')
        if self.request.query_params.get('region'): qs=qs.filter(region__slug=self.request.query_params['region'])
        if self.request.query_params.get('district'): qs=qs.filter(district__slug=self.request.query_params['district'])
        if self.request.query_params.get('type'): qs=qs.filter(kind=self.request.query_params['type'])
        return qs
class DestinationDetail(generics.RetrieveAPIView):
    queryset=Destination.objects.filter(is_published=True).select_related('region','district'); serializer_class=DestinationSerializer; permission_classes=[AllowAny]; lookup_field='slug'
class AccommodationList(PublicList):
    queryset=Accommodation.objects.filter(branch__is_public=True,branch__business__status='approved').select_related('branch','branch__business'); serializer_class=AccommodationSerializer; search_fields=['branch__business__name','branch__locality','branch__business__description']
class ExperienceList(PublicList):
    queryset=Experience.objects.filter(is_published=True,branch__is_public=True,branch__business__status='approved').select_related('branch','branch__business'); serializer_class=ExperienceSerializer; search_fields=['title','description','branch__locality']
class EnquiryCreate(generics.CreateAPIView):
    serializer_class=EnquirySerializer; permission_classes=[AllowAny]
    def perform_create(self,serializer):
        try: branch=Branch.objects.get(pk=self.request.data.get('branch'),is_public=True,business__status='approved')
        except Branch.DoesNotExist: from rest_framework.exceptions import ValidationError; raise ValidationError({'branch':'Choose an available business branch.'})
        serializer.save(branch=branch)
