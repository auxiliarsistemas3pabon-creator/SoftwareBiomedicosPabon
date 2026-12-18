from django.conf import settings
from rest_framework.response import Response


def _cookie_kwargs(max_age:int) -> dict:
    return {
        "max_age":max_age,
        "httponly":True,
        "secure": settings.AUTH_COOKIE_SECURE,
        "samesite":settings.AUTH_COOKIE_SAMESITE,
        "path":"/",
    }

def _set_auth_cookies(response:Response,*,access:str | None = None, refresh:str | None = None) -> None:
    if access is not None:
        lifetime = int(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds())
        response.set_cookie(settings.AUTH_COOKIE_ACCESS_NAME,access,**_cookie_kwargs(lifetime))
    if refresh is not None:
        lifetime = int(settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds())
        response.set_cookie(settings.AUTH_COOKIE_REFRESH_NAME,refresh,**_cookie_kwargs(lifetime))


def _delete_auth_cookies(response:Response) -> None:
    response.delete_cookie(settings.AUTH_COOKIE_ACCESS_NAME,path="/")
    response.delete_cookie(settings.AUTH_COOKIE_REFRESH_NAME,path="/")
