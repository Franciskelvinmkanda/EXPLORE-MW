from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/auth/", include("apps.accounts.urls")),
    path("api/v1/catalog/", include("apps.catalog.urls")),
    path("api/v1/", include("apps.trips.urls")),
    path("api/v1/", include("apps.enquiries.urls")),
    path("api/v1/", include("apps.core.urls")),
]
