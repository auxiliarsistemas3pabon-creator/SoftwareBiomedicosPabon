"""Autenticación: backends, contraseñas, JWT, cookies, MFA y AXES."""
import os
from datetime import timedelta

from .env import env

AUTHENTICATION_BACKENDS = [
    "axes.backends.AxesBackend",
    "django.contrib.auth.backends.ModelBackend",
]

# ---------------------------------------------------------------------------
# Auth / Passwords
# ---------------------------------------------------------------------------
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
        "OPTIONS": {"min_length": 10},
    },
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(
        minutes=env.int("JWT_ACCESS_TOKEN_LIFETIME_MINUTES", default=60)
    ),
    "REFRESH_TOKEN_LIFETIME": timedelta(
        days=env.int("JWT_REFRESH_TOKEN_LIFETIME_DAYS", default=7)
    ),
    "AUTH_HEADER_TYPES": ("Bearer",),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
}

# ---------------------------------------------------------------------------
# Cookies de autenticación (frontend web)
# ---------------------------------------------------------------------------
# El frontend web recibe el access/refresh token como cookies httpOnly (no
# localStorage) para que un XSS no pueda robarlos ni suplantar al usuario.
# Los clientes que usan el header Authorization (app móvil, Postman, etc.)
# no se ven afectados: CookieJWTAuthentication sigue aceptando ese header y
# solo cae a la cookie cuando no viene header.
AUTH_COOKIE_ACCESS_NAME = "access_token"
AUTH_COOKIE_REFRESH_NAME = "refresh_token"
AUTH_COOKIE_SAMESITE = os.getenv("AUTH_COOKIE_SAMESITE", default="Lax")
# En prod.py se fuerza a True (HTTPS). En dev queda en False por defecto para
# no requerir HTTPS local; puede activarse por env si se prueba con HTTPS.
AUTH_COOKIE_SECURE = env.bool("AUTH_COOKIE_SECURE", default=False)

# La cookie `csrftoken` (usada por enforce_csrf en api/v1/common/authentication.py)
# tiene que poder viajar en el mismo tipo de request que access_token/
# refresh_token — si un despliegue cambia AUTH_COOKIE_SAMESITE a "None" para
# un escenario realmente cross-site pero esta cookie se queda en "Lax", el
# navegador manda las cookies de auth pero no la de CSRF, y todo mutating
# request autenticado por cookie empieza a fallar con "CSRF cookie not set".
CSRF_COOKIE_SAMESITE = AUTH_COOKIE_SAMESITE
SESSION_COOKIE_SAMESITE = AUTH_COOKIE_SAMESITE

# ---------------------------------------------------------------------------
# django-axes (bloqueo tras intentos fallidos de login)
# ---------------------------------------------------------------------------
# MFA (TOTP) obligatorio para todos los roles en el login.
MFA_REQUIRED = env.bool("MFA_REQUIRED", default=True)

AXES_FAILURE_LIMIT = env.int("AXES_FAILURE_LIMIT", default=5)
AXES_COOLOFF_TIME = env.int("AXES_COOLOFF_TIME_HOURS", default=1)
# Lockout por la COMBINACIÓN (username + ip_address), no por username solo:
# con ["username"] cualquier atacante no autenticado que conozca un username
# válido puede bloquear esa cuenta 1h enviando 5 intentos fallidos desde
# cualquier IP (DoS dirigido). Con [["username", "ip_address"]] el bloqueo
# solo aplica a ese par específico, así que un atacante no puede tumbar la
# cuenta de otra persona sin operar desde su misma IP.
AXES_LOCKOUT_PARAMETERS = [["username", "ip_address"]]
AXES_RESET_ON_SUCCESS = True
