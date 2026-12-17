"""Admin de Django: un `admin` no puede asignar ni tocar superadministradores."""
import pytest

from users.models import UserRole

from .factories import AdminFactory, SuperadminFactory, TecnicoFactory

pytestmark = pytest.mark.django_db


def _login(client, factory):
    user = factory(is_staff=True, is_superuser=True)
    client.force_login(user)
    return user


def _data(user, role):
    return {
        "username": user.username,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "email": user.email,
        "role": role,
        "is_active": "on",
        "is_staff": "on",
        "date_joined_0": "2026-01-01",
        "date_joined_1": "00:00:00",
    }


def _url(user, suffix="change/"):
    return f"/django-admin/users/user/{user.pk}/{suffix}"


def test_admin_cannot_assign_superadmin_to_himself(client):
    admin = _login(client, AdminFactory)
    response = client.post(_url(admin), _data(admin, UserRole.SUPERADMIN))
    admin.refresh_from_db()
    assert response.status_code == 200  # el formulario vuelve con error
    assert "role" in response.context["adminform"].form.errors
    assert admin.role == UserRole.ADMIN


def test_admin_cannot_assign_superadmin_to_others(client):
    _login(client, AdminFactory)
    other = TecnicoFactory()
    client.post(_url(other), _data(other, UserRole.SUPERADMIN))
    other.refresh_from_db()
    assert other.role == UserRole.TECNICO


@pytest.mark.parametrize("suffix", ["change/", "password/", "delete/"])
def test_admin_cannot_reach_a_superadmin(client, suffix):
    _login(client, AdminFactory)
    boss = SuperadminFactory()
    assert client.get(_url(boss, suffix)).status_code in (302, 404)


def test_superadmin_can_assign_superadmin(client):
    _login(client, SuperadminFactory)
    other = TecnicoFactory()
    response = client.post(_url(other), _data(other, UserRole.SUPERADMIN))
    other.refresh_from_db()
    assert response.status_code == 302
    assert other.role == UserRole.SUPERADMIN
