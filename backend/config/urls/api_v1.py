"""Rutas /api/v1/ de la API (health y apps de dominio)."""
from django.urls import include, path

from common.views import HealthView

urlpatterns = [
    path("api/v1/health/", HealthView.as_view(), name="health"),
    # Domain routes
    path("api/v1/users/", include(("users.urls", "users"), namespace="users")),
    path("api/v1/branches/", include(("branches.urls", "branches"), namespace="branches")),
    path("api/v1/catalog/", include(("catalog.urls", "catalog"), namespace="catalog")),
    path("api/v1/equipment/", include(("equipment.urls", "equipment"), namespace="equipment")),
    path(
    "api/v1/maintenance/",
    include(("maintenance.urls", "maintenance"), namespace="maintenance"),
    ),
    path(
    "api/v1/scheduling/",
    include(("scheduling.urls", "scheduling"), namespace="scheduling"),
    ),
    path(
    "api/v1/failures/",
    include(("failures.urls", "failures"), namespace="failures"),
    ),
    path(
    "api/v1/dashboard/",
    include(("dashboard.urls", "dashboard"), namespace="dashboard"),
    ),
]
