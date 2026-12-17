import pytest
from django.middleware.csrf import _get_new_csrf_string, _mask_cipher_secret
from django.test import RequestFactory
from rest_framework import exceptions

from common.authentication.csrf_authentication import enforce_csrf


def build_request(method="POST", cookie=True, header=True, valid_header=True):
    """Request real de Django con (o sin) cookie y header CSRF."""
    secret = _get_new_csrf_string()
    token = _mask_cipher_secret(secret)

    factory = RequestFactory()
    extra = {}
    if header:
        extra["HTTP_X_CSRFTOKEN"] = token if valid_header else _mask_cipher_secret(
            _get_new_csrf_string()
        )
    if cookie:
        factory.cookies["csrftoken"] = secret

    return factory.generic(method, "/api/algo/", **extra)


def test_missing_csrf_cookie_is_rejected():
    request = build_request(cookie=False, header=False)
    with pytest.raises(exceptions.PermissionDenied) as exc:
        enforce_csrf(request)
    assert "CSRF Failed" in str(exc.value.detail)


def test_cookie_without_header_is_rejected():
    request = build_request(cookie=True, header=False)
    with pytest.raises(exceptions.PermissionDenied):
        enforce_csrf(request)


def test_header_not_matching_cookie_is_rejected():
    request = build_request(cookie=True, header=True, valid_header=False)
    with pytest.raises(exceptions.PermissionDenied):
        enforce_csrf(request)


def test_matching_cookie_and_header_passes():
    request = build_request(cookie=True, header=True)
    assert enforce_csrf(request) is None


@pytest.mark.parametrize("method", ["PUT", "PATCH", "DELETE"])
def test_other_mutating_methods_also_enforced(method):
    request = build_request(method=method, cookie=False, header=False)
    with pytest.raises(exceptions.PermissionDenied):
        enforce_csrf(request)
