from dataclasses import dataclass


@dataclass(frozen=True)
class _FileRule:
    max_bytes: int
    # Firmas conocidas del formato. None cuando el formato no tiene un
    # magic-byte simple y fiable de validar.
    signatures: tuple[bytes,...] | None
    # Posición donde empieza la firma. mp4/m4a (contenedores ISO-BMFF) no
    # tienen su marca al byte 0: los primeros 4 bytes son el tamaño del box,
    # y recién en el byte 4 aparece literalmente "ftyp".
    signature_offset: int = 0
