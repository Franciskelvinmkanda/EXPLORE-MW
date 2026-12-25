from rest_framework.routers import DefaultRouter

from .api import (
    AccommodationProfileViewSet,
    BusinessViewSet,
    DestinationViewSet,
    DistrictViewSet,
    ExperienceProfileViewSet,
    RegionViewSet,
)

router = DefaultRouter()
router.register("regions", RegionViewSet, basename="region")
router.register("districts", DistrictViewSet, basename="district")
router.register("destinations", DestinationViewSet, basename="destination")
router.register("businesses", BusinessViewSet, basename="business")
router.register(
    "accommodations",
    AccommodationProfileViewSet,
    basename="accommodation",
)
router.register(
    "experiences",
    ExperienceProfileViewSet,
    basename="experience",
)

urlpatterns = router.urls
