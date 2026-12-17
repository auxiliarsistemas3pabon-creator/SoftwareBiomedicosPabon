"""CSP, CORS y CSRF."""
import os

from .env import env

# ---------------------------------------------------------------------------
# Content-Security-Policy (django-csp)
# ---------------------------------------------------------------------------
CONTENT_SECURITY_POLICY = {
    "DIRECTIVES": {
        "default-src": ["'self'"],
        "img-src": ["'self'", "data:"],
        "style-src": ["'self'"],
        "script-src": ["'self'"],
        "frame-ancestors": ["'none'"],
        "object-src": ["'none'"],
    }
}

# ---------------------------------------------------------------------------
# CORS / CSRF (frontend web en otro puerto en dev: Vite :5173 → API :8000)
# ---------------------------------------------------------------------------
CORS_ALLOWED_ORIGINS = env("CORS_ALLOWED_ORIGINS")
CSRF_TRUSTED_ORIGINS = os.getenv(
    "CSRF_TRUSTED_ORIGINS",
    default=env("CORS_ALLOWED_ORIGINS"),
)
# Credenciales (cookies httpOnly) exigen un origen concreto, nunca '*'.
# En prod nginx unifica origen y esto no se usa; en dev Vite puede proxear
# /api o hablar directo a :8000 (login desde localhost:5173).
CORS_ALLOW_CREDENTIALS = True
