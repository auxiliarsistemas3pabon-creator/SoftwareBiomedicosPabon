from typing import TYPE_CHECKING

from django.db import models
from django.utils.translation import gettext_lazy as _

from .equipment import Equipment
from .work_order_status import WorkOrderStatus
from .work_order_type import WorkOrderType


class EquipmentWorkOrder(models.Model):
    if TYPE_CHECKING:
        id: int
        equipment_id: int
        technician_id: int | None
        schedule_id: int | None
        maintenance_record_id: int | None

    equipment = models.ForeignKey(
        Equipment,
        on_delete=models.CASCADE,
        related_name="work_orders",
    )

    number = models.CharField(
        max_length=50,
        unique=True,
        db_index=True
    )

    service_type = models.CharField(
        max_length=20,
        choices=WorkOrderType.choices,
    )

    start_date = models.DateTimeField()

    end_date = models.DateTimeField(
        null=True,
        blank=True,
    )

    description = models.TextField()

    technician = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    # Origen de la orden: se crea sola cuando la gestión asigna un responsable
    # a una solicitud (schedule) o registra un mantenimiento con responsable
    # (maintenance_record). Solo uno de los dos está poblado.
    schedule = models.OneToOneField(
        "scheduling.MaintenanceSchedule",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="work_order",
        verbose_name=_("Solicitud de origen"),
    )
    maintenance_record = models.OneToOneField(
        "maintenance.MaintenanceRecord",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="work_order",
        verbose_name=_("Mantenimiento de origen"),
    )

    status = models.CharField(
        max_length=20,
        choices=WorkOrderStatus.choices,
        default=WorkOrderStatus.PENDING,
    )
    # La columna ya existía en Postgres (NOT NULL, sin default) sin este campo
    # en el modelo: al crear una OT desde un mantenimiento Django no la enviaba
    # y el INSERT fallaba. Default "" para órdenes nuevas / no canceladas.
    cancel_reason = models.TextField(
        _("Motivo de cancelación"),
        blank=True,
        default="",
    )

    report = models.FileField(
        upload_to="equipment/orders/",
        blank=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    class Meta:
        ordering = ["-start_date"]

    def __str__(self):

        return self.number
