"""MFA por TOTP (RFC 6238) y registro de dispositivos, sin dependencias externas."""
from .devices import (
    DEVICE_COOKIE_MAX_AGE,
    DEVICE_COOKIE_NAME,
    find_trusted_device,
    hash_token,
    register_device,
)
from .lockout import OTP_LOCK_SECONDS, OTP_MAX_FAILURES, clear_failures, is_locked, record_failure
from .totp import ISSUER, generate_secret, provisioning_uri, totp_now, verify_totp

__all__ = [
    "DEVICE_COOKIE_MAX_AGE",
    "DEVICE_COOKIE_NAME",
    "ISSUER",
    "OTP_LOCK_SECONDS",
    "OTP_MAX_FAILURES",
    "clear_failures",
    "find_trusted_device",
    "generate_secret",
    "hash_token",
    "is_locked",
    "provisioning_uri",
    "record_failure",
    "register_device",
    "totp_now",
    "verify_totp",
]
