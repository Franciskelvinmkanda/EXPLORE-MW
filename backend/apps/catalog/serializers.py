from rest_framework import serializers

from .models import Business, BusinessLocation, Destination, District, Region


class RegionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Region
        fields = ("id", "name", "slug", "description")


class DistrictSerializer(serializers.ModelSerializer):
    region = RegionSerializer(read_only=True)

    class Meta:
        model = District
        fields = ("id", "name", "slug", "description", "region")


class DestinationSerializer(serializers.ModelSerializer):
    district = DistrictSerializer(read_only=True)

    class Meta:
        model = Destination
        fields = (
            "id",
            "name",
            "slug",
            "summary",
            "description",
            "latitude",
            "longitude",
            "is_featured",
            "district",
        )


class BusinessLocationSerializer(serializers.ModelSerializer):
    district = DistrictSerializer(read_only=True)

    class Meta:
        model = BusinessLocation
        fields = (
            "id",
            "name",
            "slug",
            "address",
            "latitude",
            "longitude",
            "public_email",
            "public_phone",
            "is_primary",
            "district",
        )


class BusinessSerializer(serializers.ModelSerializer):
    locations = BusinessLocationSerializer(many=True, read_only=True)

    class Meta:
        model = Business
        fields = (
            "id",
            "name",
            "slug",
            "category",
            "description",
            "public_email",
            "public_phone",
            "website_url",
            "booking_url",
            "locations",
        )
