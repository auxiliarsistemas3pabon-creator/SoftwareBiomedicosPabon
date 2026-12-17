import pytest

from common.permissions.actions import (
    _ALL,
    _STANDARD_ACTIONS,
    CREATE,
    DELETE,
    EDIT,
    VIEW,
)


def test_abstract_action_values():
    assert (VIEW, CREATE, EDIT, DELETE) == ("view", "create", "edit", "delete")


def test_all_contains_exactly_the_four_actions():
    assert _ALL == frozenset({VIEW, CREATE, EDIT, DELETE})


def test_all_is_immutable():
    assert isinstance(_ALL, frozenset)


@pytest.mark.parametrize(
    ("drf_action", "expected"),
    [
        ("list", VIEW),
        ("retrieve", VIEW),
        ("create", CREATE),
        ("update", EDIT),
        ("partial_update", EDIT),
        ("destroy", DELETE),
    ],
)
def test_standard_actions_mapping(drf_action, expected):
    assert _STANDARD_ACTIONS[drf_action] == expected


def test_standard_actions_only_map_to_abstract_actions():
    assert set(_STANDARD_ACTIONS.values()) <= _ALL


def test_standard_actions_cover_every_abstract_action():
    assert set(_STANDARD_ACTIONS.values()) == _ALL


def test_custom_actions_are_not_in_standard_mapping():
    assert "me" not in _STANDARD_ACTIONS
    assert "metadata" not in _STANDARD_ACTIONS
