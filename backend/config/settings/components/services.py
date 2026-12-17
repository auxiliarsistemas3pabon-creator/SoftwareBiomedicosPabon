"""Servicios externos: frontend, email, Redis, Celery, Channels y notificaciones."""
import os

from celery.schedules import crontab

from .env import env
from .i18n import TIME_ZONE

# ---------------------------------------------------------------------------
# Frontend (para los enlaces que apuntan los QR)
# ---------------------------------------------------------------------------
FRONTEND_BASE_URL = os.getenv("FRONTEND_BASE_URL", default="http://127.0.0.1:5173")

# ---------------------------------------------------------------------------
# Email
# ---------------------------------------------------------------------------
EMAIL_BACKEND = os.getenv(
    "EMAIL_BACKEND",
    default="django.core.mail.backends.console.EmailBackend",
)
EMAIL_HOST = os.getenv("EMAIL_HOST", default="")
EMAIL_PORT = env.int("EMAIL_PORT", default=587)
EMAIL_USE_TLS = env("EMAIL_USE_TLS")
EMAIL_HOST_USER = os.getenv("EMAIL_HOST_USER", default="")
EMAIL_HOST_PASSWORD = os.getenv("EMAIL_HOST_PASSWORD", default="")
DEFAULT_FROM_EMAIL = os.getenv(
    "DEFAULT_FROM_EMAIL",
    default="Biometric API <noreply@biometric.local>",
)

# ---------------------------------------------------------------------------
# Celery
# ---------------------------------------------------------------------------
CELERY_BROKER_URL = os.getenv("CELERY_BROKER_URL", default="redis://localhost:6379/0")
CELERY_RESULT_BACKEND = os.getenv(
    "CELERY_RESULT_BACKEND", default="redis://localhost:6379/1"
)
CELERY_TASK_ALWAYS_EAGER = env("CELERY_TASK_ALWAYS_EAGER")
CELERY_ACCEPT_CONTENT = ["json"]
CELERY_TASK_SERIALIZER = "json"
CELERY_RESULT_SERIALIZER = "json"
CELERY_TIMEZONE = TIME_ZONE
CELERY_BEAT_SCHEDULE = {
    "verify-equipment-expiry-daily": {
        "task":"equipment.tasks.verify_equipment_expiry",
        "schedule":crontab(hour=8,minute=0),
    }
}

# ---------------------------------------------------------------------------
# Channels (WebSockets) — canal `/ws/notifications/`
# ---------------------------------------------------------------------------
# Reusa el mismo Redis que Celery pero en otra DB para no mezclar keys.
CHANNELS_REDIS_URL = os.getenv("CHANNELS_REDIS_URL", default="redis://localhost:6379/3")
# redis-py 8 default `socket_timeout=5` aborta el BZPOPMIN bloqueante de
# channels-redis (~5 s sin mensajes) y tumba `/ws/notifications/`.
# `None` restaura la espera indefinida que Channels necesita.
CHANNEL_LAYERS = {
    "default": {
        "BACKEND": "channels_redis.core.RedisChannelLayer",
        "CONFIG": {
            "hosts": [
                {
                    "address": CHANNELS_REDIS_URL,
                    "socket_timeout": None,
                }
            ],
        },
    }
}

# ----------------------------------------------------------------------------
# Notificaciones de vencimiento de garantia
# ----------------------------------------------------------------------------
EXPIRED_NOTIFICATION_EMAILS = os.getenv(
    "EXPIRED_NOTIFICATION_EMAILS",default=[]
)

# ---------------------------------------------------------------------------
# Notificaciones de mantenimiento
# ---------------------------------------------------------------------------
MAINTENANCE_NOTIFICATION_EMAILS = env("MAINTENANCE_NOTIFICATION_EMAILS")
