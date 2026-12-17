import pytest
from django.core.exceptions import ValidationError

from users.normalizers import normalize_email, normalize_text, normalize_username
from users.validators import phone_validator


@pytest.mark.parametrize(
    ("raw", "expected"),
    [("  Ana   María  ", "Ana María"), ("Pérez\t\nGómez", "Pérez Gómez"), ("   ", "")],
)
def test_normalize_text(raw, expected):
    assert normalize_text(raw) == expected


def test_normalize_email_strips_and_lowercases():
    assert normalize_email("  Ana@Example.COM ") == "ana@example.com"


def test_normalize_username_strips_but_keeps_case():
    assert normalize_username("  AnaP ") == "AnaP"


@pytest.mark.parametrize("phone", ["3001234567", "+57 300 123 4567", "(604) 555-1234"])
def test_valid_phones(phone):
    phone_validator(phone)


@pytest.mark.parametrize("phone", ["123", "abcdefg", "300-123-4567-890-123-456", "300#1234567"])
def test_invalid_phones(phone):
    with pytest.raises(ValidationError):
        phone_validator(phone)
