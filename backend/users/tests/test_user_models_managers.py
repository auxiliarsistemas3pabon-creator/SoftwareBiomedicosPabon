import pytest
from django.db import IntegrityError

from users.models import TrustedDevice, User, UserRole

pytestmark = pytest.mark.django_db


def test_create_user_hashes_password(make_user):
    user = make_user()
    assert user.password != "testpass123"
    assert user.check_password("testpass123")


def test_create_user_is_not_staff_nor_superuser(make_user):
    user = make_user()
    assert user.is_staff is False
    assert user.is_superuser is False


def test_default_role_is_a_valid_tecnico_role(make_user):
    user = make_user()
    assert user.role == UserRole.TECNICO
    assert user.role in UserRole.values


def test_email_is_lowercased(make_user):
    assert make_user(email="ANA@Example.COM").email == "ana@example.com"


@pytest.mark.parametrize(("username", "email"), [("", "a@b.com"), ("ana", "")])
def test_username_and_email_are_required(username, email):
    with pytest.raises(ValueError):
        User.objects.create_user(username, email=email, password="x")


def test_email_must_be_unique(make_user):
    make_user("uno", email="a@example.com")
    with pytest.raises(IntegrityError):
        make_user("dos", email="a@example.com")


def test_create_superuser(db):
    user = User.objects.create_superuser(
        "root", email="root@example.com", password="x", first_name="R", last_name="R"
    )
    assert user.is_staff and user.is_superuser
    assert user.role == UserRole.SUPERADMIN


@pytest.mark.parametrize("flag", ["is_staff", "is_superuser"])
def test_create_superuser_rejects_false_flags(flag):
    with pytest.raises(ValueError):
        User.objects.create_superuser("root", email="r@example.com", password="x", **{flag: False})


def test_queryset_helpers(make_user):
    active = make_user("activo")
    inactive = make_user("inactivo", is_active=False)
    admin = make_user("admin", role=UserRole.ADMIN)

    assert active in User.objects.active() and inactive not in User.objects.active()
    assert list(User.objects.inactive()) == [inactive]
    assert list(User.objects.by_role(UserRole.ADMIN)) == [admin]
    assert list(User.objects.staff_roles()) == [admin]


@pytest.mark.parametrize("role", list(UserRole))
def test_is_admin_role(make_user, role):
    user = make_user(role=role)
    assert user.is_admin_role is (role in (UserRole.SUPERADMIN, UserRole.ADMIN))


def test_user_str_includes_role_label(make_user):
    assert str(make_user("ana", role=UserRole.ADMIN)) == "ana (Administrador)"


def test_area_and_mfa_defaults(make_user):
    user = make_user()
    assert user.area == ""
    assert user.mfa_enabled is False
    assert user.totp_secret == ""


def test_trusted_device_belongs_to_user_and_is_deleted_with_it(make_user):
    user = make_user()
    device = TrustedDevice.objects.create(user=user, token_hash="a" * 64, user_agent="Chrome")
    assert list(user.trusted_devices.all()) == [device]
    assert str(device) == f"{user.pk} - Chrome"
    assert device.revoked is False

    user.delete()
    assert TrustedDevice.objects.count() == 0


def test_trusted_device_token_hash_is_unique(make_user):
    user = make_user()
    TrustedDevice.objects.create(user=user, token_hash="a" * 64)
    with pytest.raises(IntegrityError):
        TrustedDevice.objects.create(user=user, token_hash="a" * 64)
