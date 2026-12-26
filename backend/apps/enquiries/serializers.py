from rest_framework import serializers

from apps.catalog.models import Business, BusinessLocation
from .models import BusinessEnquiry


class PublicEnquirySerializer(serializers.ModelSerializer):
    branch = serializers.PrimaryKeyRelatedField(
        queryset=BusinessLocation.objects.filter(
            is_published=True,
            business__status=Business.ReviewStatus.APPROVED,
        )
    )
    name = serializers.CharField(source="sender_name", max_length=120)
    email = serializers.EmailField(source="sender_email")
    phone = serializers.CharField(
        source="sender_phone", max_length=40, required=False, allow_blank=True
    )
    privacy_consent = serializers.BooleanField(write_only=True)

    class Meta:
        model = BusinessEnquiry
        fields = (
            "branch", "name", "email", "phone", "message", "privacy_consent",
        )

    def validate_privacy_consent(self, value):
        if value is not True:
            raise serializers.ValidationError(
                "Consent is required before sending this enquiry."
            )
        return value


class EnquiryInboxSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="sender_name", read_only=True)
    email = serializers.EmailField(source="sender_email", read_only=True)
    phone = serializers.CharField(source="sender_phone", read_only=True)

    class Meta:
        model = BusinessEnquiry
        fields = (
            "id", "branch", "name", "email", "phone", "message",
            "status", "created_at",
        )
