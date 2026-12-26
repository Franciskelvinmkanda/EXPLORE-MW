from rest_framework import serializers

from apps.catalog.models import (
    AccommodationProfile,
    Business,
    Destination,
    ExperienceProfile,
)
from .models import Trip, TripDay, TripItem


class TripItemSerializer(serializers.ModelSerializer):
    destination = serializers.PrimaryKeyRelatedField(
        queryset=Destination.objects.filter(
            status=Destination.PublicationStatus.PUBLISHED,
            district__is_published=True,
            district__region__is_published=True,
        ),
        required=False,
        allow_null=True,
    )
    experience = serializers.PrimaryKeyRelatedField(
        queryset=ExperienceProfile.objects.filter(
            location__is_published=True,
            location__business__status=Business.ReviewStatus.APPROVED,
            location__business__category=Business.Category.EXPERIENCE,
        ),
        required=False,
        allow_null=True,
    )
    accommodation = serializers.PrimaryKeyRelatedField(
        queryset=AccommodationProfile.objects.filter(
            location__is_published=True,
            location__business__status=Business.ReviewStatus.APPROVED,
            location__business__category=Business.Category.ACCOMMODATION,
        ),
        required=False,
        allow_null=True,
    )
    destination_name = serializers.CharField(
        source="destination.name", read_only=True, allow_null=True
    )
    experience_title = serializers.CharField(
        source="experience.location.business.name", read_only=True, allow_null=True
    )
    accommodation_name = serializers.CharField(
        source="accommodation.location.business.name", read_only=True, allow_null=True
    )

    class Meta:
        model = TripItem
        fields = (
            "id", "destination", "destination_name", "experience",
            "experience_title", "accommodation", "accommodation_name",
            "note", "position",
        )

    def validate(self, attrs):
        selected = sum(
            attrs.get(field) is not None
            for field in ("destination", "experience", "accommodation")
        )
        if selected != 1:
            raise serializers.ValidationError(
                "Select exactly one published destination, experience or accommodation."
            )
        return attrs


class TripDaySerializer(serializers.ModelSerializer):
    items = TripItemSerializer(many=True, read_only=True)

    class Meta:
        model = TripDay
        fields = ("id", "day_number", "date", "notes", "items")


class TripSerializer(serializers.ModelSerializer):
    days = TripDaySerializer(many=True, read_only=True)

    class Meta:
        model = Trip
        fields = ("id", "title", "days", "created_at", "updated_at")
        read_only_fields = ("id", "days", "created_at", "updated_at")
