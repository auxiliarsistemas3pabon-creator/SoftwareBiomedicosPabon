from types import SimpleNamespace

import pytest
from django.core.cache import cache

from users import mfa
from users.models import TrustedDevice

# Secreto del vector de prueba de RFC 6238 ("12345678901234567890" en base32).
RFC_SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"


@pytest.fixture(autouse=True)
def _local_cache(settings):
    settings.CACHES = {"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}}
    cache.clear()


@pytest.fixture
def frozen_time(monkeypatch):
    monkeypatch.setattr(mfa.totp.time, "time", lambda: 1_000_000.0)
    return 1_000_000.0


@pytest.mark.parametrize(("at", "code"), [(59, "287082"), (1111111109, "081804")])
def test_totp_matches_rfc_6238(at, code):
    assert mfa.totp_now(RFC_SECRET, at=at) == code


def test_generated_secrets_are_unique_and_usable():
    first, second = mfa.generate_secret(), mfa.generate_secret()
    assert first != second
    assert len(mfa.totp_now(first)) == 6


@pytest.mark.parametrize("offset", [-30, 0, 30])
def test_verify_accepts_one_step_window(frozen_time, offset):
    code = mfa.totp_now(RFC_SECRET, at=frozen_time + offset)
    assert mfa.verify_totp(RFC_SECRET, code) is True


def test_verify_rejects_code_outside_window(frozen_time):
    code = mfa.totp_now(RFC_SECRET, at=frozen_time + 300)
    assert mfa.verify_totp(RFC_SECRET, code) is False


def test_verify_tolerates_spaces(frozen_time):
    code = mfa.totp_now(RFC_SECRET)
    assert mfa.verify_totp(RFC_SECRET, f" {code[:3]} {code[3:]} ") is True


@pytest.mark.parametrize("code", ["", "12345", "1234567", "abcdef", None, 123456])
def test_verify_rejects_malformed_codes(code):
    assert mfa.verify_totp(RFC_SECRET, code) is False


def test_verify_rejects_empty_secret():
    assert mfa.verify_totp("", "123456") is False


def test_provisioning_uri():
    uri = mfa.provisioning_uri(SimpleNamespace(username="ana"), "ABC")
    assert uri.startswith("otpauth://totp/Biometricos%3Aana?")
    assert "secret=ABC" in uri and "digits=6" in uri and "period=30" in uri


@pytest.mark.django_db
def test_register_device_stores_only_the_hash(make_user):
    user = make_user()
    request = SimpleNamespace(META={"HTTP_USER_AGENT": "x" * 500, "REMOTE_ADDR": "10.0.0.1"})

    token = mfa.register_device(user, request)

    device = TrustedDevice.objects.get()
    assert device.token_hash == mfa.hash_token(token) != token
    assert len(device.user_agent) == 300
    assert device.ip_address == "10.0.0.1"


@pytest.mark.django_db
def test_find_trusted_device(make_user):
    user, other = make_user("ana"), make_user("eva")
    token = mfa.register_device(user, SimpleNamespace(META={}))

    assert mfa.find_trusted_device(user, token) is not None
    assert mfa.find_trusted_device(other, token) is None
    assert mfa.find_trusted_device(user, "otro") is None
    assert mfa.find_trusted_device(user, None) is None


@pytest.mark.django_db
def test_revoked_device_is_not_trusted(make_user):
    user = make_user()
    token = mfa.register_device(user, SimpleNamespace(META={}))
    TrustedDevice.objects.update(revoked=True)
    assert mfa.find_trusted_device(user, token) is None


def test_locks_after_max_failures_and_clears():
    user = SimpleNamespace(pk=1)
    for _ in range(mfa.OTP_MAX_FAILURES - 1):
        mfa.record_failure(user)
    assert mfa.is_locked(user) is False

    mfa.record_failure(user)
    assert mfa.is_locked(user) is True

    mfa.clear_failures(user)
    assert mfa.is_locked(user) is False
