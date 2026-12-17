from decimal import Decimal

import pytest
from django.urls import reverse

from workorders.models import WorkOrderSparePart

pytestmark = pytest.mark.django_db


class TestWorkOrderChildViews:
    def test_no_se_puede_borrar_detalle_de_orden_terminada(self, auth_client, wo):
        sp = WorkOrderSparePart.objects.create(
            work_order=wo, name="P", reference="R", quantity=1, unit_cost=Decimal("1"), total_cost=Decimal("1"),
        )
        wo.status = "FINISHED"
        wo.save()
        r = auth_client.delete(reverse("equipment:work-order-spare-part-detail", args=[sp.pk]))
        assert r.status_code == 400
        assert "terminada" in str(r.json())

    def test_si_la_orden_esta_abierta_se_borra(self, auth_client, wo):
        sp = WorkOrderSparePart.objects.create(
            work_order=wo, name="P", reference="R", quantity=1, unit_cost=Decimal("1"), total_cost=Decimal("1"),
        )
        r = auth_client.delete(reverse("equipment:work-order-spare-part-detail", args=[sp.pk]))
        assert r.status_code == 204
