from django.db.models import Prefetch, Q
from rest_framework import mixins, viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated

from .models import (
    AccommodationProfile,
    Business,
    BusinessImage,
    BusinessLocation,
    Destination,
    DestinationImage,
    District,
    ExperienceProfile,
    Region,
    TravelGuide,
)
from .serializers import (
    AccommodationProfileSerializer,
    BusinessSerializer,
    DestinationSerializer,
    DistrictSerializer,
    ExperienceProfileSerializer,
    OwnerBusinessLocationSerializer,
    OwnerBusinessSerializer,
    RegionSerializer,
    TravelGuideSerializer,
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
    ).select_related("district", "district__region").prefetch_related(
        "sources",
        Prefetch(
            "images",
            queryset=DestinationImage.objects.filter(is_approved=True).order_by(
                "sort_order", "created_at"
            ),
        ),
    )

    def get_queryset(self):
        queryset = super().get_queryset()
        district_slug = self.request.query_params.get("district")
        region_slug = self.request.query_params.get("region")
        featured = self.request.query_params.get("featured")
        destination_type = self.request.query_params.get("type")
        search_term = self.request.query_params.get("search", "").strip()
        if district_slug:
            queryset = queryset.filter(district__slug=district_slug)
        if region_slug:
            queryset = queryset.filter(district__region__slug=region_slug)
        if featured in {"true", "false"}:
            queryset = queryset.filter(is_featured=(featured == "true"))
        if destination_type:
            queryset = queryset.filter(destination_type=destination_type)
        if search_term:
            queryset = queryset.filter(
                Q(name__icontains=search_term)
                | Q(summary__icontains=search_term)
                | Q(description__icontains=search_term)
            )
        return queryset


class BusinessViewSet(PublicReadOnlyViewSet):
    serializer_class = BusinessSerializer
    lookup_field = "slug"
    queryset = Business.objects.filter(
        status=Business.ReviewStatus.APPROVED,
    ).prefetch_related(
        Prefetch(
            "images",
            queryset=BusinessImage.objects.filter(is_approved=True).order_by(
                "sort_order", "created_at"
            ),
        ),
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


class AccommodationProfileViewSet(PublicReadOnlyViewSet):
    serializer_class = AccommodationProfileSerializer
    queryset = AccommodationProfile.objects.filter(
        location__is_published=True,
        location__business__status=Business.ReviewStatus.APPROVED,
        location__business__category=Business.Category.ACCOMMODATION,
        location__district__is_published=True,
        location__district__region__is_published=True,
    ).select_related(
        "location",
        "location__business",
        "location__district",
        "location__district__region",
    ).prefetch_related(
        Prefetch(
            "location__business__images",
            queryset=BusinessImage.objects.filter(is_approved=True).order_by(
                "sort_order", "created_at"
            ),
        ),
    )

    def get_queryset(self):
        queryset = super().get_queryset()
        district_slug = self.request.query_params.get("district")
        region_slug = self.request.query_params.get("region")
        accommodation_type = self.request.query_params.get("type")
        if district_slug:
            queryset = queryset.filter(location__district__slug=district_slug)
        if region_slug:
            queryset = queryset.filter(
                location__district__region__slug=region_slug
            )
        if accommodation_type:
            queryset = queryset.filter(accommodation_type=accommodation_type)
        return queryset


class ExperienceProfileViewSet(PublicReadOnlyViewSet):
    serializer_class = ExperienceProfileSerializer
    queryset = ExperienceProfile.objects.filter(
        location__is_published=True,
        location__business__status=Business.ReviewStatus.APPROVED,
        location__business__category=Business.Category.EXPERIENCE,
        location__district__is_published=True,
        location__district__region__is_published=True,
    ).select_related(
        "location",
        "location__business",
        "location__district",
        "location__district__region",
    ).prefetch_related(
        Prefetch(
            "location__business__images",
            queryset=BusinessImage.objects.filter(is_approved=True).order_by(
                "sort_order", "created_at"
            ),
        ),
    )

    def get_queryset(self):
        queryset = super().get_queryset()
        district_slug = self.request.query_params.get("district")
        region_slug = self.request.query_params.get("region")
        experience_type = self.request.query_params.get("type")
        if district_slug:
            queryset = queryset.filter(location__district__slug=district_slug)
        if region_slug:
            queryset = queryset.filter(
                location__district__region__slug=region_slug
            )
        if experience_type:
            queryset = queryset.filter(experience_type=experience_type)
        return queryset


class OwnerBusinessViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    """Authenticated owners can manage only their own business listings."""

    serializer_class = OwnerBusinessSerializer
    permission_classes = (IsAuthenticated,)
    queryset = Business.objects.all()

    def get_queryset(self):
        return Business.objects.filter(owner=self.request.user).order_by("name")

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class OwnerBusinessLocationViewSet(
    mixins.ListModelMixin,
    mixins.CreateModelMixin,
    mixins.RetrieveModelMixin,
    mixins.DestroyModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    """Manage branches belonging to businesses owned by the current user."""

    serializer_class = OwnerBusinessLocationSerializer
    permission_classes = (IsAuthenticated,)
    queryset = BusinessLocation.objects.all()

    def get_queryset(self):
        queryset = BusinessLocation.objects.filter(
            business__owner=self.request.user,
        ).select_related("business", "district")
        business_id = self.request.query_params.get("business")
        if business_id:
            queryset = queryset.filter(business_id=business_id)
        return queryset


class TravelGuideViewSet(PublicReadOnlyViewSet):
    serializer_class = TravelGuideSerializer
    lookup_field = "slug"
    queryset = TravelGuide.objects.filter(
        status=TravelGuide.PublicationStatus.PUBLISHED
    ).order_by("-published_at", "title")

    def get_queryset(self):
        queryset = super().get_queryset()
        category = self.request.query_params.get("category")
        search_term = self.request.query_params.get("search", "").strip()
        if category:
            queryset = queryset.filter(category=category)
        if search_term:
            queryset = queryset.filter(
                Q(title__icontains=search_term)
                | Q(summary__icontains=search_term)
                | Q(body__icontains=search_term)
            )
        return queryset
