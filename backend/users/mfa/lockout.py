"""Bloqueo temporal tras demasiados códigos fallidos."""
from django.core.cache import cache

OTP_MAX_FAILURES = 5
OTP_LOCK_SECONDS = 15 * 60


def _fail_key(user) -> str:
    return f"mfa_fail:{user.pk}"


def is_locked(user) -> bool:
    return cache.get(_fail_key(user), 0) >= OTP_MAX_FAILURES


def record_failure(user) -> None:
    key = _fail_key(user)
    cache.set(key, cache.get(key, 0) + 1, OTP_LOCK_SECONDS)


def clear_failures(user) -> None:
    cache.delete(_fail_key(user))
