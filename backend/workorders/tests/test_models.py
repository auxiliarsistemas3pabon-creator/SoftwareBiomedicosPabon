import pytest

from workorders.models import (
    WorkOrderCost,
    WorkOrderEvidence,
    WorkOrderMeasurement,
    WorkOrderSignature,
    WorkOrderSparePart,
)

pytestmark = pytest.mark.django_db


class TestWorkOrderModelsStr:
    def test_representaciones(self, wo):
        sp = WorkOrderSparePart(work_order=wo, name="Fusible", quantity=2)
        assert str(sp).startswith("Fusible x2")
        assert str(WorkOrderMeasurement(work_order=wo, parameter="Voltaje")) == "Voltaje - OT-G1"
        ev = WorkOrderEvidence(work_order=wo, evidence_type="PHOTO")
        assert str(ev).endswith("- OT-G1")
        sig = WorkOrderSignature(work_order=wo, role="TECHNICIAN", signed_by="Ana")
        assert str(sig).endswith(": Ana")
        assert str(WorkOrderCost(work_order=wo)) == "Costos de OT-G1"
