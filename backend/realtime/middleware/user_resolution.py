"""Resuelve el usuario de Django a partir de un JWT crudo."""
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError

_jwt_auth = JWTAuthentication()


@database_sync_to_async
def _user_from_token(raw_token: str):
    try:
        validated = _jwt_auth.get_validated_token(raw_token.encode())
        return _jwt_auth.get_user(validated)
    except (InvalidToken, TokenError, KeyError):
        return AnonymousUser()
