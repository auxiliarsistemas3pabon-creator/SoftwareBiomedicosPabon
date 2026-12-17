# users/rules/roles.py
from __future__ import annotations

from typing import TYPE_CHECKING

from ..models.role import UserRole

if TYPE_CHECKING:
    from django.db.models import QuerySet

    from ..models import User


def is_superadmin(user) -> bool:
    """El usuario tiene rol superadministrador."""
    return getattr(user,"role",None) == UserRole.SUPERADMIN

def is_admin_or_superadmin(user) -> bool:
    """El usuario tiene rol de administración (admin o superadmin)."""
    return getattr(user,"role",None) in (UserRole.SUPERADMIN, UserRole.ADMIN)

def can_manage_user(actor, target:User) -> bool:
    """Solo un superadmin puede actuar sobre otro superadmin.

    Cubre editar, borrar, cambiar contraseña y resetear MFA.
    Devolver True NO da permiso por sí solo: solo indica que esta regla no bloquea.
    """
    return target.role != UserRole.SUPERADMIN or is_superadmin(actor)

def can_change_role(actor,target:User) -> bool:
    """Solo un superadmin puede cambiar el rol de un usuario existente."""
    return is_superadmin(actor)

def assignable_roles(actor) -> list[str]:
    """Roles que el actor puede asignar al crear un usuario."""
    if is_superadmin(actor):
        return list(UserRole.values)
    if is_admin_or_superadmin(actor):
        return [r for r in UserRole.values if r != UserRole.SUPERADMIN] 
    return []

def visible_users(actor,qs:QuerySet[User]) -> QuerySet[User]:
    """El admin no ve a los superadmins."""
    if is_superadmin(actor):
        return qs 
    return qs.exclude(role=UserRole.SUPERADMIN)


        
