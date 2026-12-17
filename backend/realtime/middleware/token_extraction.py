"""Extrae el JWT crudo del scope ASGI (header Bearer o cookie)."""
from http.cookies import SimpleCookie

from django.conf import settings


def _raw_token_from_scope(scope) -> str | None:
    headers = dict(scope.get("headers") or [])

    auth = headers.get(b"authorization", b"").decode()
    if auth.lower().startswith("bearer "):
        return auth[7:].strip() or None

    cookie_header = headers.get(b"cookie", b"").decode()
    if not cookie_header:
        return None
    jar = SimpleCookie()
    jar.load(cookie_header)
    morsel = jar.get(settings.AUTH_COOKIE_ACCESS_NAME)
    return morsel.value if morsel else None
