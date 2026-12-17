from .rules import _FileRule

_MB = 1024 * 1024
MAX_DOCUMENT_BYTES = 10 * _MB
MAX_IMAGE_BYTES = 8 * _MB
MAX_AUDIO_BYTES = 20 * _MB
MAX_VIDEO_BYTES = 60 * _MB

FILE_EXTENSION_RULES: dict[str, _FileRule] = {
    "pdf": _FileRule(MAX_DOCUMENT_BYTES, (b"%PDF-",)),
    "doc": _FileRule(MAX_DOCUMENT_BYTES, (b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1",)),
    "docx": _FileRule(MAX_DOCUMENT_BYTES, (b"PK\x03\x04",)),
    "jpg": _FileRule(MAX_IMAGE_BYTES, (b"\xff\xd8\xff",)),
    "jpeg": _FileRule(MAX_IMAGE_BYTES, (b"\xff\xd8\xff",)),
    "png": _FileRule(MAX_IMAGE_BYTES, (b"\x89PNG\r\n\x1a\n",)),
    "mp3": _FileRule(MAX_AUDIO_BYTES, (b"ID3", b"\xff\xfb", b"\xff\xf3", b"\xff\xf2")),
    "wav": _FileRule(MAX_AUDIO_BYTES, (b"RIFF",)),
    "m4a": _FileRule(MAX_AUDIO_BYTES, (b"ftyp",), signature_offset=4),
    "mp4": _FileRule(MAX_VIDEO_BYTES, (b"ftyp",), signature_offset=4),
}

DOCUMENT_EXTENSIONS = frozenset({"pdf"})
CERTIFICATE_EXTENSIONS = frozenset({"pdf", "jpg", "jpeg", "png"})
ATTACHMENT_EXTENSIONS = frozenset({"pdf", "doc", "docx", "jpg", "jpeg", "png"})
EVIDENCE_EXTENSIONS = frozenset(
    {"jpg", "jpeg", "png", "pdf", "doc", "docx", "mp3", "wav", "m4a", "mp4"}
)
