from django.conf import settings

from rest_framework_simplejwt.authentication import JWTAuthentication

from .csrf_authentication import enforce_csrf
from .methods import SAFE_METHODS

class CookieJWTAuthentication(JWTAuthentication):
    """JWT vía header `Authorization: Bearer <token>` (comportamiento
    estándar, usado por la app móvil) o, si no hay header, vía la cookie
    httpOnly `access_token` (usada por el frontend web para que un XSS no
    pueda leer el token desde `localStorage`)."""

    def authenticate(self,request):
        header = self.get_header(request)
        if header is not None:
            raw_token = self.get_raw_token(header)
        else:
            raw_token = request.COOKIES.get(settings.AUTH_COOKIE_ACCESS_NAME)

        if raw_token is None:
            return None

        # La cookie llega como str; el header Authorization ya es bytes.
        # PyJWT trata ambos igual (codifica str a utf-8 antes de validar).
        if isinstance(raw_token,str):
            raw_token = raw_token.encode()
        validated_token = self.get_validated_token(raw_token)

        if header is None and request.method not in SAFE_METHODS:
            enforce_csrf(request)

        return self.get_user(validated_token), validated_token

        

