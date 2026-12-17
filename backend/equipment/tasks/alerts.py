"""Correo de vencimiento de garantía."""
from django.conf import settings
from django.core.mail import send_mail


def _send_alert(equipment:dict) -> None:
    """
        Envia una notificacion cuando la fecha de garantia
        del equipo expiro

    """
    days_to_expiration = equipment['days_to_expiration']
    if days_to_expiration is None:
        return

    if days_to_expiration <= 30:
        print(f"Equipo {equipment["name"]} expira en {days_to_expiration} dias.")
        send_mail(
            'Expiration Alert',
            f'Equipo  {equipment['name']} expirara en {days_to_expiration} dias.',
            'pabonsoftware2026@gmail.com',
            settings.EXPIRED_NOTIFICATION_EMAILS,
            fail_silently=False
        )
    elif days_to_expiration <= 15:
        send_mail(
            'Expiration Alert',
            f'Equipo {equipment["name"]} proximo a vencer en {days_to_expiration} dias!!!.',
            'pabonsoftware2026@gmail.com',
            settings.EXPIRED_NOTIFICATION_EMAILS,
            fail_silently=False
        )
    elif days_to_expiration == 0:
        send_mail(
            'Expiration Alert!',
            f'Equipo {equipment["name"]} vencido, renovar garantia',
            'pabonsoftware2026@gmail.com',
            settings.EXPIRED_NOTIFICATION_EMAILS,
            fail_silently=False
        )
    else:
        return None
