from django.db.models import Prefetch
from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from .models import Business, BusinessLocation, Destination, District, Region
from .serializers import (
    BusinessSerializer,
    DestinationSerializer,
    DistrictSerializer,
    RegionSerializer,
)


class PublicReadOnlyViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = (AllowAny,)


class RegionViewSet(PublicReadOnlyViewSet):
    serializer_class = RegionSerializer
    queryset = Region.objects.filter(is_published=True)


class DistrictViewSet(PublicReadOnlyViewSet):
    serializer_class = DistrictSerializer
    queryset = District.objects.filter(
        is_published=True,
        region__is_published=True,
    ).select_related("region")

    def get_queryset(self):
        queryset = super().get_queryset()
        region_slug = self.request.query_params.get("region")
        if region_slug:
            queryset = queryset.filter(region__slug=region_slug)
        return queryset


class DestinationViewSet(PublicReadOnlyViewSet):
    serializer_class = DestinationSerializer
    queryset = Destination.objects.filter(
        status=Destination.PublicationStatus.PUBLISHED,
        district__is_published=True,
        district__region__is_published=True,
    ).select_related("district", "district__region")

    def get_queryset(self):
        queryset = super().get_queryset()
        district_slug = self.request.query_params.get("district")
        region_slug = self.request.query_params.get("region")
        featured = self.request.query_params.get("featured")
        if district_slug:
            queryset = queryset.filter(district__slug=district_slug)
        if region_slug:
            queryset = queryset.filter(district__region__slug=region_slug)
        if featured in {"true", "false"}:
            queryset = queryset.filter(is_featured=(featured == "true"))
        return queryset


class BusinessViewSet(PublicReadOnlyViewSet):
    serializer_class = BusinessSerializer
    queryset = Business.objects.filter(
        status=Business.ReviewStatus.APPROVED,
    ).prefetch_related(
        Prefetch(
            "locations",
            queryset=BusinessLocation.objects.filter(is_published=True)
            .select_related("district", "district__region"),
        )
    )

    def get_queryset(self):
        queryset = super().get_queryset()
        category = self.request.query_params.get("category")
        district_slug = self.request.query_params.get("district")
        region_slug = self.request.query_params.get("region")
        if category:
            queryset = queryset.filter(category=category)
        if district_slug:
            queryset = queryset.filter(locations__district__slug=district_slug)
        if region_slug:
            queryset = queryset.filter(
                locations__district__region__slug=region_slug
            )
        return queryset.distinct()
