"""Aplicaciones instaladas y modelo de usuario."""

# ---------------------------------------------------------------------------
# Apps
# ---------------------------------------------------------------------------
DJANGO_APPS = [
    # `daphne` debe ir antes de `django.contrib.staticfiles` para que
    # `runserver` use el servidor ASGI de Channels (soporta WebSockets).
    "daphne",
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
]

THIRD_PARTY_APPS = [
    "channels",
    "rest_framework",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "django_filters",
    "corsheaders",
    "drf_spectacular",
    "drf_spectacular_sidecar",
    "storages",
    "axes",
]

LOCAL_APPS: list[str] = [
    "users",  
    "branches",  
    "catalog",
    "equipment",
    "workorders",
    "maintenance",
    "scheduling",
    "failures",
    "audit",
    "realtime",
    # Las apps de dominio se irán agregando incrementalmente:
    # "apps.core",
]

AUTH_USER_MODEL = "users.User"

INSTALLED_APPS = DJANGO_APPS + THIRD_PARTY_APPS + LOCAL_APPS
