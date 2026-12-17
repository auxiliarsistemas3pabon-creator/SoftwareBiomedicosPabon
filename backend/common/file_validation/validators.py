from django.utils.translation import gettext_lazy as _

from rest_framework import serializers

from .extensions import _MB,FILE_EXTENSION_RULES

def validate_uploaded_file(value,*,allowed_extensions:frozenset[str]):
    """Valida tamaño, extensión y (cuando el formato lo permite) los magic
    bytes de un archivo subido. Pensado para usarse desde un método
    `validate_<campo>` de un `ModelSerializer`."""
    if not value:
        return value

    name = value.name or "" 
    ext = name.rsplit(".",1)[-1].lower() if "." in name else "" 

    if ext not in allowed_extensions or ext not in FILE_EXTENSION_RULES:
        raise serializers.ValidationError(
            _("Extensión no permitida. Formatos válidos: %(exts)s.")
            % {"exts":", ".join(sorted(allowed_extensions))}
        )

    rule = FILE_EXTENSION_RULES[ext]

    if value.size > rule.max_bytes:
        raise serializers.ValidationError(
            _("El archivo no puede superar los %(mb)s MB.")
            % {"mb":rule.max_bytes // _MB}
        )

    if rule.signatures:
        read_len = rule.signature_offset + max(len(sig) for sig in rule.signatures)
        header = value.read(read_len)
        value.seek(0)
        window = header[rule.signature_offset :]
        if not any(window.startswith(sig) for sig in rule.signatures):
            raise serializers.ValidationError(
                _("El contenido del archivo no coincide con la extensión .%(ext)s.")
                % {"ext":ext}
            )

    return value
