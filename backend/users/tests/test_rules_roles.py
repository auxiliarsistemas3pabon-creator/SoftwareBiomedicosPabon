from types import SimpleNamespace

import pytest

from users.models import UserRole
from users.rules import (
    assignable_roles,
    can_change_role,
    can_manage_user,
    is_admin_or_superadmin,
    is_superadmin,
    visible_users,
)

NOT_ADMINS = [UserRole.COORDINADOR, UserRole.INGENIERO, UserRole.TECNICO, UserRole.USUARIO]


def actor(role):
    return SimpleNamespace(role=role)


@pytest.mark.parametrize("role", list(UserRole))
def test_is_superadmin(role):
    assert is_superadmin(actor(role)) is (role == UserRole.SUPERADMIN)


@pytest.mark.parametrize("role", list(UserRole))
def test_is_admin_or_superadmin(role):
    expected = role in (UserRole.SUPERADMIN, UserRole.ADMIN)
    assert is_admin_or_superadmin(actor(role)) is expected


@pytest.mark.parametrize("user", [None, object()])
def test_user_without_role_is_never_privileged(user):
    assert is_superadmin(user) is False
    assert is_admin_or_superadmin(user) is False
    assert assignable_roles(user) == []


@pytest.mark.parametrize("role", [r for r in UserRole if r != UserRole.SUPERADMIN])
def test_only_superadmin_can_manage_a_superadmin(role):
    target = actor(UserRole.SUPERADMIN)
    assert can_manage_user(actor(role), target) is False
    assert can_manage_user(actor(UserRole.SUPERADMIN), target) is True


def test_rule_does_not_block_non_superadmin_targets():
    assert can_manage_user(actor(UserRole.ADMIN), actor(UserRole.TECNICO)) is True


@pytest.mark.parametrize("role", list(UserRole))
def test_only_superadmin_can_change_roles(role):
    expected = role == UserRole.SUPERADMIN
    assert can_change_role(actor(role), actor(UserRole.TECNICO)) is expected


def test_superadmin_can_assign_every_role():
    assert set(assignable_roles(actor(UserRole.SUPERADMIN))) == set(UserRole.values)


def test_admin_cannot_assign_superadmin():
    roles = assignable_roles(actor(UserRole.ADMIN))
    assert UserRole.SUPERADMIN not in roles
    assert set(roles) == set(UserRole.values) - {UserRole.SUPERADMIN}


@pytest.mark.parametrize("role", NOT_ADMINS)
def test_non_admins_cannot_assign_roles(role):
    assert assignable_roles(actor(role)) == []


@pytest.mark.django_db
def test_admin_does_not_see_superadmins(make_user):
    from users.models import User

    boss = make_user("jefe", role=UserRole.SUPERADMIN)
    admin = make_user("admin", role=UserRole.ADMIN)

    assert boss not in visible_users(admin, User.objects.all())
    assert admin in visible_users(admin, User.objects.all())
    assert boss in visible_users(boss, User.objects.all())
