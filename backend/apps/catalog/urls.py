from rest_framework.routers import DefaultRouter

from .api import (
    BusinessViewSet,
    DestinationViewSet,
    DistrictViewSet,
    RegionViewSet,
)

router = DefaultRouter()
router.register("regions", RegionViewSet, basename="region")
router.register("districts", DistrictViewSet, basename="district")
router.register("destinations", DestinationViewSet, basename="destination")
router.register("businesses", BusinessViewSet, basename="business")

urlpatterns = router.urls
