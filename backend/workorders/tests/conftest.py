import pytest
from django.utils import timezone
from rest_framework.test import APIClient

from equipment.models import EquipmentWorkOrder
from equipment.tests.factories import EquipmentFactory
from users.tests.factories import AdminFactory


@pytest.fixture
def auth_client(db):
    client = APIClient()
    client.force_authenticate(user=AdminFactory())
    return client


@pytest.fixture
def wo(db):
    eq = EquipmentFactory()
    return EquipmentWorkOrder.objects.create(
        equipment=eq, number="OT-G1", service_type="CORRECTIVE",
        start_date=timezone.now(), description="x",
    )
