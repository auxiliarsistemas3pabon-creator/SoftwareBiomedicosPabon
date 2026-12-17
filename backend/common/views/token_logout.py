from django.conf import settings

from rest_framework.response import Response
from rest_framework.views import APIView

from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .cookies import _delete_auth_cookies

from ..authentication.csrf_authentication import enforce_csrf


class CookieTokenLogoutView(APIView):
    """Invalida el refresh token (blacklist) y borra las cookies de sesión.

    Solo para el frontend web (`/auth/token/cookie/logout/`). La app móvil
    no tiene cookies que borrar; si en el futuro necesita invalidar su
    refresh token del lado del servidor, puede seguir usando el
    `TokenBlacklistView` estándar en `/auth/token/blacklist/`.
    """

    permission_classes = ()
    authentication_classes = ()

    def post(self,request,*args,**kwargs):
        enforce_csrf(request)


        refresh = request.COOKIES.get(settings.AUTH_COOKIE_REFRESH_NAME)
        if refresh:
            try:
                RefreshToken(refresh).blacklist()
            except TokenError:
                pass

        response = Response(status=204)
        _delete_auth_cookies(response)
        return response
