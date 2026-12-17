from typing import TYPE_CHECKING

from django.utils.translation import gettext_lazy as _
from rest_framework import viewsets
from rest_framework.exceptions import PermissionDenied, ValidationError

from equipment.models import WorkOrderStatus
from users.models import UserRole


_FIELD_ROLES = (UserRole.TECNICO,UserRole.INGENIERO)


if TYPE_CHECKING:
    _ChildMixinBase = viewsets.ModelViewSet
else:
    _ChildMixinBase = object  # la clase real ya hereda ModelViewSet en el MRO del viewset


def _only_own_work_orders(user) -> bool:
    return bool(
        user and user.is_authenticated and getattr(user,"role",None) in _FIELD_ROLES
    )


class _WorkOrderChildScopedMixin(_ChildMixinBase):
    def get_queryset(self):
        qs = super().get_queryset()
        if _only_own_work_orders(self.request.user):
            qs = qs.filter(work_order__technician=self.request.user)
        return qs

    def _ensure_work_order_open(self,work_order) -> None:
        if work_order is not None and work_order.status == WorkOrderStatus.FINISHED:
            raise ValidationError(
                {
                    "detail":_(
                        "La orden está terminada; el detalle es solo histórico."
                    )
                }
            )

    def perform_create(self,serializer):
        user = self.request.user
        work_order = serializer.validated_data.get("work_order")
        if (
            _only_own_work_orders(user)
            and work_order is not None
            and work_order.technician_id != user.pk
        ):
            raise PermissionDenied(
                _("Solo puedes editar los últimos elementos de tus propias órdenes de trabajo.")
            )
        self._ensure_work_order_open(work_order)
        serializer.save()

    def perform_update(self,serializer):
        instance = serializer.instance
        assert instance is not None
        self._ensure_work_order_open(instance.work_order)
        serializer.save()

    def perform_destroy(self,instance):
        self._ensure_work_order_open(instance.work_order)
        instance.delete()
