from django.db import models


class BrandQuerySet(models.QuerySet):
    def active(self) -> "BrandQuerySet":
        return self.filter(is_active=True)

    def inactive(self) -> "BrandQuerySet":
        return self.filter(is_active=False)


class BrandManager(models.Manager.from_queryset(BrandQuerySet)):
    def get_queryset(self) -> BrandQuerySet:
        return BrandQuerySet(self.model, using=self._db)

    def active(self) -> BrandQuerySet:
        return self.get_queryset().active()

    def inactive(self) -> BrandQuerySet:
        return self.get_queryset().inactive()
