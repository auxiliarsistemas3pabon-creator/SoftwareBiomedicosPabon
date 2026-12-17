from decimal import Decimal

import pytest
from rest_framework import serializers as drf

from workorders.models import WorkOrderSparePart
from workorders.serializers import WorkOrderSparePartSerializer

pytestmark = pytest.mark.django_db


class TestSparePartSerializer:
    def test_validaciones(self):
        s = WorkOrderSparePartSerializer()
        with pytest.raises(drf.ValidationError):
            s.validate_quantity(0)
        with pytest.raises(drf.ValidationError):
            s.validate_unit_cost(Decimal("-1"))
        assert s.validate_quantity(None) is None
        assert s.validate_unit_cost(None) is None
        assert s.validate_quantity(3) == 3

    def test_update_recalcula_total(self, wo):
        sp = WorkOrderSparePart.objects.create(
            work_order=wo, name="P", reference="R", quantity=1, unit_cost=Decimal("10"), total_cost=Decimal("10"),
        )
        s = WorkOrderSparePartSerializer(instance=sp, data={"quantity": 4}, partial=True)
        assert s.is_valid(), s.errors
        out = s.save()
        assert out.total_cost == Decimal("40")
