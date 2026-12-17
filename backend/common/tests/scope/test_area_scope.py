from types import SimpleNamespace

import pytest

from common.scope.area_scope import operativo_area
from users.models.role import UserRole


def make_user(role=UserRole.TECNICO, area="Radiología", authenticated=True):
    return SimpleNamespace(is_authenticated=authenticated, role=role, area=area)


# ------------------------------------------------------- sin alcance (None)


@pytest.mark.parametrize("user", [None, False, 0, ""])
def test_falsy_user_has_no_scope(user):
    assert operativo_area(user) is None


def test_unauthenticated_user_has_no_scope():
    assert operativo_area(make_user(authenticated=False)) is None


def test_user_without_is_authenticated_attribute_has_no_scope():
    user = SimpleNamespace(role=UserRole.TECNICO, area="Radiología")
    assert operativo_area(user) is None


@pytest.mark.parametrize(
    "role",
    [r for r in UserRole.values if r != UserRole.TECNICO],
)
def test_non_operativo_roles_have_no_scope(role):
    assert operativo_area(make_user(role=role)) is None


def test_user_without_role_attribute_has_no_scope():
    user = SimpleNamespace(is_authenticated=True, area="Radiología")
    assert operativo_area(user) is None


def test_unknown_role_has_no_scope():
    assert operativo_area(make_user(role="hacker")) is None


# ------------------------------------------------------ tecnico con área


def test_tecnico_returns_its_area():
    assert operativo_area(make_user(area="Radiología")) == "Radiología"


def test_area_is_stripped():
    assert operativo_area(make_user(area="  Radiología \n")) == "Radiología"


def test_area_keeps_inner_spaces():
    assert operativo_area(make_user(area="Cuidados Intensivos")) == "Cuidados Intensivos"


# -------------------------------- tecnico sin área: cadena vacía, no None


@pytest.mark.parametrize("area", ["", "   ", "\t\n", None])
def test_tecnico_without_area_returns_empty_string(area):
    result = operativo_area(make_user(area=area))
    assert result == ""
    assert result is not None


def test_tecnico_without_area_attribute_returns_empty_string():
    user = SimpleNamespace(is_authenticated=True, role=UserRole.TECNICO)
    assert operativo_area(user) == ""


def test_empty_area_is_distinguishable_from_no_scope():
    # El caller debe poder distinguir "no es operativo" (None) de
    # "operativo sin área" ("" -> queryset vacío).
    assert operativo_area(make_user(role=UserRole.ADMIN)) is None
    assert operativo_area(make_user(area="")) == ""
