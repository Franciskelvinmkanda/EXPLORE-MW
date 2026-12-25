import secrets
from django.contrib.auth.hashers import check_password, make_password
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied
from rest_framework.throttling import ScopedRateThrottle
from .models import Trip, TripDay, TripItem
from .serializers import TripSerializer, TripItemSerializer

class TripCollection(APIView):
    permission_classes=[AllowAny]; throttle_classes=[ScopedRateThrottle]; throttle_scope='trip-create'
    def post(self,request):
        title=request.data.get('title') or 'My Malawi trip'
        if not isinstance(title,str) or not title.strip() or len(title)>140: return Response({'title':'Enter a trip title of up to 140 characters.'},status=400)
        trip=Trip.objects.create(owner=request.user if request.user.is_authenticated else None,title=title.strip())
        TripDay.objects.create(trip=trip,day_number=1)
        payload=TripSerializer(trip).data
        if trip.owner_id is None:
            token=secrets.token_urlsafe(32); trip.guest_token_hash=make_password(token); trip.save(update_fields=['guest_token_hash'])
            payload={**payload,'guest_access_token':token}
        return Response(payload,status=status.HTTP_201_CREATED)

class TripDetail(APIView):
    permission_classes=[AllowAny]
    def get_trip(self,request,trip_id):
        trip=get_object_or_404(Trip.objects.prefetch_related('days__items'),pk=trip_id)
        if trip.owner_id:
            if not request.user.is_authenticated or request.user.pk!=trip.owner_id: raise PermissionDenied('You cannot access this trip.')
        elif not check_password(request.headers.get('X-Trip-Access-Token',''),trip.guest_token_hash): raise PermissionDenied('A valid trip access token is required.')
        return trip
    def get(self,request,trip_id): return Response(TripSerializer(self.get_trip(request,trip_id)).data)
    def patch(self,request,trip_id):
        trip=self.get_trip(request,trip_id); serializer=TripSerializer(trip,data=request.data,partial=True); serializer.is_valid(raise_exception=True); serializer.save(); return Response(serializer.data)
    def delete(self,request,trip_id):
        trip=self.get_trip(request,trip_id); trip.delete(); return Response(status=status.HTTP_204_NO_CONTENT)

class TripDayCollection(APIView):
    permission_classes=[AllowAny]
    def post(self,request,trip_id):
        trip=TripDetail().get_trip(request,trip_id)
        day_number=trip.days.count()+1
        if day_number>31: return Response({'detail':'Trips can contain up to 31 days.'},status=400)
        day=TripDay.objects.create(trip=trip,day_number=day_number,date=request.data.get('date') or None,notes=str(request.data.get('notes',''))[:500])
        return Response({'id':day.id,'day_number':day.day_number,'date':day.date,'notes':day.notes,'items':[]},status=201)

class TripItemCollection(APIView):
    permission_classes=[AllowAny]
    def post(self,request,trip_id):
        trip=TripDetail().get_trip(request,trip_id)
        try: day=trip.days.get(day_number=int(request.data.get('day_number',1)))
        except (TripDay.DoesNotExist,ValueError,TypeError): return Response({'day_number':'Choose a valid day in this trip.'},status=400)
        serializer=TripItemSerializer(data=request.data); serializer.is_valid(raise_exception=True); item=serializer.save(day=day)
        return Response(TripItemSerializer(item).data,status=201)
    def delete(self,request,trip_id,item_id):
        trip=TripDetail().get_trip(request,trip_id); item=get_object_or_404(TripItem,pk=item_id,day__trip=trip); item.delete(); return Response(status=204)
