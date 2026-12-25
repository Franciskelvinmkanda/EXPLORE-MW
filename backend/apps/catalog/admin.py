from django.contrib import admin

from .models import (\n    AccommodationProfile,\n    Business,\n    BusinessLocation,\n    Destination,\n    District,\n    ExperienceProfile,\n    Region,\n)


@admin.register(Region)
class RegionAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "is_published", "updated_at")
    list_filter = ("is_published",)
    search_fields = ("name", "slug")


@admin.register(District)
class DistrictAdmin(admin.ModelAdmin):
    list_display = ("name", "region", "is_published", "updated_at")
    list_filter = ("region", "is_published")
    search_fields = ("name", "region__name")


@admin.register(Destination)
class DestinationAdmin(admin.ModelAdmin):
    list_display = ("name", "district", "status", "is_featured", "updated_at")
    list_filter = ("status", "is_featured", "district__region")
    search_fields = ("name", "district__name", "district__region__name")


class BusinessLocationInline(admin.TabularInline):
    model = BusinessLocation
    extra = 0


@admin.register(Business)
class BusinessAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "owner", "status", "updated_at")
    list_filter = ("category", "status")
    search_fields = ("name", "owner__email", "slug")
    inlines = (BusinessLocationInline,)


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
