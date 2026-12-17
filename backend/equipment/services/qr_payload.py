from django.conf import settings

from ..models import Equipment


def build_qr_payload(equipment: Equipment) -> str:
    base = settings.FRONTEND_BASE_URL.rstrip("/")
    return f"{base}/admin/equipos/{equipment.id}"
