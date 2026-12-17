from django.utils.translation import gettext_lazy as _
from rest_framework import permissions


class IsSelf(permissions.BasePermission):
    """Permite el acceso solo si el objeto es el propio usuario autenticado."""

    message = _("No tienes permisos para esta acción.")

    def has_permission(self, request, view) -> bool:
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj) -> bool:
        return obj.pk == request.user.pk
