from rest_framework import filters, generics
from rest_framework.permissions import AllowAny
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Q
from .models import Destination, Region, District, Accommodation, Experience, Guide
from .serializers import DestinationSerializer, RegionSerializer, DistrictSerializer, AccommodationSerializer, ExperienceSerializer, EnquirySerializer, GuideSerializer
class PublicList(generics.ListAPIView):
    permission_classes=[AllowAny]; filter_backends=[filters.SearchFilter]; pagination_class=None
class RegionList(PublicList): queryset=Region.objects.all(); serializer_class=RegionSerializer
class DistrictList(PublicList): queryset=District.objects.select_related('region').all(); serializer_class=DistrictSerializer
class DestinationList(PublicList):
    serializer_class=DestinationSerializer; search_fields=['name','summary','description','locality']
    def get_queryset(self):
        qs=Destination.objects.filter(is_published=True).select_related('region','district')
        if self.request.query_params.get('region'): qs=qs.filter(region__slug=self.request.query_params['region'])
        if self.request.query_params.get('district'): qs=qs.filter(district__slug=self.request.query_params['district'])
        if self.request.query_params.get('type'): qs=qs.filter(kind=self.request.query_params['type'])
        return qs
class DestinationDetail(generics.RetrieveAPIView): queryset=Destination.objects.filter(is_published=True).select_related('region','district'); serializer_class=DestinationSerializer; permission_classes=[AllowAny]; lookup_field='slug'
class AccommodationList(PublicList): queryset=Accommodation.objects.filter(branch__is_public=True,branch__business__status='approved').select_related('branch','branch__business'); serializer_class=AccommodationSerializer; search_fields=['branch__business__name','branch__locality','branch__business__description']
class ExperienceList(PublicList): queryset=Experience.objects.filter(is_published=True,branch__is_public=True,branch__business__status='approved').select_related('branch','branch__business'); serializer_class=ExperienceSerializer; search_fields=['title','description','branch__locality']
class GuideList(PublicList): queryset=Guide.objects.filter(is_published=True); serializer_class=GuideSerializer; search_fields=['title','summary','body','category']
class GuideDetail(generics.RetrieveAPIView): queryset=Guide.objects.filter(is_published=True); serializer_class=GuideSerializer; permission_classes=[AllowAny]; lookup_field='slug'
class EnquiryCreate(generics.CreateAPIView): serializer_class=EnquirySerializer; permission_classes=[AllowAny]; throttle_classes=[ScopedRateThrottle]; throttle_scope='enquiry'
class UnifiedSearch(APIView):
    permission_classes=[AllowAny]
    def get(self,request):
        query=request.query_params.get('q','').strip()
        if len(query)<2: return Response({'query':query,'results':[],'count':0})
        results=[]
        for item in Destination.objects.filter(is_published=True).filter(Q(name__icontains=query)|Q(summary__icontains=query)|Q(description__icontains=query))[:10]: results.append({'type':'destination','title':item.name,'slug':item.slug,'summary':item.summary,'url':f'/destinations/{item.slug}/'})
        for item in Accommodation.objects.filter(branch__is_public=True,branch__business__status='approved').filter(Q(branch__business__name__icontains=query)|Q(branch__locality__icontains=query))[:10]: results.append({'type':'accommodation','title':item.branch.business.name,'slug':str(item.pk),'summary':item.branch.locality,'url':f'/accommodation/{item.pk}/'})
        for item in Experience.objects.filter(is_published=True,branch__is_public=True,branch__business__status='approved').filter(Q(title__icontains=query)|Q(description__icontains=query))[:10]: results.append({'type':'experience','title':item.title,'slug':item.slug,'summary':item.description[:180],'url':f'/experiences/{item.slug}/'})
        for item in Guide.objects.filter(is_published=True).filter(Q(title__icontains=query)|Q(summary__icontains=query))[:10]: results.append({'type':'guide','title':item.title,'slug':item.slug,'summary':item.summary,'url':f'/guides/{item.slug}/'})
        return Response({'query':query,'results':results[:30],'count':min(len(results),30)})
