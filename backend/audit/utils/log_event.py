from __future__ import annotations

from typing import Any

from ..models import AuditLog
from .client_ip import client_ip


def log_audit_event(
    actor,
    action:str,
    instance,
    *,
    request=None,
    changes: dict[str,Any] | None = None,
) -> AuditLog:
    """Registra una acción sensible (create/update/delete) sobre `instance`.

    Se llama con el estado de `instance` previo al borrado/actualización,
    ya que tras `instance.delete()` Django limpia el `pk` del objeto en memoria.
    """
    return AuditLog.objects.create(
        actor=actor if getattr(actor,"is_authenticated",False) else None,
        action=action,
        model_label=f"{instance._meta.app_label}.{instance._meta.model_name}",
        object_id=str(instance.pk),
        object_repr=str(instance)[:255],
        changes=changes or {},
        ip_address=client_ip(request)
    )
