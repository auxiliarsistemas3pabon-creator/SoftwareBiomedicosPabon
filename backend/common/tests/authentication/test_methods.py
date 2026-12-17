import pytest

from common.authentication.methods import SAFE_METHODS


@pytest.mark.parametrize("method", ["GET", "HEAD", "OPTIONS", "TRACE"])
def test_safe_methods_are_listed(method):
    assert method in SAFE_METHODS


@pytest.mark.parametrize("method", ["POST", "PUT", "PATCH", "DELETE"])
def test_mutating_methods_are_not_safe(method):
    assert method not in SAFE_METHODS


def test_safe_methods_are_uppercase():
    assert all(m == m.upper() for m in SAFE_METHODS)
