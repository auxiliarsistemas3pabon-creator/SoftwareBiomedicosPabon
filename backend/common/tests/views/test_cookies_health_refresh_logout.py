from unittest import mock

import pytest
from rest_framework.response import Response
from rest_framework.test import APIRequestFactory
from rest_framework_simplejwt.exceptions import TokenError

from common.views import CookieTokenLogoutView, CookieTokenRefreshView, HealthView
from common.views import health, token_logout, token_refresh
from common.views.cookies import _cookie_kwargs, _delete_auth_cookies, _set_auth_cookies

factory = APIRequestFactory()


def test_cookie_options(settings):
    options = _cookie_kwargs(60)
    assert options["httponly"] is True and options["path"] == "/" and options["max_age"] == 60
    assert options["samesite"] == settings.AUTH_COOKIE_SAMESITE


def test_each_cookie_uses_its_own_lifetime(settings):
    response = Response()
    _set_auth_cookies(response, access="a", refresh="r")
    access = response.cookies[settings.AUTH_COOKIE_ACCESS_NAME]
    refresh = response.cookies[settings.AUTH_COOKIE_REFRESH_NAME]
    assert access["max-age"] == int(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds())
    assert refresh["max-age"] == int(settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds())


def test_missing_tokens_set_no_cookies():
    response = Response()
    _set_auth_cookies(response)
    assert not response.cookies


def test_delete_cookies_expires_both(settings):
    response = Response()
    _delete_auth_cookies(response)
    assert response.cookies[settings.AUTH_COOKIE_ACCESS_NAME]["max-age"] == 0
    assert response.cookies[settings.AUTH_COOKIE_REFRESH_NAME]["max-age"] == 0


def run_health(database_error=None, redis_error=None):
    with mock.patch("django.db.connection.ensure_connection", side_effect=database_error), \
         mock.patch("redis.Redis.from_url") as from_url:
        from_url.return_value.ping.side_effect = redis_error
        return HealthView.as_view()(factory.get("/health/"))


def test_health_ok():
    response = run_health()
    assert response.status_code == 200
    assert response.data == {"status": "ok", "checks": {"database": "ok", "redis": "ok"}}


@pytest.mark.parametrize(("failing", "key"), [("database_error", "database"), ("redis_error", "redis")])
def test_health_degraded(failing, key):
    response = run_health(**{failing: Exception("caido")})
    assert response.status_code == 503
    assert response.data["checks"][key] == "caido"


def post(view, settings, refresh=None):
    request = factory.post("/x/")
    if refresh:
        request.COOKIES[settings.AUTH_COOKIE_REFRESH_NAME] = refresh
    return view.as_view()(request)


@pytest.fixture
def no_csrf(monkeypatch):
    monkeypatch.setattr(token_refresh, "enforce_csrf", lambda request: None)
    monkeypatch.setattr(token_logout, "enforce_csrf", lambda request: None)


def test_refresh_without_cookie(settings, no_csrf):
    assert post(CookieTokenRefreshView, settings).status_code == 401


def test_refresh_sets_new_cookies(settings, no_csrf):
    with mock.patch.object(token_refresh, "TokenRefreshSerializer") as serializer:
        serializer.return_value.validated_data = {"access": "nuevo", "refresh": "otro"}
        response = post(CookieTokenRefreshView, settings, refresh="viejo")
    assert response.status_code == 200 and response.data == {}
    assert response.cookies[settings.AUTH_COOKIE_ACCESS_NAME].value == "nuevo"


def test_refresh_with_bad_token_clears_cookies(settings, no_csrf):
    with mock.patch.object(token_refresh, "TokenRefreshSerializer") as serializer:
        serializer.return_value.is_valid.side_effect = TokenError("malo")
        response = post(CookieTokenRefreshView, settings, refresh="viejo")
    assert response.status_code == 401
    assert response.cookies[settings.AUTH_COOKIE_ACCESS_NAME]["max-age"] == 0


def test_refresh_and_logout_require_csrf(settings):
    for view in (CookieTokenRefreshView, CookieTokenLogoutView):
        request = factory.post("/x/")
        request._dont_enforce_csrf_checks = False
        assert view.as_view()(request).status_code == 403


def test_logout_blacklists_and_clears_cookies(settings, no_csrf):
    with mock.patch.object(token_logout, "RefreshToken") as token:
        response = post(CookieTokenLogoutView, settings, refresh="abc")
    token.assert_called_once_with("abc")
    token.return_value.blacklist.assert_called_once()
    assert response.status_code == 204
    assert response.cookies[settings.AUTH_COOKIE_REFRESH_NAME]["max-age"] == 0
