from django.urls import path

from .views import (
    ClaimGuestTripView,
    TripCollectionView,
    TripDayCollectionView,
    TripDetailView,
    TripItemCollectionView,
    TripItemDetailView,
)

urlpatterns = [
    path("trips/", TripCollectionView.as_view(), name="trip-collection"),
    path("trips/<uuid:trip_id>/", TripDetailView.as_view(), name="trip-detail"),
    path("trips/<uuid:trip_id>/claim/", ClaimGuestTripView.as_view(), name="trip-claim"),
    path("trips/<uuid:trip_id>/days/", TripDayCollectionView.as_view(), name="trip-day-collection"),
    path("trips/<uuid:trip_id>/items/", TripItemCollectionView.as_view(), name="trip-item-collection"),
    path(
        "trips/<uuid:trip_id>/items/<int:item_id>/",
        TripItemDetailView.as_view(),
        name="trip-item-detail",
    ),
]
