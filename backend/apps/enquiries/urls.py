from django.urls import path

from .views import OwnerEnquiryInboxView, PublicEnquiryCreateView

urlpatterns = [
    path("enquiries/", PublicEnquiryCreateView.as_view(), name="public-enquiry-create"),
    path(
        "businesses/<uuid:business_id>/enquiries/",
        OwnerEnquiryInboxView.as_view(),
        name="owner-enquiry-inbox",
    ),
]
