import pytest
from django.core.cache import cache
from rest_framework.test import APIRequestFactory

from common.views import CookieTokenObtainPairView, ThrottledTokenObtainPairView
from users import mfa
from users.models import TrustedDevice, User

pytestmark = pytest.mark.django_db
PASSWORD = "testpass123"


@pytest.fixture(autouse=True)
def _environment(settings):
    settings.CACHES = {"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}}
    settings.MFA_REQUIRED = True
    cache.clear()


@pytest.fixture
def user():
    return User.objects.create_user(
        "ana", email="ana@example.com", password=PASSWORD, first_name="Ana", last_name="A"
    )


def login(view=ThrottledTokenObtainPairView, username="ana", otp=None, cookies=None):
    data = {"username": username, "password": PASSWORD}
    if otp:
        data["otp"] = otp
    request = APIRequestFactory().post("/x/", data, format="json")
    request.COOKIES.update(cookies or {})
    return view.as_view()(request)


def enable_mfa(user):
    user.totp_secret = mfa.generate_secret()
    user.mfa_enabled = True
    user.save()


def test_unknown_user_is_rejected(user):
    response = login(username="nadie")
    assert response.status_code == 401
    assert response.data["code"] == "user_not_found"


def test_without_mfa_requirement_returns_tokens(user, settings):
    settings.MFA_REQUIRED = False
    response = login()
    assert response.status_code == 200 and {"access", "refresh"} <= set(response.data)


def test_first_login_asks_to_set_up_mfa(user):
    response = login()
    user.refresh_from_db()
    assert response.status_code == 401
    assert response.data["code"] == "mfa_setup_required"
    assert response.data["secret"] == user.totp_secret
    assert "access" not in response.data


def test_setup_with_valid_code_enables_mfa(user):
    login()
    user.refresh_from_db()
    response = login(otp=mfa.totp_now(user.totp_secret))
    user.refresh_from_db()
    assert response.status_code == 200 and user.mfa_enabled


def test_enabled_user_must_send_code_without_leaking_secret(user):
    enable_mfa(user)
    response = login()
    assert response.data["code"] == "mfa_required"
    assert "secret" not in response.data and "access" not in response.data


def test_enabled_user_with_valid_code_gets_tokens(user):
    enable_mfa(user)
    response = login(otp=mfa.totp_now(user.totp_secret))
    assert response.status_code == 200 and "access" in response.data


def test_wrong_code_is_rejected(user):
    enable_mfa(user)
    wrong = "000000" if mfa.totp_now(user.totp_secret) != "000000" else "111111"
    assert login(otp=wrong).data["code"] == "mfa_invalid"


def test_locked_after_too_many_failures_even_with_valid_code(user):
    enable_mfa(user)
    for _ in range(mfa.OTP_MAX_FAILURES):
        mfa.record_failure(user)
    response = login(otp=mfa.totp_now(user.totp_secret))
    assert response.status_code == 429 and "access" not in response.data


def test_web_login_uses_cookies_and_remembers_device(user, settings):
    enable_mfa(user)
    response = login(CookieTokenObtainPairView, otp=mfa.totp_now(user.totp_secret))
    assert response.status_code == 200
    assert "access" not in response.data and "refresh" not in response.data
    assert settings.AUTH_COOKIE_ACCESS_NAME in response.cookies
    assert TrustedDevice.objects.filter(user=user).count() == 1

    device = response.cookies[mfa.DEVICE_COOKIE_NAME].value
    again = login(CookieTokenObtainPairView, cookies={mfa.DEVICE_COOKIE_NAME: device})
    assert again.status_code == 200
