import logging 

from typing import TYPE_CHECKING,Any,cast

from django.conf import settings
from django.contrib.auth import get_user_model
from django.middleware.csrf import get_token

from rest_framework.throttling import ScopedRateThrottle
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView


from .cookies import _cookie_kwargs,_set_auth_cookies

if TYPE_CHECKING:
    from users.models.user import User as UserModel

security_logger = logging.getLogger("security")

class ThrottledTokenObtainPairView(TokenObtainPairView):
    """Login JWT estándar (tokens en el body) con rate limiting propio
    (scope "login") además del bloqueo por intentos fallidos que aplica
    django-axes.

    Usado por clientes que no manejan cookies del navegador (la app móvil,
    Postman, scripts). El frontend web usa `CookieTokenObtainPairView` en
    su lugar — ver esa clase para el porqué de la separación.
    """

    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = "login"

    def post(self,request,*args,**kwargs):
        """Rechaza de entrada a quien no está registrado en el sistema.

        Los usuarios registrados siempre pueden volver a entrar (incluida una
        ventana privada o tras expirar la sesión); un externo que prueba
        nombres de usuario inexistentes recibe 'Acceso no autorizado' y queda
        registrado como intento no autorizado.
        """
        User = get_user_model()
        field = User.USERNAME_FIELD
        identifier = cast(Any, request.data).get(field) if hasattr(request.data,"get") else None
        if not isinstance(identifier,str) or not identifier.strip() or not (
            User.objects.filter(**{f"{field}__iexact":identifier.strip()}).exists()
        ): 
            ip = request.META.get("REMOTE_ADDR","?") 
            security_logger.warning(
                "Permiso no autorizado: intento de acceso de usuario no registrado (ip=%s)",ip
            )
            return Response(
                {"detail":"Acceso no autorizado","code":"user_not_found"},status=401
            )
        response = super().post(request,*args,**kwargs)
        if response.status_code != 200 or not settings.MFA_REQUIRED:
            return response
        return self._apply_mfa(request,response,identifier.strip())

    # True solo en el login web: allí el dispositivo se recuerda con una cookie.
    remember_device = False

    def _apply_mfa(self,request,response,identifier):
        """MFA obligatorio para todos los roles. Un dispositivo registrado entra
        con usuario+clave; uno nuevo (incógnito, otro navegador) exige además un
        código TOTP, y al superarlo queda registrado."""
        from users import mfa

        User = get_user_model()
        user = cast(
            "UserModel | None",
            User.objects.filter(**{User.USERNAME_FIELD:identifier}).first(),
        )
        if user is None:  # no debería ocurrir: la clave ya fue validada
            return Response({"detail":"Acceso no autorizado","code":"user_not_found"},status=401)

        if self.remember_device and user.mfa_enabled and mfa.find_trusted_device(
            user,request.COOKIES.get(mfa.DEVICE_COOKIE_NAME)
        ):
            return response

        if mfa.is_locked(user):
            security_logger.warning("Permiso no autorizado: MFA bloqueado (user=%s)",user.pk)
            return Response(
                {"detail":"Demasiados intentos. Intenta de nuevo en unos minutos.","code":"mfa_locked"},
                status=429,
            )

        otp = request.data.get("otp")
        if not user.mfa_enabled:
            if not user.totp_secret:
                user.totp_secret = mfa.generate_secret()
                user.save(update_fields=["totp_secret"])
            if not otp:
                return Response(
                    {
                        "detail":"Configura la autenticación de dos pasos.",
                        "code":"mfa_setup_required",
                        "secret":user.totp_secret,
                        "otpauth_uri":mfa.provisioning_uri(user,user.totp_secret),
                    },
                    status=401,
                )
        elif not otp:
            return Response(
                {
                    "detail":"Ingresa tu código de verificación.",
                    "code":"mfa_required",
                    "otpauth_uri":mfa.provisioning_uri(user,user.totp_secret),
                },
                status=401,
            )

        if not mfa.verify_totp(user.totp_secret,otp):
            mfa.record_failure(user)
            security_logger.warning("Permiso no autorizado: código MFA inválido (user=%s)",user.pk)
            return Response({"detail":"Código inválido.","code":"mfa_invalid"},status=401)

        mfa.clear_failures(user)
        if not user.mfa_enabled:
            user.mfa_enabled = True
            user.save(update_fields=["mfa_enabled"])
        if self.remember_device:
            token = mfa.register_device(user,request)
            response.set_cookie(
                mfa.DEVICE_COOKIE_NAME, token, **_cookie_kwargs(mfa.DEVICE_COOKIE_MAX_AGE)
            )
        return response


class CookieTokenObtainPairView(ThrottledTokenObtainPairView):
    """Como `ThrottledTokenObtainPairView`, pero para el frontend web: los
    tokens emitidos se entregan como cookies httpOnly en vez de en el body,
    para que un XSS no pueda robarlos de `localStorage`.

    Vive en una URL propia (`/auth/token/cookie/`) en vez de compartir
    `/auth/token/` con los clientes que sí esperan el body: mezclar ambos
    comportamientos en el mismo endpoint rompía silenciosamente el login de
    la app móvil (recibía `{}` en vez de `{access, refresh}`).
    """

    remember_device = True

    def finalize_response(self,request,response,*args,**kwargs):
        response = cast(Response,super().finalize_response(request,response,*args,**kwargs))
        if response.status_code == 200 and isinstance(response.data,dict):
            access = response.data.pop("access",None)
            refresh = response.data.pop("refresh",None)
            _set_auth_cookies(response,access=access,refresh=refresh)
            # Asegura que la cookie `csrftoken` (legible por JS) quede
            # seteada para que el frontend pueda mandarla de vuelta como
            # header `X-CSRFToken` en los siguientes requests.
            get_token(request)
        return response


