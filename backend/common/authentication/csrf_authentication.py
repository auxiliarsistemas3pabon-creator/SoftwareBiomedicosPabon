from django.http import HttpResponse, HttpRequest
from rest_framework import exceptions
from rest_framework.authentication import CSRFCheck


from .methods import SAFE_METHODS

def enforce_csrf(request) -> None:
    """Corre la misma validación CSRF que usa `SessionAuthentication` de DRF.

    Solo debe invocarse cuando el token de acceso viaja en una cookie: en
    ese escenario el navegador la adjunta automáticamente a cualquier
    request (incluidos los originados desde otro sitio), así que hace falta
    el doble-submit de CSRF. Cuando el token viaja en el header
    `Authorization` (apps móviles, clientes API) no aplica: el atacante no
    puede forzar a un navegador a mandar ese header.
    """
    # process_view solo mira callback.csrf_exempt (getattr) y no llama a
    # get_response ni al callback. Una vista sin csrf_exempt equivale a None.
    def _csrf_unused(request:HttpRequest) -> HttpResponse:
        return HttpResponse()

    check = CSRFCheck(_csrf_unused)
    check.process_request(request)
    reason = check.process_view(request,_csrf_unused,(),{})
    if reason:
        raise exceptions.PermissionDenied(f"CSRF Failed: {reason}")
