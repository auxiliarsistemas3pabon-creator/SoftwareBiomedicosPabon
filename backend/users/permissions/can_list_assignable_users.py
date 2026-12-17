from django.utils.translation import gettext_lazy as _
from rest_framework import permissions

from ..models.role import UserRole
from ..models.user import User


class CanListAssignableUsers(permissions.BasePermission):
    """GET de usuarios para armar el selector de responsable.

    Admin ve a todos. Coordinador e ingeniero solo necesitan el listado de
    ingenieros y usuarios operativos activos. El resto no lista.
    """

    message = _("No tienes permisos para esta acción.")

    _ALLOWED_PERMISSIONS = {
        UserRole.SUPERADMIN,
        UserRole.ADMIN,
        UserRole.COORDINADOR,
        UserRole.INGENIERO,
    }

    def has_permission(self, request, view) -> bool:
        u = request.user
        return bool(isinstance(u, User) and u.is_authenticated and u.role in self._ALLOWED_PERMISSIONS)
