from rest_framework.filters import OrderingFilter


class StableOrderingFilter(OrderingFilter):
    """OrderingFilter con `pk` como desempate.

    Si el orden no es único (p. ej. varios equipos con el mismo nombre), la
    base de datos puede devolver los empates en distinto orden en cada página:
    unos registros salen repetidos y otros no aparecen.
    """

    def filter_queryset(self, request, queryset, view):
        queryset = super().filter_queryset(request, queryset, view)
        ordering = list(queryset.query.order_by or queryset.model._meta.ordering)
        if {"pk", "-pk", "id", "-id"}.intersection(ordering):
            return queryset
        return queryset.order_by(*ordering, "pk")
