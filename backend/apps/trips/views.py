import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.hashers import check_password, make_password
from django.db import transaction
from django.utils import timezone
from django.utils.dateparse import parse_date
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .models import Trip, TripDay, TripItem
from .serializers import TripDaySerializer, TripItemSerializer, TripSerializer


@method_decorator(csrf_protect, name="dispatch")
class TripCollectionView(APIView):
    permission_classes = (AllowAny,)
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = "trip-create"

    def get(self, request):
        if not request.user.is_authenticated:
            return Response([])
        trips = Trip.objects.filter(owner=request.user).prefetch_related("days__items")
        return Response(TripSerializer(trips, many=True).data)

    def post(self, request):
        title = request.data.get("title", "My Malawi trip")
        if not isinstance(title, str) or not title.strip() or len(title.strip()) > 140:
            return Response(
                {"title": "Enter a trip title of up to 140 characters."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        token = None
        owner = request.user if request.user.is_authenticated else None
        guest_hash = ""
        guest_expiry = None
        if owner is None:
            token = secrets.token_urlsafe(32)
            guest_hash = make_password(token)
            guest_expiry = timezone.now() + timedelta(days=30)

        trip = Trip.objects.create(
            owner=owner,
            title=title.strip(),
            guest_token_hash=guest_hash,
            guest_expires_at=guest_expiry,
        )
        TripDay.objects.create(trip=trip, day_number=1)
        payload = TripSerializer(trip).data
        response = Response(payload, status=status.HTTP_201_CREATED)
        if token:
            response.set_cookie(
                key=f"exploremw_trip_{trip.pk}",
                value=token,
                max_age=30 * 24 * 60 * 60,
                httponly=True,
                secure=settings.SESSION_COOKIE_SECURE,
                samesite="Lax",
                path=f"/api/v1/trips/{trip.pk}/",
            )
        return response


class TripAccessMixin:
    def get_trip(self, request, trip_id, *, lock=False):
        queryset = Trip.objects.prefetch_related("days__items")
        if lock:
            queryset = queryset.select_for_update()
        try:
            trip = queryset.get(pk=trip_id)
        except Trip.DoesNotExist as exc:
            from rest_framework.exceptions import NotFound
            raise NotFound("Trip not found.") from exc

        if trip.owner_id:
            if not request.user.is_authenticated or request.user.pk != trip.owner_id:
                raise PermissionDenied("You cannot access this trip.")
            return trip

        if not trip.guest_expires_at or trip.guest_expires_at <= timezone.now():
            raise PermissionDenied("This guest trip has expired.")
        token = request.COOKIES.get(f"exploremw_trip_{trip.pk}", "") or request.headers.get("X-Trip-Access-Token", "")
        if not token or not check_password(token, trip.guest_token_hash):
            raise PermissionDenied("A valid trip access token is required.")
        return trip


@method_decorator(csrf_protect, name="dispatch")
class TripDetailView(TripAccessMixin, APIView):
    permission_classes = (AllowAny,)

    def get(self, request, trip_id):
        return Response(TripSerializer(self.get_trip(request, trip_id)).data)

    def patch(self, request, trip_id):
        trip = self.get_trip(request, trip_id)
        serializer = TripSerializer(trip, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, trip_id):
        self.get_trip(request, trip_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@method_decorator(csrf_protect, name="dispatch")
class TripDayCollectionView(TripAccessMixin, APIView):
    permission_classes = (AllowAny,)

    def post(self, request, trip_id):
        trip = self.get_trip(request, trip_id)
        day_number = trip.days.count() + 1
        if day_number > 31:
            return Response(
                {"detail": "A trip can contain no more than 31 days."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        notes = request.data.get("notes", "")
        if not isinstance(notes, str) or len(notes) > 500:
            return Response(
                {"notes": "Notes must be 500 characters or fewer."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        date_value = request.data.get("date") or None
        if date_value is not None and (
            not isinstance(date_value, str) or parse_date(date_value) is None
        ):
            return Response(
                {"date": "Enter a valid date in YYYY-MM-DD format."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        day = TripDay.objects.create(
            trip=trip,
            day_number=day_number,
            date=date_value,
            notes=notes,
        )
        return Response(TripDaySerializer(day).data, status=status.HTTP_201_CREATED)


@method_decorator(csrf_protect, name="dispatch")
class TripItemCollectionView(TripAccessMixin, APIView):
    permission_classes = (AllowAny,)

    def post(self, request, trip_id):
        trip = self.get_trip(request, trip_id)
        try:
            day_number = int(request.data.get("day_number", 1))
            day = trip.days.get(day_number=day_number)
        except (TripDay.DoesNotExist, TypeError, ValueError):
            return Response(
                {"day_number": "Choose a valid day in this trip."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = TripItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        item = serializer.save(day=day)
        return Response(TripItemSerializer(item).data, status=status.HTTP_201_CREATED)


@method_decorator(csrf_protect, name="dispatch")
class TripItemDetailView(TripAccessMixin, APIView):
    permission_classes = (AllowAny,)

    def delete(self, request, trip_id, item_id):
        trip = self.get_trip(request, trip_id)
        try:
            item = TripItem.objects.get(pk=item_id, day__trip=trip)
        except TripItem.DoesNotExist as exc:
            from rest_framework.exceptions import NotFound
            raise NotFound("Trip item not found.") from exc
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@method_decorator(csrf_protect, name="dispatch")
class ClaimGuestTripView(TripAccessMixin, APIView):
    permission_classes = (IsAuthenticated,)

    @transaction.atomic
    def post(self, request, trip_id):
        trip = self.get_trip(request, trip_id, lock=True)
        if trip.owner_id:
            return Response(
                {"detail": "This trip is already linked to an account."},
                status=status.HTTP_409_CONFLICT,
            )
        trip.owner = request.user
        trip.guest_token_hash = ""
        trip.guest_expires_at = None
        trip.claimed_at = timezone.now()
        trip.save(
            update_fields=[
                "owner", "guest_token_hash", "guest_expires_at",
                "claimed_at", "updated_at",
            ]
        )
        response = Response(TripSerializer(trip).data)
        response.delete_cookie(
            f"exploremw_trip_{trip.pk}",
            path=f"/api/v1/trips/{trip.pk}/",
            samesite="Lax",
        )
        return response
