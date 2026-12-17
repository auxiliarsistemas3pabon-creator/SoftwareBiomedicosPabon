from django.utils.translation import gettext_lazy as _
from rest_framework.permissions import BasePermission

from .actions import VIEW,EDIT,_STANDARD_ACTIONS
from .matrix_role import ROLE_MATRIX

def role_can(role: str | None, resource: str, action:str) -> bool:
    return action in ROLE_MATRIX.get(role or "", {}).get(resource,frozenset())

class HasRolePermission(BasePermission):
    """Autorización por rol × recurso × acción según ``ROLE_MATRIX``.

    El viewset declara ``permission_resource = "<recurso>"``. Las @action
    personalizadas cuentan como EDIT si mutan (POST/PUT/PATCH/DELETE) y como
    VIEW si son de solo lectura; se puede forzar VIEW listándolas en
    ``readonly_actions`` del viewset.
    """

    message = _("Tu rol no tiene permiso para realizar esta acción.")


    def has_permission(self,request,view) -> bool:
        user = request.user 
        if not (user and user.is_authenticated):
            return False

        resource = getattr(view,"permission_resource",None)
        if resource is None:
            # El viewset no optó por esta matriz (p. ej. users). No restringe.
            return True

        action = getattr(view,"action",None)
        action_name = action if isinstance(action,str) else None
        needed = _STANDARD_ACTIONS.get(action_name) if action_name is not None else None
        if needed is None:
            # @action custom o `metadata` (OPTIONS): read-only => VIEW, si no EDIT.
            readonly = request.method in ("GET","HEAD","OPTIONS") or (
                action_name in getattr(view,"readonly_actions",()) 
            )
            needed = VIEW if readonly else EDIT

        return role_can(getattr(user,"role",None),resource,needed)

        
