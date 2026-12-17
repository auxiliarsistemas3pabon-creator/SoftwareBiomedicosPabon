from decimal import ROUND_HALF_UP, Decimal

_SECONDS_PER_HOUR = Decimal(3600)
_QUANT = Decimal("0.01")


def average_hours(seconds: list[Decimal]) -> Decimal | None:
    """Promedio en horas (2 decimales) de duraciones en segundos.

    ``None`` si la lista está vacía.
    """
    if not seconds:
        return None
    average = sum(seconds, Decimal(0)) / len(seconds)
    return (average / _SECONDS_PER_HOUR).quantize(_QUANT, rounding=ROUND_HALF_UP)
