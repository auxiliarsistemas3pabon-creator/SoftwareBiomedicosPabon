"""Base de datos."""
import os

# ---------------------------------------------------------------------------
# Database
# ---------------------------------------------------------------------------
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.getenv("POSTGRES_DB", default="biometric_db"),
        "USER": os.getenv("POSTGRES_USER", default="biometric_user"),
        "PASSWORD": os.getenv("POSTGRES_PASSWORD", default="biometric_pass"),
        "HOST": os.getenv("POSTGRES_HOST", default="localhost"),
        "PORT": os.getenv("POSTGRES_PORT", default="5432"),
    }
}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
