from django.contrib import admin

from .models import Business, BusinessLocation, Destination, District, Region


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
