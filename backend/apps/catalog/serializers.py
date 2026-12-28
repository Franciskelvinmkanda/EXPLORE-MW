from rest_framework import serializers

from .models import (
    AccommodationProfile,
    Business,
    BusinessImage,
    BusinessLocation,
    Destination,
    DestinationImage,
    DestinationSource,
    District,
    ExperienceProfile,
    Region,
    TravelGuide,
)


class RegionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Region
        fields = ("id", "name", "slug", "description")


class DistrictSerializer(serializers.ModelSerializer):
    region = RegionSerializer(read_only=True)

    class Meta:
        model = District
        fields = ("id", "name", "slug", "description", "region")


class DestinationSourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = DestinationSource
        fields = ("id", "source_type", "title", "publisher", "url", "created_at")


class DestinationImageSerializer(serializers.ModelSerializer):
    url = serializers.CharField(source="image_url", read_only=True)
    credit = serializers.CharField(source="attribution_text", read_only=True)

    class Meta:
        model = DestinationImage
        fields = (
            "id", "url", "source_url", "creator", "license_name",
            "license_url", "credit", "alt_text", "is_cover", "sort_order",
        )


class DestinationSerializer(serializers.ModelSerializer):
    district = DistrictSerializer(read_only=True)
    region = RegionSerializer(source="district.region", read_only=True)
    kind = serializers.SerializerMethodField()
    locality = serializers.CharField(source="district.name", read_only=True)
    sources = DestinationSourceSerializer(many=True, read_only=True)
    images = DestinationImageSerializer(many=True, read_only=True)
    gallery_images = DestinationImageSerializer(source="images", many=True, read_only=True)
    image_url = serializers.SerializerMethodField()
    image_alt = serializers.SerializerMethodField()
    coordinates_verified = serializers.SerializerMethodField()
    best_time_to_visit = serializers.CharField(source="best_visit_period", read_only=True)
    getting_there = serializers.CharField(source="visitor_information", read_only=True)
    facilities = serializers.SerializerMethodField()
    entry_fee_notes = serializers.SerializerMethodField()
    accessibility_notes = serializers.CharField(source="access_notes", read_only=True)

    class Meta:
        model = Destination
        fields = (
            "id", "name", "slug", "kind", "destination_type", "summary", "description",
            "latitude", "longitude", "coordinates_verified", "image_url", "image_alt", "gallery_images",
            "best_time_to_visit", "getting_there", "facilities",
            "entry_fee_notes", "accessibility_notes", "district", "region", "locality",
            "sources", "images", "visitor_information", "access_notes",
            "coordinate_source_url", "coordinate_note",
            "opening_hours", "best_visit_period", "suggested_duration_minutes",
            "access_status",
        )

    def get_kind(self, obj):
        value = obj.destination_type
        if value in {"cultural_heritage", "historical_site", "museum", "religious_heritage"}:
            return "culture"
        if value in {"lakeshore", "island"}:
            return "lake"
        if value == "mountain":
            return "adventure"
        return value

    def get_image_url(self, obj):
        cover = next((image for image in obj.images.all() if image.is_cover), None)
        if cover:
            return cover.image_url
        first = next(iter(obj.images.all()), None)
        return first.image_url if first else ""

    def get_coordinates_verified(self, obj):
        return bool(
            obj.latitude is not None
            and obj.longitude is not None
            and obj.coordinate_source_url
        )

    def get_image_alt(self, obj):
        cover = next((image for image in obj.images.all() if image.is_cover), None)
        if cover:
            return cover.alt_text
        first = next(iter(obj.images.all()), None)
        return first.alt_text if first else ""

    def get_facilities(self, obj):
        return ""

    def get_entry_fee_notes(self, obj):
        return ""


class BusinessLocationSerializer(serializers.ModelSerializer):
    district = DistrictSerializer(read_only=True)
    business_name = serializers.CharField(source="business.name", read_only=True)
    business_slug = serializers.CharField(source="business.slug", read_only=True)
    locality = serializers.CharField(read_only=True)
    phone = serializers.CharField(source="public_phone", read_only=True)
    email = serializers.CharField(source="public_email", read_only=True)
    booking_url = serializers.SerializerMethodField()

    class Meta:
        model = BusinessLocation
        fields = (
            "id", "name", "slug", "address", "latitude", "longitude",
            "public_email", "public_phone", "phone", "email", "booking_url",
            "is_primary", "district", "locality", "business_name", "business_slug",
        )

    def get_booking_url(self, obj):
        return obj.booking_url or obj.business.booking_url


class BusinessImageSerializer(serializers.ModelSerializer):
    url = serializers.CharField(source="image_url", read_only=True)
    credit = serializers.CharField(source="attribution_text", read_only=True)

    class Meta:
        model = BusinessImage
        fields = (
            "id", "url", "source_url", "creator", "rights_holder",
            "rights_basis", "license_name", "license_url", "credit",
            "alt_text", "is_cover", "sort_order",
        )


class BusinessSerializer(serializers.ModelSerializer):
    branches = BusinessLocationSerializer(source="locations", many=True, read_only=True)
    locations = BusinessLocationSerializer(many=True, read_only=True)
    images = BusinessImageSerializer(many=True, read_only=True)
    image_url = serializers.SerializerMethodField()
    image_alt = serializers.SerializerMethodField()

    class Meta:
        model = Business
        fields = (
            "id", "name", "slug", "category", "description", "public_email",
            "public_phone", "website_url", "booking_url", "branches", "locations",
            "images", "image_url", "image_alt",
        )

    def _cover(self, obj):
        images = list(obj.images.all())
        return next((image for image in images if image.is_cover), images[0] if images else None)

    def get_image_url(self, obj):
        image = self._cover(obj)
        return image.image_url if image else ""

    def get_image_alt(self, obj):
        image = self._cover(obj)
        return image.alt_text if image else ""


class ProfileLocationSerializer(serializers.ModelSerializer):
    district = DistrictSerializer(read_only=True)
    business_images = BusinessImageSerializer(source="business.images", many=True, read_only=True)
    business_image_url = serializers.SerializerMethodField()
    business_image_alt = serializers.SerializerMethodField()
    business_name = serializers.CharField(source="business.name", read_only=True)
    business_slug = serializers.CharField(source="business.slug", read_only=True)
    business_category = serializers.CharField(source="business.category", read_only=True)
    locality = serializers.CharField(read_only=True)
    phone = serializers.CharField(source="public_phone", read_only=True)
    email = serializers.CharField(source="public_email", read_only=True)
    booking_url = serializers.SerializerMethodField()

    class Meta:
        model = BusinessLocation
        fields = (
            "id", "name", "slug", "address", "latitude", "longitude",
            "public_email", "public_phone", "phone", "email", "booking_url",
            "district", "locality", "business_name", "business_slug",
            "business_category", "business_images", "business_image_url", "business_image_alt",
        )

    def get_booking_url(self, obj):
        return obj.booking_url or obj.business.booking_url

    def _cover(self, obj):
        images = list(obj.business.images.all())
        return next((image for image in images if image.is_cover), images[0] if images else None)

    def get_business_image_url(self, obj):
        image = self._cover(obj)
        return image.image_url if image else ""

    def get_business_image_alt(self, obj):
        image = self._cover(obj)
        return image.alt_text if image else ""


class AccommodationProfileSerializer(serializers.ModelSerializer):
    location = ProfileLocationSerializer(read_only=True)
    branch = ProfileLocationSerializer(source="location", read_only=True)
    kind = serializers.CharField(source="accommodation_type", read_only=True)
    kind_label = serializers.CharField(source="get_accommodation_type_display", read_only=True)

    class Meta:
        model = AccommodationProfile
        fields = (
            "id", "location", "branch", "kind", "kind_label", "accommodation_type", "amenities",
            "check_in_time", "check_out_time", "room_count", "accessibility_info",
        )


class ExperienceProfileSerializer(serializers.ModelSerializer):
    location = ProfileLocationSerializer(read_only=True)
    branch = ProfileLocationSerializer(source="location", read_only=True)
    title = serializers.CharField(source="location.business.name", read_only=True)
    slug = serializers.CharField(source="location.business.slug", read_only=True)
    kind = serializers.CharField(source="experience_type", read_only=True)
    description = serializers.CharField(source="location.business.description", read_only=True)

    class Meta:
        model = ExperienceProfile
        fields = (
            "id", "location", "branch", "title", "slug", "kind", "experience_type", "description",
            "duration_minutes", "minimum_participants", "maximum_participants",
            "minimum_age", "starting_price", "price_currency", "what_to_bring",
            "included", "accessibility_info",
        )


class OwnerBusinessLocationSerializer(serializers.ModelSerializer):
    business = serializers.PrimaryKeyRelatedField(queryset=Business.objects.all())
    district_name = serializers.CharField(source="district.name", read_only=True)
    locality = serializers.CharField(required=False, allow_blank=True)
    phone = serializers.CharField(source="public_phone", required=False)
    email = serializers.EmailField(source="public_email", required=False)

    class Meta:
        model = BusinessLocation
        fields = (
            "id", "business", "district", "district_name", "locality",
            "name", "slug", "address", "latitude", "longitude",
            "public_email", "public_phone", "phone", "email", "booking_url", "is_primary",
            "created_at", "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_business(self, business):
        user = self.context["request"].user
        if business.owner_id != user.pk:
            raise serializers.ValidationError(
                "You can only add branches to a business you own."
            )
        return business

    def validate(self, attrs):
        business = attrs.get("business")
        if business is None and self.instance is not None:
            business = self.instance.business
        if (
            business is not None
            and self.instance is not None
            and business.pk != self.instance.business_id
        ):
            raise serializers.ValidationError(
                {"business": "A branch cannot be moved to another business."}
            )
        return attrs


class InitialBusinessLocationSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=160)
    slug = serializers.SlugField(max_length=180)
    address = serializers.CharField()
    locality = serializers.CharField(max_length=160, required=False, allow_blank=True)
    district = serializers.PrimaryKeyRelatedField(
        queryset=District.objects.all(), required=False, allow_null=True
    )
    public_email = serializers.EmailField(required=False, allow_blank=True)
    public_phone = serializers.CharField(max_length=40, required=False, allow_blank=True)
    booking_url = serializers.URLField(required=False, allow_blank=True)


class OwnerBusinessSerializer(serializers.ModelSerializer):
    branches = serializers.SerializerMethodField()
    branch = InitialBusinessLocationSerializer(write_only=True, required=False)

    class Meta:
        model = Business
        fields = (
            "id", "name", "slug", "category", "description", "public_email",
            "public_phone", "website_url", "booking_url", "status",
            "branches", "branch", "created_at", "updated_at",
        )
        read_only_fields = ("id", "status", "branches", "created_at", "updated_at")

    def get_branches(self, obj):
        locations = obj.locations.select_related("district", "business").all()
        return BusinessLocationSerializer(locations, many=True, context=self.context).data

    def create(self, validated_data):
        branch_data = validated_data.pop("branch", None)
        business = Business.objects.create(
            status=Business.ReviewStatus.PENDING,
            **validated_data,
        )
        if branch_data:
            BusinessLocation.objects.create(
                business=business,
                is_primary=True,
                **branch_data,
            )
        return business


class TravelGuideSerializer(serializers.ModelSerializer):
    class Meta:
        model = TravelGuide
        fields = (
            "id", "title", "slug", "summary", "body", "category",
            "cover_image_url", "cover_image_alt", "source_references",
            "published_at", "updated_at",
        )
