from types import SimpleNamespace

import pytest
from rest_framework import exceptions

from common.authentication import cookie_authentication
from common.authentication.cookie_authentication import CookieJWTAuthentication

USER = object()
VALIDATED = object()


@pytest.fixture
def auth(monkeypatch):
    """Autenticador con la validación JWT y la carga del usuario simuladas.

    Así se prueba solo la lógica propia (header vs cookie y CSRF), sin base
    de datos ni tokens reales.
    """
    instance = CookieJWTAuthentication()
    instance.seen_raw_tokens = []

    def fake_get_validated_token(raw_token):
        instance.seen_raw_tokens.append(raw_token)
        return VALIDATED

    monkeypatch.setattr(instance, "get_validated_token", fake_get_validated_token)
    monkeypatch.setattr(instance, "get_user", lambda validated: USER)
    return instance


@pytest.fixture
def csrf_spy(monkeypatch):
    calls = []
    monkeypatch.setattr(cookie_authentication, "enforce_csrf", lambda request: calls.append(request))
    return calls


def make_request(method="GET", header=None, cookie=None):
    meta = {}
    if header is not None:
        meta["HTTP_AUTHORIZATION"] = header
    cookies = {}
    if cookie is not None:
        cookies["access_token"] = cookie
    return SimpleNamespace(META=meta, COOKIES=cookies, method=method)


# ------------------------------------------------------------ sin token


def test_no_header_and_no_cookie_returns_none(auth, csrf_spy):
    assert auth.authenticate(make_request()) is None
    assert csrf_spy == []


def test_non_bearer_header_returns_none(auth, csrf_spy):
    assert auth.authenticate(make_request(header="Basic abc")) is None


# --------------------------------------------------------------- header


def test_bearer_header_authenticates(auth, csrf_spy):
    result = auth.authenticate(make_request(header="Bearer tok123"))
    assert result == (USER, VALIDATED)
    assert auth.seen_raw_tokens == [b"tok123"]


@pytest.mark.parametrize("method", ["GET", "POST", "PUT", "PATCH", "DELETE"])
def test_header_auth_never_enforces_csrf(auth, csrf_spy, method):
    auth.authenticate(make_request(method=method, header="Bearer tok123"))
    assert csrf_spy == []


def test_header_takes_priority_over_cookie(auth, csrf_spy):
    auth.authenticate(make_request(header="Bearer del_header", cookie="de_cookie"))
    assert auth.seen_raw_tokens == [b"del_header"]


# --------------------------------------------------------------- cookie


def test_cookie_authenticates(auth, csrf_spy):
    result = auth.authenticate(make_request(cookie="cookie_tok"))
    assert result == (USER, VALIDATED)


def test_cookie_token_is_converted_to_bytes(auth, csrf_spy):
    auth.authenticate(make_request(cookie="cookie_tok"))
    assert auth.seen_raw_tokens == [b"cookie_tok"]


@pytest.mark.parametrize("method", ["GET", "HEAD", "OPTIONS", "TRACE"])
def test_cookie_with_safe_method_does_not_enforce_csrf(auth, csrf_spy, method):
    auth.authenticate(make_request(method=method, cookie="cookie_tok"))
    assert csrf_spy == []


@pytest.mark.parametrize("method", ["POST", "PUT", "PATCH", "DELETE"])
def test_cookie_with_mutating_method_enforces_csrf(auth, csrf_spy, method):
    request = make_request(method=method, cookie="cookie_tok")
    auth.authenticate(request)
    assert csrf_spy == [request]


def test_csrf_failure_blocks_authentication(auth, monkeypatch):
    def reject(request):
        raise exceptions.PermissionDenied("CSRF Failed: x")

    monkeypatch.setattr(cookie_authentication, "enforce_csrf", reject)
    with pytest.raises(exceptions.PermissionDenied):
        auth.authenticate(make_request(method="POST", cookie="cookie_tok"))


def test_invalid_token_propagates_error(auth, csrf_spy, monkeypatch):
    from rest_framework_simplejwt.exceptions import InvalidToken

    def invalid(raw_token):
        raise InvalidToken("malo")

    monkeypatch.setattr(auth, "get_validated_token", invalid)
    with pytest.raises(InvalidToken):
        auth.authenticate(make_request(cookie="cookie_tok"))


def test_uses_cookie_name_from_settings(auth, csrf_spy, settings):
    settings.AUTH_COOKIE_ACCESS_NAME = "otro_nombre"
    request = SimpleNamespace(
        META={}, COOKIES={"otro_nombre": "tok"}, method="GET"
    )
    assert auth.authenticate(request) == (USER, VALIDATED)
