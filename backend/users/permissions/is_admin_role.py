from django.utils.translation import gettext_lazy as _
from rest_framework import permissions

from ..models.role import UserRole
from ..models.user import User


class IsAdminRole(permissions.BasePermission):
    """Permite el acceso a usuarios con rol superadmin o admin."""

    message = _("No tienes permisos para esta acción.")

    def has_permission(self, request, view) -> bool:
        u = request.user
        return bool(
            isinstance(u, User)
            and u.is_authenticated
            and u.role in {UserRole.SUPERADMIN, UserRole.ADMIN}
        )

    def has_object_permission(self, request, view, obj) -> bool:
        return self.has_permission(request, view)
