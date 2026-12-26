from rest_framework.routers import DefaultRouter

from .api import (
    AccommodationProfileViewSet,
    BusinessViewSet,
    DestinationViewSet,
    DistrictViewSet,
    ExperienceProfileViewSet,
    OwnerBusinessLocationViewSet,
    OwnerBusinessViewSet,
    RegionViewSet,
    TravelGuideViewSet,
)

router = DefaultRouter()
router.register("regions", RegionViewSet, basename="region")
router.register("guides", TravelGuideViewSet, basename="guide")
router.register("districts", DistrictViewSet, basename="district")
router.register("destinations", DestinationViewSet, basename="destination")
router.register("businesses", BusinessViewSet, basename="business")
router.register("my/businesses", OwnerBusinessViewSet, basename="my-business")
router.register("my/locations", OwnerBusinessLocationViewSet, basename="my-location")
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
