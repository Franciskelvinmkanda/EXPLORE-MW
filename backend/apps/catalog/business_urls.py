from django.urls import path
from .business_views import MyBusinesses,BranchCollection,BusinessEnquiries
urlpatterns=[path('businesses/',MyBusinesses.as_view()),path('businesses/me/',MyBusinesses.as_view()),path('businesses/<uuid:business_id>/branches/',BranchCollection.as_view()),path('businesses/<uuid:business_id>/enquiries/',BusinessEnquiries.as_view())]
