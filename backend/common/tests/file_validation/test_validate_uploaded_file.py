import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework import serializers

from common.file_validation import (
    ATTACHMENT_EXTENSIONS,
    CERTIFICATE_EXTENSIONS,
    DOCUMENT_EXTENSIONS,
    EVIDENCE_EXTENSIONS,
    FILE_EXTENSION_RULES,
    validate_uploaded_file,
)


def upload(name, content):
    return SimpleUploadedFile(name, content)


def sample(extension):
    rule = FILE_EXTENSION_RULES[extension]
    return b"\x00" * rule.signature_offset + rule.signatures[0] + b"resto"


@pytest.mark.parametrize("extension", sorted(FILE_EXTENSION_RULES))
def test_accepts_every_known_format(extension):
    file = upload(f"archivo.{extension}", sample(extension))
    assert validate_uploaded_file(file, allowed_extensions=EVIDENCE_EXTENSIONS) is file
    assert file.read(4) == sample(extension)[:4]  # el puntero vuelve al inicio


def test_extension_is_case_insensitive():
    file = upload("A.PDF", sample("pdf"))
    assert validate_uploaded_file(file, allowed_extensions=DOCUMENT_EXTENSIONS) is file


@pytest.mark.parametrize("name", ["virus.exe", "sinextension", "foto.png"])
def test_rejects_disallowed_extensions(name):
    with pytest.raises(serializers.ValidationError):
        validate_uploaded_file(upload(name, sample("pdf")), allowed_extensions=DOCUMENT_EXTENSIONS)


def test_rejects_content_that_does_not_match_extension():
    with pytest.raises(serializers.ValidationError) as error:
        validate_uploaded_file(upload("a.pdf", b"MZ ejecutable"), allowed_extensions=DOCUMENT_EXTENSIONS)
    assert ".pdf" in str(error.value.detail[0])


def test_rejects_oversized_file():
    file = upload("a.pdf", sample("pdf"))
    file.size = FILE_EXTENSION_RULES["pdf"].max_bytes + 1
    with pytest.raises(serializers.ValidationError):
        validate_uploaded_file(file, allowed_extensions=DOCUMENT_EXTENSIONS)


@pytest.mark.parametrize("empty", [None, ""])
def test_empty_value_is_returned_as_is(empty):
    assert validate_uploaded_file(empty, allowed_extensions=DOCUMENT_EXTENSIONS) == empty


def test_extension_sets_only_use_known_formats():
    for group in (DOCUMENT_EXTENSIONS, CERTIFICATE_EXTENSIONS, ATTACHMENT_EXTENSIONS, EVIDENCE_EXTENSIONS):
        assert group <= set(FILE_EXTENSION_RULES)
