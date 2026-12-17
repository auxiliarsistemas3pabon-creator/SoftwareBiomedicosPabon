import pytest

from config.celery import app as celery_app


@pytest.fixture(autouse=True)
def _mfa_desactivado_por_defecto(settings):
    """Igual que `config/settings/test.py`: las pruebas de MFA lo activan ellas mismas."""
    settings.MFA_REQUIRED = False


@pytest.fixture(autouse=True)
def _inmemory_channel_layer(settings):
    """Los tests no deben depender de un Redis real para el channel layer."""
    settings.CHANNEL_LAYERS = {
        "default": {"BACKEND": "channels.layers.InMemoryChannelLayer"}
    }


@pytest.fixture(autouse=True)
def _celery_in_memory(monkeypatch):
    """Las tareas corren dentro del proceso de pruebas, sin pasar por Redis.

    Sin esto, el `celery_worker` real las recibe y las ejecuta contra la base de
    desarrollo. Se cambia `app.conf` porque Celery no relee los settings de
    Django una vez cargada su configuración.
    """
    monkeypatch.setattr(celery_app.conf, "task_always_eager", True)
