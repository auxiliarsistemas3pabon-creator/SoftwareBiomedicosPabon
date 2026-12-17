import pytest
from django.http import HttpResponse
from django.test import RequestFactory

from common.middleware import PERMISSIONS_POLICY, SecurityHeadersMiddleware


def respond(path, response=None):
    middleware = SecurityHeadersMiddleware(lambda request: response or HttpResponse())
    return middleware(RequestFactory().get(path))


def test_permissions_policy_is_a_plain_string():
    assert isinstance(PERMISSIONS_POLICY, str)
    assert "microphone=()" in PERMISSIONS_POLICY


def test_adds_security_headers():
    response = respond("/")
    assert response["Permissions-Policy"] == PERMISSIONS_POLICY
    assert response["Referrer-Policy"] == "same-origin"
    assert response["Cross-Origin-Opener-Policy"] == "same-origin"


def test_api_responses_are_not_cached():
    response = respond("/api/v1/equipos/")
    assert response["Cache-Control"] == "no-store, max-age=0"
    assert response["Pragma"] == "no-cache"


@pytest.mark.parametrize("path", ["/", "/api/docs/", "/api/redoc/", "/api/schema/"])
def test_docs_and_non_api_paths_keep_cache(path):
    assert "Cache-Control" not in respond(path)


def test_does_not_override_existing_header():
    original = HttpResponse()
    original["Referrer-Policy"] = "no-referrer"
    assert respond("/", original)["Referrer-Policy"] == "no-referrer"
