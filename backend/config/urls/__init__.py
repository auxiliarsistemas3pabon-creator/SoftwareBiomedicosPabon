"""
URLConf raíz del proyecto.

Las rutas de la API se versionan bajo /api/v1/.
"""
from urllib.parse import urlparse, urlunparse

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.shortcuts import redirect
from django.urls import include, path, re_path

from .api_v1 import urlpatterns as api_v1_urlpatterns
from .auth import urlpatterns as auth_urlpatterns
from .docs import urlpatterns as docs_urlpatterns

_LOOPBACK = {"localhost", "127.0.0.1", "0.0.0.0"}


def redirect_to_frontend_home(request, leftover=None):
    """/admin apunta a la HomePage pública del frontend, no al admin de Django."""
    parsed = urlparse(settings.FRONTEND_BASE_URL)
    request_host = request.get_host().split(":")[0]
    frontend_host = (parsed.hostname or "").lower()
    if request_host.lower() in _LOOPBACK and frontend_host in _LOOPBACK:
        netloc = f"{request_host}:{parsed.port}" if parsed.port else request_host
        return redirect(urlunparse((parsed.scheme or "http", netloc, "/", "", "", "")))
    return redirect(settings.FRONTEND_BASE_URL.rstrip("/") + "/")


urlpatterns = [
    re_path(r"^admin(/.*)?$", redirect_to_frontend_home),
    path("django-admin/", admin.site.urls),
    *docs_urlpatterns,
    *auth_urlpatterns,
    *api_v1_urlpatterns,
]

if settings.DEBUG:
    # Servir archivos subidos por FileSystemStorage durante el desarrollo.
    # En prod se usa S3 o un reverse-proxy que sirve /media directamente.
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    if "debug_toolbar" in settings.INSTALLED_APPS:
        urlpatterns += [path("__debug__/", include("debug_toolbar.urls"))]
