from django.contrib import admin
from django.utils import timezone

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


@admin.register(Region)
class RegionAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "is_published", "updated_at")
    list_filter = ("is_published",)
    search_fields = ("name", "slug", "description")
    readonly_fields = ("created_at", "updated_at")


@admin.register(District)
class DistrictAdmin(admin.ModelAdmin):
    list_display = ("name", "region", "is_published", "updated_at")
    list_filter = ("region", "is_published")
    search_fields = ("name", "slug", "region__name", "description")
    list_select_related = ("region",)
    readonly_fields = ("created_at", "updated_at")


class DestinationSourceInline(admin.TabularInline):
    model = DestinationSource
    extra = 0
    fields = ("source_type", "title", "publisher", "url", "notes")


class DestinationImageInline(admin.TabularInline):
    model = DestinationImage
    extra = 0
    fields = (
        "image_url",
        "source_url",
        "creator",
        "license_name",
        "license_url",
        "attribution_text",
        "alt_text",
        "is_cover",
        "is_approved",
        "sort_order",
    )


@admin.register(Destination)
class DestinationAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "district",
        "region_name",
        "destination_type",
        "status",
        "is_featured",
        "published_at",
        "access_status",
        "opening_hours",
        "updated_at",
    )
    list_filter = ("status", "destination_type", "is_featured", "district__region")
    search_fields = (
        "name",
        "slug",
        "summary",
        "description",
        "visitor_information",
        "access_notes",
        "district__name",
        "district__region__name",
    )
    list_select_related = ("district", "district__region")
    readonly_fields = ("created_at", "updated_at", "published_at")
    fieldsets = (
        ("Catalogue content", {"fields": ("district", "name", "slug", "destination_type", "summary", "description")}),
        ("Visitor information", {"fields": ("visitor_information", "access_status", "access_notes", "opening_hours", "best_visit_period", "suggested_duration_minutes")}),
        ("Map location and provenance", {"fields": ("latitude", "longitude", "coordinate_source_url", "coordinate_note")}),
        ("Publication", {"fields": ("status", "is_featured", "published_at")}),
        ("Timestamps", {"fields": ("created_at", "updated_at")}),
    )
    date_hierarchy = "created_at"
    actions = ("publish_selected", "archive_selected")
    inlines = (DestinationSourceInline, DestinationImageInline)

    @admin.display(description="Region", ordering="district__region__name")
    def region_name(self, obj):
        return obj.district.region.name

    @admin.action(description="Publish selected destinations")
    def publish_selected(self, request, queryset):
        now = timezone.now()
        updated = queryset.update(
            status=Destination.PublicationStatus.PUBLISHED,
            published_at=now,
            updated_at=now,
        )
        self.message_user(request, f"{updated} destination(s) published.")

    @admin.action(description="Archive selected destinations")
    def archive_selected(self, request, queryset):
        updated = queryset.update(
            status=Destination.PublicationStatus.ARCHIVED,
            updated_at=timezone.now(),
        )
        self.message_user(request, f"{updated} destination(s) archived.")


@admin.register(DestinationSource)
class DestinationSourceAdmin(admin.ModelAdmin):
    list_display = ("title", "publisher", "destination", "source_type", "created_at")
    list_filter = ("source_type", "publisher")
    search_fields = ("title", "publisher", "destination__name", "url")
    list_select_related = ("destination",)


@admin.register(DestinationImage)
class DestinationImageAdmin(admin.ModelAdmin):
    list_display = (
        "destination",
        "creator",
        "license_name",
        "is_cover",
        "is_approved",
        "updated_at",
    )
    list_filter = ("is_approved", "is_cover", "license_name")
    search_fields = ("destination__name", "creator", "attribution_text")
    list_select_related = ("destination",)


class BusinessImageInline(admin.TabularInline):
    model = BusinessImage
    extra = 0
    fields = (
        "image_url", "source_url", "creator", "rights_holder", "rights_basis",
        "license_name", "license_url", "rights_evidence", "attribution_text",
        "alt_text", "is_cover", "is_approved", "sort_order",
    )


@admin.register(BusinessImage)
class BusinessImageAdmin(admin.ModelAdmin):
    list_display = ("business", "rights_basis", "is_cover", "is_approved", "updated_at")
    list_filter = ("rights_basis", "is_approved", "is_cover")
    search_fields = ("business__name", "creator", "rights_holder", "attribution_text")
    list_select_related = ("business",)


class BusinessLocationInline(admin.TabularInline):
    model = BusinessLocation
    extra = 0


@admin.register(Business)
class BusinessAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "owner", "status", "updated_at")
    list_filter = ("category", "status")
    search_fields = ("name", "owner__email", "slug")
    inlines = (BusinessLocationInline, BusinessImageInline)


@admin.register(BusinessLocation)
class BusinessLocationAdmin(admin.ModelAdmin):
    list_display = ("name", "business", "district", "is_primary", "is_published")
    list_filter = ("is_primary", "is_published", "district__region")
    search_fields = ("name", "business__name", "address")


@admin.register(AccommodationProfile)
class AccommodationProfileAdmin(admin.ModelAdmin):
    list_display = ("location", "accommodation_type", "room_count", "updated_at")
    list_filter = ("accommodation_type",)
    search_fields = ("location__name", "location__business__name")


@admin.register(ExperienceProfile)
class ExperienceProfileAdmin(admin.ModelAdmin):
    list_display = ("location", "experience_type", "duration_minutes", "updated_at")
    list_filter = ("experience_type",)
    search_fields = ("location__name", "location__business__name")


@admin.register(TravelGuide)
class TravelGuideAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "status", "published_at", "updated_at")
    list_filter = ("status", "category")
    search_fields = ("title", "slug", "summary", "body")
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("created_at", "updated_at")
