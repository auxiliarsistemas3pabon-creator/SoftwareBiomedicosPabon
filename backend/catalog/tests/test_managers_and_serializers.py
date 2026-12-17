import pytest

from catalog.models import EquipmentModel
from catalog.serializers import BrandSerializer, EquipmentModelSerializer
from catalog.tests.factories import BrandFactory, EquipmentModelFactory

pytestmark = pytest.mark.django_db


class TestCatalog:
    def test_managers_active_inactive(self):
        a = EquipmentModelFactory(is_active=True)
        b = EquipmentModelFactory(is_active=False)
        assert list(EquipmentModel.objects.active()) == [a]
        assert list(EquipmentModel.objects.inactive()) == [b]
        assert a in EquipmentModel.objects.get_queryset().active()
        assert b in EquipmentModel.objects.get_queryset().inactive()

    def test_marca_duplicada_excluye_instancia_en_edicion(self):
        brand = BrandFactory(name="Philips")
        s = BrandSerializer(instance=brand, data={"name": "philips"}, partial=True)
        assert s.is_valid(), s.errors
        BrandFactory(name="Otra")
        s2 = BrandSerializer(instance=brand, data={"name": "otra"}, partial=True)
        assert not s2.is_valid()

    def test_modelo_duplicado_excluye_instancia_en_edicion(self):
        m = EquipmentModelFactory(name="X1")
        s = EquipmentModelSerializer(instance=m, data={"brand": m.brand_id, "name": "x1"}, partial=True)
        assert s.is_valid(), s.errors
