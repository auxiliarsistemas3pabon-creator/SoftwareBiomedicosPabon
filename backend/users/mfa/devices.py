"""Dispositivos de confianza: solo se guarda el hash del token."""
import hashlib
import secrets

from django.utils import timezone

from ..models import TrustedDevice

DEVICE_COOKIE_NAME = "device_token"
DEVICE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def find_trusted_device(user, token: str | None) -> TrustedDevice | None:
    if not token:
        return None
    dev = TrustedDevice.objects.filter(user=user, token_hash=hash_token(token), revoked=False).first()
    if dev:
        dev.last_used_at = timezone.now()
        dev.save(update_fields=["last_used_at"])
    return dev


def register_device(user, request) -> str:
    token = secrets.token_urlsafe(32)
    TrustedDevice.objects.create(
        user=user,
        token_hash=hash_token(token),
        user_agent=request.META.get("HTTP_USER_AGENT", "")[:300],
        ip_address=request.META.get("REMOTE_ADDR") or None,
    )
    return token
