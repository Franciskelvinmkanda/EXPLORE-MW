from django.urls import path
from .views import RegionList,DistrictList,DestinationList,DestinationDetail,AccommodationList,ExperienceList,GuideList,GuideDetail,EnquiryCreate,UnifiedSearch
from .business_urls import urlpatterns as business_urlpatterns
urlpatterns=[path('regions/',RegionList.as_view()),path('districts/',DistrictList.as_view()),path('destinations/',DestinationList.as_view()),path('destinations/<slug:slug>/',DestinationDetail.as_view()),path('accommodation/',AccommodationList.as_view()),path('experiences/',ExperienceList.as_view()),path('guides/',GuideList.as_view()),path('guides/<slug:slug>/',GuideDetail.as_view()),path('search/',UnifiedSearch.as_view()),path('enquiries/',EnquiryCreate.as_view()),*business_urlpatterns]
