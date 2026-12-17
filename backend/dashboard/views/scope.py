from __future__ import annotations

from django.db.models import Q

from users.models import UserRole


def _assignment_scope(user) -> Q | None:
    """Para el operativo (técnico), restringe métricas a lo asignado a él."""
    if getattr(user, "role", None) == UserRole.TECNICO:
        return Q(assigned_technician=user) | Q(assigned_engineer=user)
    return None
