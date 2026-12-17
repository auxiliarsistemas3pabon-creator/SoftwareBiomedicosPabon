"""Tokens JWT en el body y por cookies httpOnly."""
from django.urls import path
from rest_framework_simplejwt.views import (
    TokenBlacklistView,
    TokenRefreshView,
    TokenVerifyView,
)

from common.views import (
    CookieTokenLogoutView,
    CookieTokenObtainPairView,
    CookieTokenRefreshView,
    ThrottledTokenObtainPairView,
)

urlpatterns = [
    # JWT auth "clásico": tokens en el body. Para clientes sin cookies del
    # navegador (app móvil, Postman, scripts).
    path("api/v1/auth/token/", ThrottledTokenObtainPairView.as_view(), name="token-obtain"),
    path("api/v1/auth/token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("api/v1/auth/token/verify/", TokenVerifyView.as_view(), name="token-verify"),
    path("api/v1/auth/token/blacklist/", TokenBlacklistView.as_view(), name="token-blacklist"),
    # JWT vía cookies httpOnly + CSRF. Solo para el frontend web — ver
    path(
        "api/v1/auth/token/cookie/",
        CookieTokenObtainPairView.as_view(),
        name="token-obtain-cookie",
    ),
    path(
        "api/v1/auth/token/cookie/refresh/",
        CookieTokenRefreshView.as_view(),
        name="token-refresh-cookie",
    ),
    path(
        "api/v1/auth/token/cookie/logout/",
        CookieTokenLogoutView.as_view(),
        name="token-logout-cookie",
    ),
]
