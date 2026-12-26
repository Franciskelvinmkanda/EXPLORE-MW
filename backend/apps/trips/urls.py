from django.urls import path
from .views import TripCollection,TripDetail,TripDayCollection,TripItemCollection
urlpatterns=[path('trips/',TripCollection.as_view()),path('trips/<uuid:trip_id>/',TripDetail.as_view()),path('trips/<uuid:trip_id>/days/',TripDayCollection.as_view()),path('trips/<uuid:trip_id>/items/',TripItemCollection.as_view()),path('trips/<uuid:trip_id>/items/<int:item_id>/',TripItemCollection.as_view())]
