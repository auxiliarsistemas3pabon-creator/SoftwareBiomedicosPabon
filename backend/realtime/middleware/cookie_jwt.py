"""Autenticación del handshake WebSocket vía la cookie httpOnly `access_token`.

El frontend web NO manda el JWT por query string (quedaría en logs de proxy e
historial del navegador); viaja en la cookie httpOnly `access_token`, que el
navegador adjunta al handshake por ser same-site. Este middleware la lee,
valida el JWT y deja el usuario en `scope["user"]`. La app móvil usa el header
`Authorization: Bearer` igual que en la API REST.
"""
from channels.auth import UserLazyObject
from channels.middleware import BaseMiddleware
from django.contrib.auth.models import AnonymousUser

from .token_extraction import _raw_token_from_scope
from .user_resolution import _user_from_token


class CookieJWTAuthMiddleware(BaseMiddleware):
    async def __call__(self, scope, receive, send):
        raw_token = _raw_token_from_scope(scope)
        resolved = await _user_from_token(raw_token) if raw_token else AnonymousUser()
        # El tipo del scope pide UserLazyObject. El consumer solo lee
        # is_authenticated, que el lazy object reenvía al usuario real.
        user = UserLazyObject()
        user._wrapped = resolved
        scope["user"] = user
        return await super().__call__(scope, receive, send)
