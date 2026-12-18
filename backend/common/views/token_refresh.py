from typing import Any, cast

from django.conf import settings
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer

from ..authentication.csrf_authentication import enforce_csrf
from .cookies import _delete_auth_cookies, _set_auth_cookies


class CookieTokenRefreshView(APIView):
    """Renueva el access token leyendo el refresh token desde la cookie
    httpOnly en vez de exigirlo en el body: el JS del frontend nunca llega
    a ver ninguno de los dos tokens.

    Solo para el frontend web (`/auth/token/cookie/refresh/`); la app móvil
    sigue usando el `TokenRefreshView` estándar en `/auth/token/refresh/`,
    que lee el refresh token del body como siempre.
    """

    permission_classes = ()
    authentication_classes = ()

    def post(self,request,*args,**kwargs):
        enforce_csrf(request)

        refresh = request.COOKIES.get(settings.AUTH_COOKIE_REFRESH_NAME)
        if not refresh:
            return Response({"detail":"No hay refresh token."},status=401)

        serializer = TokenRefreshSerializer(data={"refresh":refresh})
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError:
            response = Response({"detail":"Refresh token inválido o expirado."},status=401)
            _delete_auth_cookies(response)
            return response

        data = cast(dict[str,Any],serializer.validated_data)
        response = Response({})
        _set_auth_cookies(response,access=data.get("access"),refresh=data.get("refresh"))
        return response
