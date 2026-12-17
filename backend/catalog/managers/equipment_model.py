from django.db import models


class EquipmentModelQuerySet(models.QuerySet):
    def active(self) -> "EquipmentModelQuerySet":
        return self.filter(is_active=True)

    def inactive(self) -> "EquipmentModelQuerySet":
        return self.filter(is_active=False)

    def for_brand(self, brand_id: int) -> "EquipmentModelQuerySet":
        return self.filter(brand_id=brand_id)

    def with_active_brand(self) -> "EquipmentModelQuerySet":
        return self.filter(brand__is_active=True)


class EquipmentModelManager(models.Manager.from_queryset(EquipmentModelQuerySet)):
    def get_queryset(self) -> EquipmentModelQuerySet:
        return EquipmentModelQuerySet(self.model, using=self._db).select_related("brand")

    def active(self) -> EquipmentModelQuerySet:
        return self.get_queryset().active()

    def inactive(self) -> EquipmentModelQuerySet:
        return self.get_queryset().inactive()

    def for_brand(self, brand_id: int) -> EquipmentModelQuerySet:
        return self.get_queryset().for_brand(brand_id)

    def with_active_brand(self) -> EquipmentModelQuerySet:
        return self.get_queryset().with_active_brand()
