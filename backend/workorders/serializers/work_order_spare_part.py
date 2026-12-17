from typing import Any

from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from common.typing_meta import ModelSerializerMeta
from workorders.models import WorkOrderSparePart


class WorkOrderSparePartSerializer(serializers.ModelSerializer[WorkOrderSparePart]):
    # calcula el costo total: cantidad x costo unitario
    total_cost = serializers.DecimalField(
        max_digits=12,decimal_places=2,read_only=True
    )

    class Meta(ModelSerializerMeta):
        model: Any = WorkOrderSparePart
        fields = '__all__'
        read_only_fields = ['id','total_cost']

    def validate_quantity(self,value):
        if value is not None and value < 1:
            raise serializers.ValidationError(_("La cantidad debe ser al menos 1."))
        return value

    def validate_unit_cost(self,value):
        if value is not None and value < 0:
            raise serializers.ValidationError(_("El costo unitario no puede ser negativo."))
        return value

    def _apply_total(self,instance):
        instance.total_cost = (instance.quantity or 0) * (instance.unit_cost or 0)
        return instance

    def create(self,validated_data):
        instance = WorkOrderSparePart(**validated_data)
        self._apply_total(instance)
        instance.save()
        return instance

    def update(self,instance,validated_data):
        for k, v in validated_data.items():
            setattr(instance,k,v)
        self._apply_total(instance)
        instance.save()
        return instance
