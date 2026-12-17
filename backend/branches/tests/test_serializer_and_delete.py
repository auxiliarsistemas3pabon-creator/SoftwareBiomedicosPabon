import pytest
from django.urls import reverse
from rest_framework import serializers as drf

from branches.serializers import BranchSerializer
from branches.tests.factories import BranchFactory
from equipment.tests.factories import EquipmentFactory

pytestmark = pytest.mark.django_db


class TestBranches:
    def test_nombre_vacio_y_email_nulo(self):
        s = BranchSerializer()
        with pytest.raises(drf.ValidationError):
            s.validate_name("   ")
        assert s.validate_email(None) is None

    def test_eliminar_sede_con_equipos_devuelve_409(self, auth_client):
        branch = BranchFactory()
        EquipmentFactory(branch=branch)
        r = auth_client.delete(reverse("branches:branch-detail", args=[branch.pk]))
        assert r.status_code == 409
