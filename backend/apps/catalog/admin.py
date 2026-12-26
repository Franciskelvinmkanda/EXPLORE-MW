from django.contrib import admin
from .models import Region,District,Destination,Business,BusinessMember,Branch,Accommodation,Experience,Enquiry,Guide
@admin.register(Region)
class RegionAdmin(admin.ModelAdmin): list_display=['name','slug']; search_fields=['name']
@admin.register(District)
class DistrictAdmin(admin.ModelAdmin): list_display=['name','region']; list_filter=['region']; search_fields=['name']
@admin.register(Destination)
class DestinationAdmin(admin.ModelAdmin): list_display=['name','kind','region','district','is_published','coordinates_verified']; list_filter=['kind','region','is_published','coordinates_verified']; search_fields=['name','summary','description']; prepopulated_fields={'slug':['name']}
@admin.register(Business)
class BusinessAdmin(admin.ModelAdmin): list_display=['name','category','status','is_verified','is_premium']; list_filter=['status','category','is_verified','is_premium']; search_fields=['name','description']; prepopulated_fields={'slug':['name']}
@admin.register(BusinessMember)
class BusinessMemberAdmin(admin.ModelAdmin): list_display=['business','user','role']; list_filter=['role']; search_fields=['business__name','user__email']
@admin.register(Branch)
class BranchAdmin(admin.ModelAdmin): list_display=['business','name','locality','district','is_public','coordinates_verified']; list_filter=['is_public','coordinates_verified','district']; search_fields=['business__name','locality']
@admin.register(Accommodation)
class AccommodationAdmin(admin.ModelAdmin): list_display=['branch','kind','price_amount','price_currency','price_checked_at']; list_filter=['kind']
@admin.register(Experience)
class ExperienceAdmin(admin.ModelAdmin): list_display=['title','branch','kind','is_published']; list_filter=['kind','is_published']; search_fields=['title','description']; prepopulated_fields={'slug':['title']}
@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin): list_display=['branch','name','email','status','created_at']; list_filter=['status','created_at']; search_fields=['name','email','message']; readonly_fields=['created_at','updated_at']
@admin.register(Guide)
class GuideAdmin(admin.ModelAdmin): list_display=['title','category','is_published','published_at']; list_filter=['category','is_published']; search_fields=['title','summary','body']; prepopulated_fields={'slug':['title']}
