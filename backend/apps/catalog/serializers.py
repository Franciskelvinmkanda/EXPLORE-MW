from rest_framework import serializers

from .models import (
    AccommodationProfile,
    Business,
    BusinessLocation,
    Destination,
    DestinationImage,
    DestinationSource,
    District,
    ExperienceProfile,
    Region,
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
    class Meta:
        model = DestinationImage
        fields = (
            "id", "image_url", "source_url", "creator", "license_name",
            "license_url", "attribution_text", "alt_text", "is_cover", "sort_order",
        )


class DestinationSerializer(serializers.ModelSerializer):
    district = DistrictSerializer(read_only=True)
    sources = DestinationSourceSerializer(many=True, read_only=True)
    images = DestinationImageSerializer(many=True, read_only=True)

    class Meta:
        model = Destination
        fields = (
            "id", "name", "slug", "destination_type", "summary", "description", "latitude",
            "longitude", "coordinate_source_url", "coordinate_note", "is_featured",
            "district", "sources", "images", "visitor_information", "access_notes",
            "opening_hours", "best_visit_period", "suggested_duration_minutes",
            "access_status",
        )


class BusinessLocationSerializer(serializers.ModelSerializer):
    district = DistrictSerializer(read_only=True)

    class Meta:
        model = BusinessLocation
        fields = (
            "id", "name", "slug", "address", "latitude", "longitude",
            "public_email", "public_phone", "is_primary", "district",
        )


class BusinessSerializer(serializers.ModelSerializer):
    locations = BusinessLocationSerializer(many=True, read_only=True)

    class Meta:
        model = Business
        fields = (
            "id", "name", "slug", "category", "description", "public_email",
            "public_phone", "website_url", "booking_url", "locations",
        )


class ProfileLocationSerializer(serializers.ModelSerializer):
    district = DistrictSerializer(read_only=True)
    business_name = serializers.CharField(source="business.name", read_only=True)
    business_slug = serializers.CharField(source="business.slug", read_only=True)
    business_category = serializers.CharField(source="business.category", read_only=True)

    class Meta:
        model = BusinessLocation
        fields = (
            "id", "name", "slug", "address", "latitude", "longitude",
            "public_email", "public_phone", "district", "business_name",
            "business_slug", "business_category",
        )


class AccommodationProfileSerializer(serializers.ModelSerializer):
    location = ProfileLocationSerializer(read_only=True)

    class Meta:
        model = AccommodationProfile
        fields = (
            "id", "location", "accommodation_type", "check_in_time",
            "check_out_time", "room_count", "amenities", "accessibility_info",
        )


class ExperienceProfileSerializer(serializers.ModelSerializer):
    location = ProfileLocationSerializer(read_only=True)

    class Meta:
        model = ExperienceProfile
        fields = (
            "id", "location", "experience_type", "duration_minutes",
            "minimum_participants", "maximum_participants", "minimum_age",
            "starting_price", "price_currency", "what_to_bring", "included",
            "accessibility_info",
        )


class OwnerBusinessSerializer(serializers.ModelSerializer):
    class Meta:
        model = Business
        fields = (
            "id", "name", "slug", "category", "description", "public_email",
            "public_phone", "website_url", "booking_url", "created_at", "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")


class OwnerBusinessLocationSerializer(serializers.ModelSerializer):
    business = serializers.PrimaryKeyRelatedField(queryset=Business.objects.all())
    district_name = serializers.CharField(source="district.name", read_only=True)

    class Meta:
        model = BusinessLocation
        fields = (
            "id", "business", "district", "district_name", "name", "slug",
            "address", "latitude", "longitude", "public_email", "public_phone",
            "is_primary", "created_at", "updated_at",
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
